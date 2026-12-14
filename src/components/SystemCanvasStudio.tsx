import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  Cable,
  CheckCircle2,
  Copy,
  Cpu,
  Database,
  DollarSign,
  Flame,
  GitCompare,
  Globe,
  HardDrive,
  HelpCircle,
  Layers,
  Link2,
  MapPin,
  Pause,
  Play,
  Plus,
  Radio,
  RotateCcw,
  Search,
  Server,
  Shield,
  ShieldAlert,
  Skull,
  Sparkles,
  Trash2,
  Users,
  Workflow,
  Zap,
} from 'lucide-react';
import {
  AWS_REGIONS,
  CANVAS_TEMPLATES,
  COMPONENT_SPECS,
  createNode,
  getEffectiveNodeTier,
  simulateGraph,
  type AwsRegionId,
  type CanvasEdge,
  type CanvasNode,
  type ChaosConfig,
  type ComponentType,
} from '../engine/graphSimulator';
import {
  GUIDED_PROBLEMS,
  evaluateArchitecture,
  type ArchitectureEvaluation,
} from '../engine/guidedScoring';

const NODE_W = 176;
const NODE_H = 92;
const CANVAS_W = 1140;
const CANVAS_H = 510;

function getComponentIcon(type: ComponentType) {
  switch (type) {
    case 'users':
      return Users;
    case 'cdn':
      return Globe;
    case 'ratelimiter':
      return Shield;
    case 'lb':
      return Workflow;
    case 'gateway':
      return Layers;
    case 'app':
      return Server;
    case 'websocket':
      return Radio;
    case 'worker':
      return Cpu;
    case 'cache':
      return Zap;
    case 'sqldb':
    case 'replica':
    case 'nosql':
      return Database;
    case 'kafka':
      return Activity;
    case 's3':
      return HardDrive;
    case 'search':
      return Search;
  }
}

function formatRps(rps: number): string {
  if (rps >= 1000) return `${(rps / 1000).toFixed(1)}k/s`;
  return `${rps}/s`;
}

function buildEdgePath(from: CanvasNode, to: CanvasNode): { d: string; midX: number; midY: number } {
  const x1 = from.x + NODE_W;
  const y1 = from.y + NODE_H / 2;
  const x2 = to.x;
  const y2 = to.y + NODE_H / 2;
  const dx = Math.max(48, Math.abs(x2 - x1) * 0.45);
  const d = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
  return {
    d,
    midX: (x1 + x2) / 2,
    midY: (y1 + y2) / 2,
  };
}

function verdictTone(verdict: ArchitectureEvaluation['verdict']): string {
  switch (verdict) {
    case 'Architect Level':
      return 'text-emerald-700';
    case 'Excellent':
      return 'text-blue-700';
    case 'Good':
      return 'text-sky-700';
    case 'Decent':
      return 'text-amber-700';
    default:
      return 'text-rose-700';
  }
}

interface SystemCanvasStudioProps {
  initialRightTab?: 'guided' | 'score' | 'bill' | 'inspector';
  solvedProblems: string[];
  onProblemSolved: (id: string) => void;
  onOpenVisualBasics?: () => void;
}

interface WorkspaceTab {
  id: string;
  name: string;
  problemId: string;
  region: AwsRegionId;
  nodes: CanvasNode[];
  edges: CanvasEdge[];
  chaos: ChaosConfig;
  loadedRefBanner: boolean;
}

const CATEGORIES: Array<'Traffic & Edge' | 'Compute & Sync' | 'Data & Messaging'> = [
  'Traffic & Edge',
  'Compute & Sync',
  'Data & Messaging',
];

export function SystemCanvasStudio({
  initialRightTab = 'guided',
  solvedProblems,
  onProblemSolved,
  onOpenVisualBasics,
}: SystemCanvasStudioProps) {
  const firstProblem = GUIDED_PROBLEMS[0];

  const [tabs, setTabs] = useState<WorkspaceTab[]>(() => [
    {
      id: 'tab-1',
      name: 'Design A',
      problemId: firstProblem.id,
      region: 'us-east-1',
      nodes: firstProblem.starterNodes.map((n) => ({ ...n })),
      edges: firstProblem.starterEdges.map((e) => ({ ...e })),
      chaos: { trafficSpike5x: false, cacheMissStorm: false, networkJitter: false },
      loadedRefBanner: false,
    },
  ]);
  const [activeTabId, setActiveTabId] = useState<string>('tab-1');
  const [showCompareDrawer, setShowCompareDrawer] = useState<boolean>(false);
  const [paletteQuery, setPaletteQuery] = useState<string>('');

  const activeTab = useMemo(
    () => tabs.find((t) => t.id === activeTabId) ?? tabs[0],
    [tabs, activeTabId]
  );

  const activeProblemId = activeTab.problemId;
  const region = activeTab.region;
  const nodes = activeTab.nodes;
  const edges = activeTab.edges;
  const chaos = activeTab.chaos;
  const loadedRefBanner = activeTab.loadedRefBanner;

  const updateActiveTab = (updater: (tab: WorkspaceTab) => WorkspaceTab) => {
    setTabs((prev) => prev.map((t) => (t.id === activeTab.id ? updater(t) : t)));
  };

  const setNodes = (next: CanvasNode[] | ((prev: CanvasNode[]) => CanvasNode[])) => {
    updateActiveTab((t) => ({
      ...t,
      nodes: typeof next === 'function' ? next(t.nodes) : next,
    }));
  };

  const setEdges = (next: CanvasEdge[] | ((prev: CanvasEdge[]) => CanvasEdge[])) => {
    updateActiveTab((t) => ({
      ...t,
      edges: typeof next === 'function' ? next(t.edges) : next,
    }));
  };

  const setChaos = (next: ChaosConfig | ((prev: ChaosConfig) => ChaosConfig)) => {
    updateActiveTab((t) => ({
      ...t,
      chaos: typeof next === 'function' ? next(t.chaos) : next,
    }));
  };

  const setRegion = (nextRegion: AwsRegionId) => {
    updateActiveTab((t) => ({ ...t, region: nextRegion }));
  };

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(
    firstProblem.starterNodes[1]?.id ?? null
  );
  const [rightTab, setRightTab] = useState<'guided' | 'score' | 'bill' | 'inspector'>(
    initialRightTab
  );
  const [expandedHints, setExpandedHints] = useState<Record<string, boolean>>({});

  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [wireMode, setWireMode] = useState<boolean>(false);
  const [wiringFromId, setWiringFromId] = useState<string | null>(null);
  const [mousePos, setMousePos] = useState<{ x: number; y: number } | null>(null);
  const [linkToast, setLinkToast] = useState<string | null>(null);

  // Drag & wiring gesture state
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const dragState = useRef<{
    nodeId: string;
    offsetX: number;
    offsetY: number;
  } | null>(null);
  const wirePressRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setWiringFromId(null);
        setMousePos(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const activeProblem = useMemo(
    () => GUIDED_PROBLEMS.find((p) => p.id === activeProblemId) ?? GUIDED_PROBLEMS[0],
    [activeProblemId]
  );

  const sim = useMemo(
    () => simulateGraph(nodes, edges, chaos, region),
    [nodes, edges, chaos, region]
  );

  const evaluation = useMemo(
    () => evaluateArchitecture(nodes, edges, sim, chaos, activeProblem),
    [nodes, edges, sim, chaos, activeProblem]
  );

  const tabComparisons = useMemo(
    () =>
      tabs.map((tab) => {
        const prob = GUIDED_PROBLEMS.find((p) => p.id === tab.problemId) ?? GUIDED_PROBLEMS[0];
        const tabSim = simulateGraph(tab.nodes, tab.edges, tab.chaos, tab.region);
        const tabEval = evaluateArchitecture(tab.nodes, tab.edges, tabSim, tab.chaos, prob);
        return { tab, sim: tabSim, evaluation: tabEval };
      }),
    [tabs]
  );

  const createNewTab = (duplicateCurrent = false) => {
    const nextLetter = String.fromCharCode(65 + (tabs.length % 26));
    const newId = `tab-${Date.now().toString(36)}`;
    const baseTab: WorkspaceTab = duplicateCurrent
      ? {
          id: newId,
          name: `${activeTab.name} (Copy)`,
          problemId: activeTab.problemId,
          region: activeTab.region,
          nodes: activeTab.nodes.map((n) => ({ ...n })),
          edges: activeTab.edges.map((e) => ({ ...e })),
          chaos: { ...activeTab.chaos },
          loadedRefBanner: activeTab.loadedRefBanner,
        }
      : {
          id: newId,
          name: `Design ${nextLetter}`,
          problemId: activeTab.problemId,
          region: activeTab.region,
          nodes: activeProblem.starterNodes.map((n) => ({ ...n })),
          edges: activeProblem.starterEdges.map((e) => ({ ...e })),
          chaos: { trafficSpike5x: false, cacheMissStorm: false, networkJitter: false },
          loadedRefBanner: false,
        };
    setTabs((prev) => [...prev, baseTab]);
    setActiveTabId(newId);
    setSelectedNodeId(baseTab.nodes[0]?.id ?? null);
    setWiringFromId(null);
    if (duplicateCurrent) {
      setShowCompareDrawer(true);
    }
  };

  const closeTab = (tabId: string) => {
    if (tabs.length <= 1) return;
    const remaining = tabs.filter((t) => t.id !== tabId);
    setTabs(remaining);
    if (activeTabId === tabId) {
      setActiveTabId(remaining[0].id);
      setSelectedNodeId(remaining[0].nodes[0]?.id ?? null);
    }
    if (remaining.length <= 1) {
      setShowCompareDrawer(false);
    }
  };

  const stepResults = useMemo(
    () =>
      activeProblem.steps.map((step) => ({
        ...step,
        passed: step.check(nodes, edges, sim),
      })),
    [activeProblem, nodes, edges, sim]
  );

  const allStepsPassed = stepResults.every((s) => s.passed);

  useEffect(() => {
    if (allStepsPassed && !solvedProblems.includes(activeProblem.id)) {
      onProblemSolved(activeProblem.id);
    }
  }, [allStepsPassed, activeProblem.id, solvedProblems, onProblemSolved]);

  const primaryUsersNode = useMemo(
    () => nodes.find((n) => n.type === 'users') ?? null,
    [nodes]
  );

  const loadGuidedProblem = (problemId: string) => {
    const prob = GUIDED_PROBLEMS.find((p) => p.id === problemId);
    if (!prob) return;
    updateActiveTab((t) => ({
      ...t,
      problemId: prob.id,
      nodes: prob.starterNodes.map((n) => ({ ...n })),
      edges: prob.starterEdges.map((e) => ({ ...e })),
      loadedRefBanner: false,
      chaos: { trafficSpike5x: false, cacheMissStorm: false, networkJitter: false },
    }));
    setSelectedNodeId(prob.starterNodes[1]?.id ?? prob.starterNodes[0]?.id ?? null);
    setWiringFromId(null);
    setExpandedHints({});
  };

  const loadReferenceSolution = () => {
    updateActiveTab((t) => ({
      ...t,
      nodes: activeProblem.referenceNodes.map((n) => ({ ...n })),
      edges: activeProblem.referenceEdges.map((e) => ({ ...e })),
      loadedRefBanner: true,
      chaos: { trafficSpike5x: false, cacheMissStorm: false, networkJitter: false },
    }));
    setSelectedNodeId(activeProblem.referenceNodes[0]?.id ?? null);
    setWiringFromId(null);
  };

  const loadSandboxTemplate = (templateId: string) => {
    const tpl = CANVAS_TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return;
    updateActiveTab((t) => ({
      ...t,
      nodes: tpl.nodes.map((n) => ({ ...n })),
      edges: tpl.edges.map((e) => ({ ...e })),
      loadedRefBanner: false,
      chaos: { trafficSpike5x: false, cacheMissStorm: false, networkJitter: false },
    }));
    setSelectedNodeId(tpl.nodes[0]?.id ?? null);
    setWiringFromId(null);
  };

  const addComponentAt = (type: ComponentType, rawX?: number, rawY?: number, openInspector = false) => {
    const count = nodes.length;
    const x =
      rawX !== undefined
        ? Math.max(16, Math.min(CANVAS_W - NODE_W - 16, rawX))
        : Math.min(CANVAS_W - NODE_W - 24, 180 + ((count * 64) % 620));
    const y =
      rawY !== undefined
        ? Math.max(16, Math.min(CANVAS_H - NODE_H - 16, rawY))
        : Math.min(CANVAS_H - NODE_H - 24, 56 + ((count * 52) % 290));

    const newNode = createNode(type, x, y);
    setNodes((prev) => [...prev, newNode]);
    setSelectedNodeId(newNode.id);
    if (openInspector) {
      setRightTab('inspector');
    }
  };

  const updateNode = (id: string, patch: Partial<CanvasNode>) => {
    setNodes((prev) => prev.map((n) => (n.id === id ? { ...n, ...patch } : n)));
  };

  const deleteNode = (id: string) => {
    setNodes((prev) => prev.filter((n) => n.id !== id));
    setEdges((prev) => prev.filter((e) => e.from !== id && e.to !== id));
    if (selectedNodeId === id) setSelectedNodeId(null);
    if (wiringFromId === id) setWiringFromId(null);
  };

  const showLinkToast = (msg: string) => {
    setLinkToast(msg);
    window.setTimeout(() => {
      setLinkToast((cur) => (cur === msg ? null : cur));
    }, 2400);
  };

  const connectNodes = (fromId: string, toId: string) => {
    if (fromId === toId) return;
    const fromNode = nodes.find((n) => n.id === fromId);
    const toNode = nodes.find((n) => n.id === toId);
    setEdges((prev) => {
      if (prev.some((e) => e.from === fromId && e.to === toId)) {
        if (fromNode && toNode) {
          showLinkToast(`Already linked: ${fromNode.label} → ${toNode.label}`);
        }
        return prev;
      }
      if (fromNode && toNode) {
        showLinkToast(`Linked ${fromNode.label} → ${toNode.label}`);
      }
      return [
        ...prev,
        { id: `e-${fromId}-${toId}-${Date.now().toString(36)}`, from: fromId, to: toId },
      ];
    });
  };

  const removeEdge = (edgeId: string) => {
    setEdges((prev) => prev.filter((e) => e.id !== edgeId));
  };

  const getCanvasRelativeCoords = (clientX: number, clientY: number) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return { x: 200, y: 150 };
    return {
      x: clientX - rect.left + (canvasRef.current?.scrollLeft ?? 0),
      y: clientY - rect.top + (canvasRef.current?.scrollTop ?? 0),
    };
  };

  const findNodeIdAtPoint = (clientX: number, clientY: number): string | null => {
    const els = document.elementsFromPoint(clientX, clientY);
    for (const el of els) {
      const nodeEl = (el as HTMLElement).closest?.('[data-node-id]') as HTMLElement | null;
      if (nodeEl?.dataset.nodeId) {
        return nodeEl.dataset.nodeId;
      }
    }
    return null;
  };

  const startWiringFrom = (node: CanvasNode, clientX: number, clientY: number) => {
    setWiringFromId(node.id);
    setSelectedNodeId(node.id);
    setMousePos(getCanvasRelativeCoords(clientX, clientY));
    wirePressRef.current = { x: clientX, y: clientY };
  };

  const finishWiringTo = (targetNodeId: string) => {
    if (!wiringFromId) return;
    if (wiringFromId !== targetNodeId) {
      connectNodes(wiringFromId, targetNodeId);
    }
    setWiringFromId(null);
    setMousePos(null);
    wirePressRef.current = null;
  };

  const handleNodePointerDown = (e: React.PointerEvent, node: CanvasNode) => {
    e.stopPropagation();

    // Complete connection immediately if user already picked a source component
    if (wiringFromId) {
      finishWiringTo(node.id);
      return;
    }

    if (wireMode) {
      startWiringFrom(node, e.clientX, e.clientY);
      return;
    }

    setSelectedNodeId(node.id);
    const pt = getCanvasRelativeCoords(e.clientX, e.clientY);
    dragState.current = {
      nodeId: node.id,
      offsetX: pt.x - node.x,
      offsetY: pt.y - node.y,
    };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handleNodePointerUp = (e: React.PointerEvent, node: CanvasNode) => {
    e.stopPropagation();
    dragState.current = null;

    if (wiringFromId) {
      // Check actual element under cursor first (handles drag-from-button reliably across all browsers)
      const hitNodeId = findNodeIdAtPoint(e.clientX, e.clientY) ?? node.id;
      if (hitNodeId && hitNodeId !== wiringFromId) {
        finishWiringTo(hitNodeId);
        return;
      }
      // Simple click release on source node keeps click-to-connect active
      wirePressRef.current = null;
    }
  };

  const handleCanvasPointerDown = () => {
    if (wiringFromId) {
      setWiringFromId(null);
      setMousePos(null);
      wirePressRef.current = null;
    }
  };

  const handleCanvasPointerMove = (e: React.PointerEvent) => {
    const pt = getCanvasRelativeCoords(e.clientX, e.clientY);
    if (wiringFromId) {
      setMousePos(pt);
    }
    if (!dragState.current) return;
    const { nodeId, offsetX, offsetY } = dragState.current;
    const nextX = Math.max(16, Math.min(CANVAS_W - NODE_W - 16, Math.round((pt.x - offsetX) / 8) * 8));
    const nextY = Math.max(16, Math.min(CANVAS_H - NODE_H - 16, Math.round((pt.y - offsetY) / 8) * 8));
    setNodes((prev) => prev.map((n) => (n.id === nodeId ? { ...n, x: nextX, y: nextY } : n)));
  };

  const handleCanvasPointerUp = (e: React.PointerEvent) => {
    dragState.current = null;
    if (wiringFromId) {
      // If pointer was released over a target node (e.g. dragged from '+' button), connect!
      const hitNodeId = findNodeIdAtPoint(e.clientX, e.clientY);
      if (hitNodeId && hitNodeId !== wiringFromId) {
        finishWiringTo(hitNodeId);
        return;
      }
      if (wirePressRef.current) {
        const dist = Math.hypot(
          e.clientX - wirePressRef.current.x,
          e.clientY - wirePressRef.current.y
        );
        wirePressRef.current = null;
        if (dist > 28) {
          setWiringFromId(null);
          setMousePos(null);
        }
      }
    }
  };

  const handleDropFromPalette = (e: React.DragEvent) => {
    e.preventDefault();
    const type = e.dataTransfer.getData('application/x-sys-component') as ComponentType;
    if (!type || !COMPONENT_SPECS[type]) return;
    const pt = getCanvasRelativeCoords(e.clientX, e.clientY);
    addComponentAt(type, pt.x - NODE_W / 2, pt.y - NODE_H / 2, false);
  };

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) ?? null;
  const selectedMetrics = selectedNode ? sim.nodeMetrics[selectedNode.id] : null;
  const wiringFromNode = wiringFromId ? nodes.find((n) => n.id === wiringFromId) ?? null : null;

  return (
    <div className="flex flex-col bg-slate-50 min-h-[calc(100vh-4rem)]">
      {/* Top Studio Control Bar */}
      <div className="bg-white border-b border-slate-200 px-4 lg:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
        {/* Left: Simulation Play + Guided Problem / Template Picker + Wire Mode */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsRunning((r) => !r)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isRunning
                ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                : 'bg-blue-700 text-white hover:bg-blue-800'
            }`}
          >
            {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isRunning ? 'Live' : 'Paused'}
          </button>

          <label className="sr-only" htmlFor="problem-select">
            Guided Problem or Sandbox Template
          </label>
          <select
            id="problem-select"
            value={`prob:${activeProblem.id}`}
            onChange={(e) => {
              const val = e.target.value;
              if (val.startsWith('prob:')) {
                loadGuidedProblem(val.slice(5));
                setRightTab('guided');
              } else if (val.startsWith('tpl:')) {
                loadSandboxTemplate(val.slice(4));
              }
            }}
            className="px-3 py-1.5 text-xs font-medium text-slate-800 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600 max-w-[260px]"
          >
            <optgroup label="Guided Learning Problems">
              {GUIDED_PROBLEMS.map((p) => (
                <option key={p.id} value={`prob:${p.id}`}>
                  {p.number}. {p.title}
                </option>
              ))}
            </optgroup>
            <optgroup label="Sandbox Presets">
              {CANVAS_TEMPLATES.map((t) => (
                <option key={t.id} value={`tpl:${t.id}`}>
                  Preset: {t.name}
                </option>
              ))}
            </optgroup>
          </select>

          <button
            type="button"
            onClick={() => {
              setWireMode((w) => !w);
              setWiringFromId(null);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              wireMode || wiringFromId
                ? 'bg-blue-50 text-blue-800 border-blue-400'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Cable className="w-3.5 h-3.5" />
            {wiringFromId ? 'Click Target Node...' : wireMode ? 'Wire Mode: ON' : 'Wire Nodes'}
          </button>

          <button
            type="button"
            onClick={() => loadSandboxTemplate('blank')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear
          </button>

          {/* AWS Cloud Region Selector */}
          <div className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-50 border border-slate-200">
            <MapPin className="w-3.5 h-3.5 text-blue-700 shrink-0" />
            <label htmlFor="aws-region-select" className="sr-only">
              AWS Deployment Region
            </label>
            <select
              id="aws-region-select"
              value={region}
              onChange={(e) => setRegion(e.target.value as AwsRegionId)}
              className="text-xs font-mono font-medium text-slate-800 bg-transparent focus:outline-none cursor-pointer"
            >
              {Object.values(AWS_REGIONS).map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} · {r.location} ({r.priceMultiplier === 1 ? '1.0x' : `+${Math.round((r.priceMultiplier - 1) * 100)}%`})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Center: Live Global Traffic Scale Slider */}
        {primaryUsersNode && (
          <div className="flex items-center gap-2.5 px-3 py-1 rounded-lg bg-slate-50 border border-slate-200">
            <span className="text-[11px] font-medium text-slate-600 whitespace-nowrap">
              Traffic Load:
            </span>
            <input
              type="range"
              aria-label="Global traffic scale in requests per second"
              min={2000}
              max={200000}
              step={2000}
              value={primaryUsersNode.sourceRps}
              onChange={(e) =>
                updateNode(primaryUsersNode.id, { sourceRps: Number(e.target.value) })
              }
              className="w-24 sm:w-28 accent-blue-700 cursor-pointer"
            />
            <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums w-16 text-right">
              {formatRps(primaryUsersNode.sourceRps)}
            </span>
          </div>
        )}

        {/* Right: Chaos Engineering Switches */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setChaos((c) => ({ ...c, trafficSpike5x: !c.trafficSpike5x }))}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              chaos.trafficSpike5x
                ? 'bg-red-50 text-red-800 border-red-300'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            5x Spike
          </button>

          <button
            type="button"
            onClick={() => setChaos((c) => ({ ...c, cacheMissStorm: !c.cacheMissStorm }))}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              chaos.cacheMissStorm
                ? 'bg-amber-50 text-amber-800 border-amber-300'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            Cache Storm
          </button>

          <button
            type="button"
            onClick={() => setChaos((c) => ({ ...c, networkJitter: !c.networkJitter }))}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              chaos.networkJitter
                ? 'bg-amber-50 text-amber-800 border-amber-300'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            +80ms Jitter
          </button>
        </div>
      </div>

      {/* Main 3-Pane Whiteboard Workspace */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-[580px]">
        {/* LEFT RAIL: Drag-or-Click Cloud Service Palette */}
        <aside
          aria-label="System components palette"
          className="lg:col-span-2 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 p-3 overflow-y-auto lg:max-h-[680px]"
        >
          <div className="text-xs font-semibold text-slate-800 px-1 mb-0.5">
            Cloud Palette
          </div>
          <p className="text-[11px] text-slate-500 px-1 mb-2">
            Drag or click · AWS mapped
          </p>

          <div className="relative mb-3">
            <Search className="w-3 h-3 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={paletteQuery}
              onChange={(e) => setPaletteQuery(e.target.value)}
              placeholder="Filter AWS / tier..."
              className="w-full pl-7 pr-2 py-1.5 text-[11px] bg-slate-50 border border-slate-200 rounded-md text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white"
            />
          </div>

          <div className="space-y-4">
            {CATEGORIES.map((category) => {
              const q = paletteQuery.trim().toLowerCase();
              const specs = Object.values(COMPONENT_SPECS).filter(
                (s) =>
                  s.category === category &&
                  (!q ||
                    s.label.toLowerCase().includes(q) ||
                    s.shortLabel.toLowerCase().includes(q) ||
                    s.awsService.toLowerCase().includes(q))
              );
              if (specs.length === 0) return null;
              return (
                <div key={category}>
                  <div className="text-[11px] font-medium text-slate-400 px-1 mb-1.5">
                    {category}
                  </div>
                  <div className="grid grid-cols-2 lg:grid-cols-1 gap-1.5">
                    {specs.map((spec) => {
                      const Icon = getComponentIcon(spec.type);
                      return (
                        <button
                          key={spec.type}
                          type="button"
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData('application/x-sys-component', spec.type);
                          }}
                          onClick={() => addComponentAt(spec.type)}
                          className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-blue-500 text-left transition-colors cursor-grab active:cursor-grabbing"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <Icon className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                            <div className="min-w-0">
                              <div className="text-xs font-medium text-slate-800 truncate leading-tight">
                                {spec.shortLabel}
                              </div>
                              <div className="text-[10px] font-mono text-slate-400 truncate leading-tight">
                                {spec.awsService}
                              </div>
                            </div>
                          </div>
                          <Plus className="w-3 h-3 text-slate-400 shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </aside>

        {/* CENTER STAGE: Multi-Canvas Tabs + Interactive Drag-and-Drop Architectural Whiteboard */}
        <div className="lg:col-span-7 flex flex-col bg-slate-50 min-w-0">
          {/* Multi-Canvas Tab Bar */}
          <div className="bg-slate-100/80 border-b border-slate-200 px-3 py-1.5 flex items-center justify-between gap-2 overflow-x-auto">
            <div className="flex items-center gap-1 min-w-0">
              {tabs.map((tab) => {
                const isCurrent = tab.id === activeTab.id;
                return (
                  <div
                    key={tab.id}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 border ${
                      isCurrent
                        ? 'bg-white text-slate-900 border-slate-300 shadow-2xs'
                        : 'bg-transparent text-slate-600 border-transparent hover:bg-white/60 hover:text-slate-900'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTabId(tab.id);
                        setSelectedNodeId(tab.nodes[0]?.id ?? null);
                        setWiringFromId(null);
                      }}
                      className="cursor-pointer"
                    >
                      {tab.name}
                    </button>
                    {tabs.length > 1 && (
                      <button
                        type="button"
                        aria-label={`Close ${tab.name}`}
                        onClick={() => closeTab(tab.id)}
                        className="text-slate-400 hover:text-red-600 font-bold leading-none cursor-pointer"
                      >
                        ×
                      </button>
                    )}
                  </div>
                );
              })}

              <button
                type="button"
                onClick={() => createNewTab(false)}
                title="Open blank design tab"
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium text-slate-600 hover:bg-white hover:text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                New Tab
              </button>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => createNewTab(true)}
                title="Duplicate current canvas to test an alternative topology"
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
              >
                <Copy className="w-3 h-3" />
                Clone to Compare
              </button>
              {tabs.length > 1 && (
                <button
                  type="button"
                  onClick={() => setShowCompareDrawer((s) => !s)}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold border whitespace-nowrap cursor-pointer ${
                    showCompareDrawer
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-blue-700 border-blue-200 hover:bg-blue-50'
                  }`}
                >
                  <GitCompare className="w-3 h-3" />
                  Compare ({tabs.length})
                </button>
              )}
            </div>
          </div>

          {/* Side-by-Side Multi-Canvas Comparison Strip */}
          {showCompareDrawer && tabs.length > 1 && (
            <div className="bg-white border-b border-slate-200 px-4 py-2.5 space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-slate-800">
                  Topology Comparison Matrix
                </span>
                <button
                  type="button"
                  onClick={() => setShowCompareDrawer(false)}
                  className="text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  Hide
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[11px] font-mono tabular-nums">
                  <thead className="text-slate-500 font-sans border-b border-slate-100">
                    <tr>
                      <th className="py-1 pr-3 font-medium">Canvas</th>
                      <th className="py-1 pr-3 font-medium">Region</th>
                      <th className="py-1 pr-3 font-medium">Score</th>
                      <th className="py-1 pr-3 font-medium">p99</th>
                      <th className="py-1 pr-3 font-medium">Errors</th>
                      <th className="py-1 font-medium">Total AWS Bill</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {tabComparisons.map(({ tab, sim: tSim, evaluation: tEval }) => (
                      <tr
                        key={tab.id}
                        onClick={() => setActiveTabId(tab.id)}
                        className={`cursor-pointer ${
                          tab.id === activeTab.id ? 'bg-blue-50/50 font-semibold' : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="py-1 pr-3 font-sans text-slate-900">{tab.name}</td>
                        <td className="py-1 pr-3 text-slate-600">{tab.region}</td>
                        <td className={`py-1 pr-3 ${verdictTone(tEval.verdict)}`}>
                          {tEval.totalScore}/100
                        </td>
                        <td className="py-1 pr-3 text-slate-800">{tSim.p99LatencyMs} ms</td>
                        <td
                          className={`py-1 pr-3 ${
                            tSim.errorRatePct > 0 ? 'text-red-700' : 'text-emerald-700'
                          }`}
                        >
                          {tSim.errorRatePct}%
                        </td>
                        <td className="py-1 text-slate-900">
                          ${tSim.costBreakdown.totalMonthlyUsd.toLocaleString()}/mo
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Live Wiring Mode & Connection Feedback Banner */}
          {(wiringFromNode || wireMode || linkToast) && (
            <div
              className={`border-b px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs ${
                linkToast && !wiringFromNode
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-blue-50 border-blue-200 text-blue-900'
              }`}
            >
              <span className="font-medium flex items-center gap-1.5">
                {linkToast && !wiringFromNode ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    {linkToast}
                  </>
                ) : wiringFromNode ? (
                  <>
                    <Link2 className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                    Linking from &quot;{wiringFromNode.label}&quot; → click any green-highlighted component (or press Esc to cancel).
                  </>
                ) : (
                  <>
                    <Cable className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                    Wire Mode ON: click a source component, then click a target component to link them.
                  </>
                )}
              </span>
              {wiringFromNode && (
                <button
                  type="button"
                  onClick={() => {
                    setWiringFromId(null);
                    setMousePos(null);
                    wirePressRef.current = null;
                  }}
                  className="px-2 py-0.5 rounded-md bg-white border border-blue-300 text-[11px] font-semibold text-blue-800 hover:bg-blue-100 cursor-pointer"
                >
                  Cancel Link
                </button>
              )}
            </div>
          )}

          {/* Interactive Canvas Surface */}
          <div
            ref={canvasRef}
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDropFromPalette}
            onPointerDown={handleCanvasPointerDown}
            onPointerMove={handleCanvasPointerMove}
            onPointerUp={handleCanvasPointerUp}
            className="relative flex-1 overflow-auto blueprint-grid select-none min-h-[470px]"
          >
            <div
              className="relative"
              style={{ width: `${CANVAS_W}px`, height: `${CANVAS_H}px` }}
            >
              {/* SVG Layer for Bézier Edges + Live Animated Traffic Packets */}
              <svg
                width={CANVAS_W}
                height={CANVAS_H}
                className="absolute inset-0 pointer-events-none"
              >
                <defs>
                  <marker
                    id="wire-arrow-nominal"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#0284C7" />
                  </marker>
                  <marker
                    id="wire-arrow-warm"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#D97706" />
                  </marker>
                  <marker
                    id="wire-arrow-overload"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#DC2626" />
                  </marker>
                  <marker
                    id="wire-arrow-idle"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#94A3B8" />
                  </marker>
                </defs>

                {edges.map((edge) => {
                  const from = nodes.find((n) => n.id === edge.from);
                  const to = nodes.find((n) => n.id === edge.to);
                  if (!from || !to) return null;

                  const { d } = buildEdgePath(from, to);
                  const em = sim.edgeMetrics[edge.id];
                  const status = em?.status ?? 'idle';
                  const rps = em?.rps ?? 0;

                  const strokeColor =
                    status === 'overload' || status === 'down'
                      ? '#DC2626'
                      : status === 'warm'
                      ? '#D97706'
                      : status === 'nominal'
                      ? '#0284C7'
                      : '#94A3B8';

                  const markerId =
                    status === 'overload' || status === 'down'
                      ? 'wire-arrow-overload'
                      : status === 'warm'
                      ? 'wire-arrow-warm'
                      : status === 'nominal'
                      ? 'wire-arrow-nominal'
                      : 'wire-arrow-idle';

                  const durSec =
                    rps > 40000 ? '0.65s' : rps > 15000 ? '1.1s' : '1.75s';

                  return (
                    <g key={edge.id}>
                      <path
                        id={`path-${edge.id}`}
                        d={d}
                        fill="none"
                        stroke={strokeColor}
                        strokeWidth={rps > 0 ? 2.25 : 1.5}
                        strokeDasharray={status === 'down' ? '5 5' : undefined}
                        markerEnd={`url(#${markerId})`}
                      />
                      {isRunning && rps > 0 && status !== 'down' && (
                        <>
                          <circle r="4" fill={strokeColor}>
                            <animateMotion dur={durSec} repeatCount="indefinite" path={d} />
                          </circle>
                          {rps >= 10000 && (
                            <circle r="3.5" fill={strokeColor} opacity="0.75">
                              <animateMotion
                                dur={durSec}
                                begin="0.45s"
                                repeatCount="indefinite"
                                path={d}
                              />
                            </circle>
                          )}
                        </>
                      )}
                    </g>
                  );
                })}

                {wiringFromNode && mousePos && (
                  <path
                    d={`M ${wiringFromNode.x + NODE_W} ${wiringFromNode.y + NODE_H / 2} L ${mousePos.x} ${mousePos.y}`}
                    fill="none"
                    stroke="#1D4ED8"
                    strokeWidth="2"
                    strokeDasharray="6 4"
                  />
                )}
              </svg>

              {/* Edge RPS Labels & 1-Click Delete Buttons */}
              {edges.map((edge) => {
                const from = nodes.find((n) => n.id === edge.from);
                const to = nodes.find((n) => n.id === edge.to);
                if (!from || !to) return null;
                const { midX, midY } = buildEdgePath(from, to);
                const em = sim.edgeMetrics[edge.id];
                const rps = em?.rps ?? 0;

                return (
                  <div
                    key={`lbl-${edge.id}`}
                    style={{
                      left: `${midX}px`,
                      top: `${midY}px`,
                      transform: 'translate(-50%, -50%)',
                    }}
                    className="absolute z-10 flex items-center gap-1 bg-white/95 border border-slate-200 rounded-md px-1.5 py-0.5 text-[10px] font-mono tabular-nums text-slate-700 shadow-2xs"
                  >
                    <span>{formatRps(rps)}</span>
                    <button
                      type="button"
                      title="Remove wire"
                      aria-label={`Disconnect ${from.label} to ${to.label}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        removeEdge(edge.id);
                      }}
                      className="text-slate-400 hover:text-red-600 font-sans font-bold px-0.5 cursor-pointer"
                    >
                      ×
                    </button>
                  </div>
                );
              })}

              {/* Interactive Draggable Architecture Nodes */}
              {nodes.map((node) => {
                const Icon = getComponentIcon(node.type);
                const m = sim.nodeMetrics[node.id];
                const isSelected = selectedNodeId === node.id;
                const isWiringSource = wiringFromId === node.id;
                const status = m?.status ?? 'idle';

                const isWireTargetCandidate = Boolean(wiringFromId && wiringFromId !== node.id);

                const borderClass = isWiringSource
                  ? 'border-blue-600 ring-2 ring-blue-300'
                  : isWireTargetCandidate
                  ? 'border-emerald-500 ring-2 ring-emerald-200 hover:bg-emerald-50/40'
                  : status === 'down' || status === 'overload'
                  ? 'border-red-500 bg-red-50/40'
                  : status === 'warm'
                  ? 'border-amber-400 bg-amber-50/30'
                  : isSelected
                  ? 'border-blue-600'
                  : 'border-slate-300 hover:border-slate-400';

                const statusText =
                  status === 'down'
                    ? 'DOWN'
                    : status === 'overload'
                    ? 'OVERLOAD'
                    : status === 'warm'
                    ? 'WARM'
                    : status === 'nominal'
                    ? 'OK'
                    : 'IDLE';

                const statusColor =
                  status === 'down' || status === 'overload'
                    ? 'text-red-700'
                    : status === 'warm'
                    ? 'text-amber-700'
                    : status === 'nominal'
                    ? 'text-emerald-700'
                    : 'text-slate-400';

                const barColor =
                  status === 'overload'
                    ? 'bg-red-600'
                    : status === 'warm'
                    ? 'bg-amber-500'
                    : 'bg-blue-600';

                return (
                  <div
                    key={node.id}
                    data-node-id={node.id}
                    role="button"
                    tabIndex={0}
                    onPointerDown={(e) => handleNodePointerDown(e, node)}
                    onPointerUp={(e) => handleNodePointerUp(e, node)}
                    onClick={(e) => e.stopPropagation()}
                    onDoubleClick={() => {
                      setSelectedNodeId(node.id);
                      setRightTab('inspector');
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        setSelectedNodeId(node.id);
                        setRightTab('inspector');
                      }
                    }}
                    style={{
                      left: `${node.x}px`,
                      top: `${node.y}px`,
                      width: `${NODE_W}px`,
                      height: `${NODE_H}px`,
                    }}
                    className={`absolute z-20 rounded-xl bg-white border-2 p-2.5 shadow-xs transition-shadow flex flex-col justify-between ${
                      isWireTargetCandidate || wireMode
                        ? 'cursor-crosshair'
                        : 'cursor-grab active:cursor-grabbing'
                    } ${borderClass}`}
                  >
                    {/* Floating Quick Action Toolbar above Selected Component */}
                    {isSelected && !isWireTargetCandidate && (
                      <div
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => e.stopPropagation()}
                        className="absolute -top-8 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1 bg-slate-900 text-white rounded-md px-1.5 py-0.5 shadow-md whitespace-nowrap"
                      >
                        <button
                          type="button"
                          onPointerDown={(e) => {
                            e.stopPropagation();
                            if (wiringFromId === node.id) {
                              setWiringFromId(null);
                              setMousePos(null);
                            } else {
                              startWiringFrom(node, e.clientX, e.clientY);
                              wirePressRef.current = null;
                            }
                          }}
                          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-blue-600 hover:bg-blue-500 text-white cursor-pointer"
                        >
                          <Link2 className="w-2.5 h-2.5" />
                          {isWiringSource ? 'Cancel' : 'Link →'}
                        </button>
                        <button
                          type="button"
                          onPointerDown={(e) => {
                            e.stopPropagation();
                            setRightTab('inspector');
                          }}
                          className="px-1.5 py-0.5 rounded text-[10px] font-medium text-slate-200 hover:bg-slate-700 cursor-pointer"
                        >
                          Tune
                        </button>
                        <button
                          type="button"
                          onPointerDown={(e) => {
                            e.stopPropagation();
                            deleteNode(node.id);
                          }}
                          title="Delete component"
                          className="px-1 py-0.5 rounded text-[10px] font-bold text-slate-300 hover:text-rose-400 cursor-pointer"
                        >
                          ×
                        </button>
                      </div>
                    )}

                    {/* Target Callout Badge when another node is actively linking */}
                    {isWireTargetCandidate && (
                      <div
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          finishWiringTo(node.id);
                        }}
                        className="absolute -top-7 left-1/2 -translate-x-1/2 z-30 px-2 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] font-semibold shadow-sm whitespace-nowrap cursor-pointer hover:bg-emerald-700"
                      >
                        Click to Link Here
                      </div>
                    )}

                    {/* Left Input Port Handle */}
                    {node.type !== 'users' && (
                      <button
                        type="button"
                        title={
                          isWireTargetCandidate
                            ? `Link into ${node.label}`
                            : `Input port of ${node.label}`
                        }
                        aria-label={`Input port of ${node.label}`}
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          if (wiringFromId) {
                            finishWiringTo(node.id);
                          }
                        }}
                        onPointerUp={(e) => {
                          e.stopPropagation();
                          if (wiringFromId && wiringFromId !== node.id) {
                            finishWiringTo(node.id);
                          }
                        }}
                        onClick={(e) => e.stopPropagation()}
                        className={`absolute -left-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all cursor-crosshair ${
                          isWireTargetCandidate
                            ? 'bg-emerald-500 border-white scale-110 shadow-sm'
                            : 'bg-white border-slate-400 hover:border-blue-600'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isWireTargetCandidate ? 'bg-white' : 'bg-slate-400'
                          }`}
                        />
                      </button>
                    )}

                    <div className="flex items-center justify-between gap-1.5">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <Icon
                          className={`w-3.5 h-3.5 shrink-0 ${
                            status === 'down' || status === 'overload'
                              ? 'text-red-600'
                              : 'text-blue-700'
                          }`}
                        />
                        <span className="text-xs font-semibold text-slate-900 truncate">
                          {node.label}
                        </span>
                      </div>
                      {node.replicas > 1 && (
                        <span className="font-mono text-[10px] font-semibold text-blue-700 shrink-0 tabular-nums">
                          ×{node.replicas}
                        </span>
                      )}
                    </div>

                    <div className="text-[10px] font-mono text-slate-500 truncate -mt-0.5">
                      {node.type === 'users'
                        ? `${region} · ${COMPONENT_SPECS[node.type].awsService}`
                        : `${getEffectiveNodeTier(node)?.label ?? COMPONENT_SPECS[node.type].awsService}${
                            node.multiAz && COMPONENT_SPECS[node.type].supportsMultiAz
                              ? ' · Multi-AZ'
                              : ''
                          }`}
                    </div>

                    <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
                      <span className="text-slate-600">
                        {formatRps(m?.incomingRps ?? 0)}
                      </span>
                      <span className={`font-semibold ${statusColor}`}>
                        {statusText}
                        {node.type !== 'users' && m && m.incomingRps > 0 && !node.crashed
                          ? ` ${m.utilizationPct}%`
                          : ''}
                      </span>
                    </div>

                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-200 ${barColor}`}
                        style={{
                          width: `${Math.min(100, node.type === 'users' ? 100 : m?.utilizationPct ?? 0)}%`,
                        }}
                      />
                    </div>

                    {/* Right Output Port Handle (+): works for BOTH click-to-link AND drag-to-link */}
                    <button
                      type="button"
                      title="Click or drag to link to another component"
                      aria-label={`Connect from ${node.label}`}
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        // If already linking from ANOTHER node, clicking this '+' finishes the link!
                        if (wiringFromId && wiringFromId !== node.id) {
                          finishWiringTo(node.id);
                          return;
                        }
                        startWiringFrom(node, e.clientX, e.clientY);
                      }}
                      onPointerUp={(e) => {
                        e.stopPropagation();
                        const hitNodeId = findNodeIdAtPoint(e.clientX, e.clientY);
                        if (wiringFromId && hitNodeId && hitNodeId !== wiringFromId) {
                          finishWiringTo(hitNodeId);
                          return;
                        }
                        if (wiringFromId && wiringFromId !== node.id) {
                          finishWiringTo(node.id);
                          return;
                        }
                        // Released on same '+' button: keep click-to-link active!
                        wirePressRef.current = null;
                      }}
                      onClick={(e) => e.stopPropagation()}
                      className={`absolute -right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full border-2 flex items-center justify-center text-[11px] font-bold shadow-xs transition-colors cursor-crosshair ${
                        isWiringSource
                          ? 'bg-blue-700 border-blue-700 text-white'
                          : isWireTargetCandidate
                          ? 'bg-emerald-600 border-white text-white'
                          : 'bg-white border-blue-600 text-blue-700 hover:bg-blue-700 hover:text-white'
                      }`}
                    >
                      +
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom Real-Time Telemetry + Live 100-Pt Score Strip */}
          <div className="bg-white border-t border-slate-200 px-5 py-3">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-5 font-mono tabular-nums">
                <div>
                  <div className="text-[10px] font-sans text-slate-500">Incoming RPS</div>
                  <div className="text-sm font-semibold text-slate-900">
                    {sim.totalIncomingRps.toLocaleString()}/s
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-sans text-slate-500">p50 / p95 / p99</div>
                  <div
                    className={`text-sm font-semibold ${
                      sim.p99LatencyMs > activeProblem.maxLatencyMs
                        ? 'text-red-700'
                        : 'text-slate-900'
                    }`}
                  >
                    {sim.p50LatencyMs} / {sim.p95LatencyMs} / {sim.p99LatencyMs} ms
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-sans text-slate-500">Error Rate</div>
                  <div
                    className={`text-sm font-semibold ${
                      sim.errorRatePct > 0 ? 'text-red-700' : 'text-emerald-700'
                    }`}
                  >
                    {sim.errorRatePct}%
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setRightTab('bill')}
                  className="text-left group cursor-pointer"
                  title="Inspect itemized monthly AWS bill"
                >
                  <div className="text-[10px] font-sans text-slate-500 group-hover:text-blue-700">
                    AWS Bill ({region})
                  </div>
                  <div className="text-sm font-semibold text-slate-900 group-hover:text-blue-700">
                    ${sim.costBreakdown.totalMonthlyUsd.toLocaleString()}/mo
                  </div>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setRightTab('score')}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <Award className={`w-4 h-4 ${verdictTone(evaluation.verdict)}`} />
                <div className="text-left">
                  <div className="text-[10px] text-slate-500 leading-none">Architecture Score</div>
                  <div className="font-mono text-xs font-bold tabular-nums text-slate-900 mt-0.5">
                    {evaluation.totalScore}/100{' '}
                    <span className={`font-sans font-semibold ${verdictTone(evaluation.verdict)}`}>
                      · {evaluation.verdict}
                    </span>
                  </div>
                </div>
              </button>
            </div>

            <div className="mt-2 pt-2 border-t border-slate-100 text-xs flex items-center gap-2">
              {sim.errorRatePct > 0 || sim.p99LatencyMs > 120 ? (
                <ShieldAlert className="w-3.5 h-3.5 text-red-600 shrink-0" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              )}
              <span className="text-slate-700">{sim.bottleneckSummary}</span>
            </div>
          </div>
        </div>

        {/* RIGHT RAIL: Guided Coach | 100-Pt Scorecard | Cloud Bill | Node Inspector */}
        <aside className="lg:col-span-3 bg-white border-t lg:border-t-0 lg:border-l border-slate-200 flex flex-col lg:max-h-[680px]">
          <div className="p-2 border-b border-slate-200 grid grid-cols-4 gap-1 bg-slate-50">
            <button
              type="button"
              onClick={() => setRightTab('guided')}
              className={`py-1.5 text-[11px] font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                rightTab === 'guided'
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Guided
            </button>
            <button
              type="button"
              onClick={() => setRightTab('score')}
              className={`py-1.5 text-[11px] font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                rightTab === 'score'
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Score {evaluation.totalScore}
            </button>
            <button
              type="button"
              onClick={() => setRightTab('bill')}
              className={`py-1.5 text-[11px] font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                rightTab === 'bill'
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Cloud Bill
            </button>
            <button
              type="button"
              onClick={() => setRightTab('inspector')}
              className={`py-1.5 text-[11px] font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                rightTab === 'inspector'
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Hardware
            </button>
          </div>

          <div className="p-4 overflow-y-auto flex-1">
            {/* TAB 1: GUIDED SYSTEMFORGE COACH */}
            {rightTab === 'guided' && (
              <div className="space-y-4">
                {/* Compact Problem Number Switcher */}
                <div className="grid grid-cols-6 gap-1">
                  {GUIDED_PROBLEMS.map((p) => {
                    const active = p.id === activeProblem.id;
                    const solved = solvedProblems.includes(p.id);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => loadGuidedProblem(p.id)}
                        title={p.title}
                        className={`py-1.5 rounded-md border text-[11px] font-mono font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-slate-900 text-white border-slate-900'
                            : solved
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {p.number}
                      </button>
                    );
                  })}
                </div>

                {/* Active Problem Header & Targets */}
                <div className="space-y-1.5">
                  <div className="text-[11px] font-mono text-blue-700">
                    Problem {activeProblem.number} · {activeProblem.difficulty}
                  </div>
                  <h3 className="font-display text-sm font-bold text-slate-900 leading-snug">
                    {activeProblem.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{activeProblem.brief}</p>
                  <div className="pt-1 text-[11px] font-mono text-slate-500 tabular-nums">
                    Target {formatRps(activeProblem.targetRps)} · p99 &lt;{activeProblem.maxLatencyMs}ms · Budget ${activeProblem.maxCostUsd}/mo
                  </div>
                </div>

                {/* Step-by-Step Auto-Verified Guide */}
                <div className="space-y-2">
                  {stepResults.map((step, idx) => {
                    const hintOpen = Boolean(expandedHints[step.id]);
                    return (
                      <div
                        key={step.id}
                        className={`rounded-lg border p-2.5 space-y-2 transition-colors ${
                          step.passed
                            ? 'bg-emerald-50/70 border-emerald-200'
                            : 'bg-slate-50/70 border-slate-200'
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          {step.passed ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          ) : (
                            <span className="w-4 h-4 rounded-full border border-slate-400 text-[10px] font-mono font-semibold text-slate-600 flex items-center justify-center shrink-0 mt-0.5">
                              {idx + 1}
                            </span>
                          )}
                          <span
                            className={`text-xs leading-snug ${
                              step.passed ? 'text-emerald-950 font-medium' : 'text-slate-800'
                            }`}
                          >
                            {step.instruction}
                          </span>
                        </div>

                        {!step.passed && (
                          <div className="pl-6 flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedHints((prev) => ({
                                  ...prev,
                                  [step.id]: !prev[step.id],
                                }))
                              }
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-700 hover:text-blue-900 cursor-pointer"
                            >
                              <HelpCircle className="w-3 h-3" />
                              {hintOpen ? 'Hide Hint' : 'Show Hint'}
                            </button>

                            {step.recommendedType && (
                              <button
                                type="button"
                                onClick={() => addComponentAt(step.recommendedType!)}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-blue-200 bg-white text-[11px] font-semibold text-blue-700 hover:bg-blue-50 cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                                Add {COMPONENT_SPECS[step.recommendedType].shortLabel}
                              </button>
                            )}
                          </div>
                        )}

                        {hintOpen && !step.passed && (
                          <div className="ml-6 text-[11px] text-slate-600 bg-white border border-slate-200 rounded-md p-2 leading-relaxed">
                            {step.hint}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {allStepsPassed && (
                  <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-300 text-xs text-emerald-950 space-y-1">
                    <div className="font-semibold flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
                      All Guided Steps Verified!
                    </div>
                    <p className="text-[11px] text-emerald-800">
                      {loadedRefBanner
                        ? 'Inspect this reference topology, toggle Chaos Switches, or switch to the Score tab.'
                        : 'Great work! Check your 100-point breakdown in the Score tab or try the next problem.'}
                    </p>
                  </div>
                )}

                {/* Guided Utility Buttons */}
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => loadGuidedProblem(activeProblem.id)}
                    className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset Starter
                  </button>
                  <button
                    type="button"
                    onClick={loadReferenceSolution}
                    className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-slate-900 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Reference Arch
                  </button>
                </div>

                {onOpenVisualBasics && (
                  <button
                    type="button"
                    onClick={onOpenVisualBasics}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs text-slate-800 transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2 font-medium">
                      <BookOpen className="w-3.5 h-3.5 text-blue-700" />
                      Learn Fundamentals Visually
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                  </button>
                )}
              </div>
            )}

            {/* TAB 2: 100-POINT 5-DIMENSION SCORECARD */}
            {rightTab === 'score' && (
              <div className="space-y-4">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center space-y-1">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500">
                    Connectivity-Aware Score
                  </div>
                  <div className="font-mono text-3xl font-bold text-slate-900 tabular-nums">
                    {evaluation.totalScore}
                    <span className="text-base font-normal text-slate-400"> / 100</span>
                  </div>
                  <div className={`text-sm font-display font-bold ${verdictTone(evaluation.verdict)}`}>
                    {evaluation.verdict}
                  </div>
                  <div className="text-[10px] font-mono text-slate-500 pt-1">
                    Needs Work &lt;31 · Good 51+ · Excellent 71+ · Architect 86+
                  </div>
                </div>

                {/* 5 Dimension Bars */}
                <div className="space-y-3">
                  {evaluation.dimensions.map((dim) => {
                    const pct = Math.round((dim.score / dim.max) * 100);
                    const barColor =
                      pct >= 80
                        ? 'bg-emerald-600'
                        : pct >= 55
                        ? 'bg-blue-600'
                        : pct >= 35
                        ? 'bg-amber-500'
                        : 'bg-rose-600';
                    return (
                      <div key={dim.name} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-800">{dim.name}</span>
                          <span className="font-mono font-semibold text-slate-700 tabular-nums">
                            {dim.score}/{dim.max}
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <p className="text-[11px] text-slate-500 leading-snug">{dim.feedback}</p>
                      </div>
                    );
                  })}
                </div>

                {/* Next Coaching Tip */}
                <div className="rounded-lg border border-slate-200 bg-white p-3 space-y-1">
                  <div className="text-[11px] font-semibold text-blue-700 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Highest-Impact Next Step
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {evaluation.nextActionTip}
                  </p>
                </div>
              </div>
            )}

            {/* TAB 3: GRANULAR AWS CLOUD BILL & FINOPS ADVISOR */}
            {rightTab === 'bill' && (
              <div className="space-y-4">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
                    <span>AWS Monthly Estimate</span>
                    <span className="text-blue-700 font-semibold">
                      {sim.costBreakdown.region.name}
                    </span>
                  </div>
                  <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                    ${sim.costBreakdown.totalMonthlyUsd.toLocaleString()}
                    <span className="text-xs font-normal text-slate-500"> / month</span>
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 tabular-nums">
                    Infra ${sim.monthlyCostUsd.toLocaleString()} · Egress ${sim.costBreakdown.egressUsd.toLocaleString()} ({sim.costBreakdown.estimatedEgressTb} TB)
                  </div>
                </div>

                {/* Category Spend Breakdown */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-800">Spend by Tier</div>
                  {[
                    { label: 'Compute & Sync', usd: sim.costBreakdown.computeUsd, color: 'bg-blue-600' },
                    { label: 'Database & Storage', usd: sim.costBreakdown.dataUsd, color: 'bg-indigo-600' },
                    { label: 'Edge & Networking', usd: sim.costBreakdown.edgeUsd, color: 'bg-sky-500' },
                    { label: 'Internet Egress Transfer', usd: sim.costBreakdown.egressUsd, color: 'bg-amber-500' },
                  ].map((cat) => {
                    const pct =
                      sim.costBreakdown.totalMonthlyUsd > 0
                        ? Math.round((cat.usd / sim.costBreakdown.totalMonthlyUsd) * 100)
                        : 0;
                    return (
                      <div key={cat.label} className="space-y-1">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-slate-700">{cat.label}</span>
                          <span className="font-mono font-semibold text-slate-900 tabular-nums">
                            ${cat.usd.toLocaleString()} ({pct}%)
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                          <div className={`h-full rounded-full ${cat.color}`} style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Itemized Per-Service AWS Bill */}
                <div className="space-y-2 pt-2 border-t border-slate-200">
                  <div className="text-xs font-semibold text-slate-800">
                    Itemized Services (click to resize)
                  </div>
                  <div className="space-y-1.5">
                    {sim.costBreakdown.lineItems.map((item) => (
                      <button
                        key={item.nodeId}
                        type="button"
                        onClick={() => {
                          setSelectedNodeId(item.nodeId);
                          setRightTab('inspector');
                        }}
                        className="w-full text-left px-2.5 py-2 rounded-lg border border-slate-200 bg-white hover:border-blue-400 hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-slate-900 truncate">{item.label}</span>
                          <span className="font-mono font-semibold text-slate-900 tabular-nums shrink-0">
                            ${item.monthlyUsd.toLocaleString()}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-slate-500 mt-0.5">
                          <span className="truncate">
                            {item.awsService} · {item.tierLabel} ×{item.replicas}
                            {item.multiAz ? ' · Multi-AZ' : ''}
                          </span>
                          <span
                            className={`shrink-0 ${
                              item.utilizationPct > 100
                                ? 'text-red-600'
                                : item.utilizationPct > 0 && item.utilizationPct < 25 && item.replicas >= 2
                                ? 'text-amber-700'
                                : 'text-slate-500'
                            }`}
                          >
                            {item.utilizationPct}% util
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* FinOps Optimization Advisories */}
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-1.5">
                  <div className="text-[11px] font-semibold text-blue-700 flex items-center gap-1.5">
                    <DollarSign className="w-3.5 h-3.5" />
                    FinOps &amp; Regional Advisories
                  </div>
                  <ul className="space-y-1.5 text-[11px] text-slate-700 leading-relaxed">
                    {sim.costBreakdown.optimizationTips.map((tip, i) => (
                      <li key={i}>· {tip}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* TAB 4: NODE HARDWARE & SIZING INSPECTOR */}
            {rightTab === 'inspector' && (
              <div>
                {!selectedNode ? (
                  <div className="py-12 text-center text-xs text-slate-500">
                    Click any component on the whiteboard to pick AWS instance tiers, scale replicas,
                    or inject chaos.
                  </div>
                ) : (
                  <div className="space-y-5">
                    <div>
                      <div className="text-[11px] font-mono text-blue-700">
                        {COMPONENT_SPECS[selectedNode.type].awsService} ·{' '}
                        {COMPONENT_SPECS[selectedNode.type].category}
                      </div>
                      <label htmlFor="node-label-input" className="sr-only">
                        Node Name
                      </label>
                      <input
                        id="node-label-input"
                        type="text"
                        value={selectedNode.label}
                        onChange={(e) => updateNode(selectedNode.id, { label: e.target.value })}
                        className="mt-1 w-full px-2.5 py-1.5 text-sm font-semibold text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600 focus:bg-white"
                      />
                      <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                        {COMPONENT_SPECS[selectedNode.type].description}
                      </p>
                    </div>

                    {selectedMetrics && (
                      <div className="grid grid-cols-2 gap-2.5 p-3 rounded-lg bg-slate-50 border border-slate-200 font-mono text-xs tabular-nums">
                        <div>
                          <div className="text-[10px] font-sans text-slate-500">Incoming</div>
                          <div className="font-semibold text-slate-900">
                            {formatRps(selectedMetrics.incomingRps)}
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] font-sans text-slate-500">Utilization</div>
                          <div
                            className={`font-semibold ${
                              selectedMetrics.utilizationPct > 100
                                ? 'text-red-700'
                                : selectedMetrics.utilizationPct >= 75
                                ? 'text-amber-700'
                                : 'text-emerald-700'
                            }`}
                          >
                            {selectedMetrics.utilizationPct}%
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] font-sans text-slate-500">Tier Latency</div>
                          <div className="font-semibold text-slate-900">
                            {selectedMetrics.latencyMs} ms
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] font-sans text-slate-500">Dropped</div>
                          <div
                            className={`font-semibold ${
                              selectedMetrics.droppedRps > 0 ? 'text-red-700' : 'text-slate-700'
                            }`}
                          >
                            {formatRps(selectedMetrics.droppedRps)}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Hardware Instance SKU / Family Picker */}
                    {COMPONENT_SPECS[selectedNode.type].tiers && (
                      <div className="space-y-1.5">
                        <div className="text-xs font-medium text-slate-700">
                          AWS Instance / Hardware Tier
                        </div>
                        <div className="space-y-1.5">
                          {COMPONENT_SPECS[selectedNode.type].tiers!.map((tier) => {
                            const activeTier = getEffectiveNodeTier(selectedNode);
                            const isPicked = activeTier?.id === tier.id;
                            const unitCap = Math.round(
                              selectedNode.capacityPerUnit * tier.capacityMultiplier
                            );
                            const unitUsd = Math.round(
                              COMPONENT_SPECS[selectedNode.type].monthlyCostPerUnit *
                                tier.costMultiplier *
                                AWS_REGIONS[region].priceMultiplier
                            );
                            return (
                              <button
                                key={tier.id}
                                type="button"
                                onClick={() =>
                                  updateNode(selectedNode.id, { instanceTierId: tier.id })
                                }
                                className={`w-full text-left px-2.5 py-2 rounded-lg border transition-colors cursor-pointer ${
                                  isPicked
                                    ? 'bg-slate-900 text-white border-slate-900'
                                    : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50'
                                }`}
                              >
                                <div className="flex items-center justify-between text-xs font-mono font-semibold">
                                  <span>{tier.label}</span>
                                  <span>${unitUsd}/unit</span>
                                </div>
                                <div
                                  className={`flex items-center justify-between text-[10px] mt-0.5 ${
                                    isPicked ? 'text-slate-300' : 'text-slate-500'
                                  }`}
                                >
                                  <span>{tier.hardware}</span>
                                  <span className="font-mono">{formatRps(unitCap)} cap</span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Multi-AZ High Availability Toggle */}
                    {COMPONENT_SPECS[selectedNode.type].supportsMultiAz && (
                      <label className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer">
                        <div>
                          <div className="text-xs font-semibold text-slate-800">
                            Multi-AZ Failover Standby
                          </div>
                          <div className="text-[10px] text-slate-500">
                            Sync standby across 2 AZs (+85% cost, +2ms write sync)
                          </div>
                        </div>
                        <input
                          type="checkbox"
                          checked={Boolean(selectedNode.multiAz)}
                          onChange={(e) =>
                            updateNode(selectedNode.id, { multiAz: e.target.checked })
                          }
                          className="w-4 h-4 accent-blue-700 cursor-pointer"
                        />
                      </label>
                    )}

                    {selectedNode.type === 'users' && (
                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <label htmlFor="insp-rps" className="font-medium text-slate-700">
                            Base Traffic Load
                          </label>
                          <span className="font-mono font-semibold text-blue-700 tabular-nums">
                            {selectedNode.sourceRps.toLocaleString()} req/s
                          </span>
                        </div>
                        <input
                          id="insp-rps"
                          type="range"
                          min={2000}
                          max={200000}
                          step={2000}
                          value={selectedNode.sourceRps}
                          onChange={(e) =>
                            updateNode(selectedNode.id, { sourceRps: Number(e.target.value) })
                          }
                          className="w-full accent-blue-700 cursor-pointer"
                        />
                      </div>
                    )}

                    {selectedNode.type !== 'users' && (
                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <label htmlFor="insp-replicas" className="font-medium text-slate-700">
                            {selectedNode.type === 'sqldb' || selectedNode.type === 'nosql'
                              ? 'Shards / Nodes'
                              : 'Horizontal Replicas'}
                          </label>
                          <span className="font-mono font-semibold text-blue-700 tabular-nums">
                            ×{selectedNode.replicas} ($
                            {(
                              sim.costBreakdown.lineItems.find((i) => i.nodeId === selectedNode.id)
                                ?.monthlyUsd ?? 0
                            ).toLocaleString()}
                            /mo)
                          </span>
                        </div>
                        <input
                          id="insp-replicas"
                          type="range"
                          min={1}
                          max={16}
                          step={1}
                          value={selectedNode.replicas}
                          onChange={(e) =>
                            updateNode(selectedNode.id, { replicas: Number(e.target.value) })
                          }
                          className="w-full accent-blue-700 cursor-pointer"
                        />
                      </div>
                    )}

                    {(selectedNode.type === 'cache' || selectedNode.type === 'cdn') && (
                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <label htmlFor="insp-hit" className="font-medium text-slate-700">
                            Cache Hit Rate
                          </label>
                          <span className="font-mono font-semibold text-blue-700 tabular-nums">
                            {chaos.cacheMissStorm ? '5% (Storm)' : `${selectedNode.hitRate}%`}
                          </span>
                        </div>
                        <input
                          id="insp-hit"
                          type="range"
                          min={10}
                          max={98}
                          step={2}
                          value={selectedNode.hitRate}
                          onChange={(e) =>
                            updateNode(selectedNode.id, { hitRate: Number(e.target.value) })
                          }
                          className="w-full accent-blue-700 cursor-pointer"
                        />
                      </div>
                    )}

                    {selectedNode.type === 'ratelimiter' && (
                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <label htmlFor="insp-rl" className="font-medium text-slate-700">
                            Quota Ceiling / Unit
                          </label>
                          <span className="font-mono font-semibold text-blue-700 tabular-nums">
                            {selectedNode.rateLimitRps.toLocaleString()} req/s
                          </span>
                        </div>
                        <input
                          id="insp-rl"
                          type="range"
                          min={5000}
                          max={150000}
                          step={5000}
                          value={selectedNode.rateLimitRps}
                          onChange={(e) =>
                            updateNode(selectedNode.id, { rateLimitRps: Number(e.target.value) })
                          }
                          className="w-full accent-blue-700 cursor-pointer"
                        />
                      </div>
                    )}

                    {/* Outgoing Connections Manager inside Inspector */}
                    <div className="pt-4 border-t border-slate-200 space-y-2.5">
                      <div className="text-xs font-semibold text-slate-800">
                        Outgoing Connections
                      </div>
                      {(() => {
                        const outgoing = edges.filter((e) => e.from === selectedNode.id);
                        const availableTargets = nodes.filter(
                          (n) =>
                            n.id !== selectedNode.id &&
                            !outgoing.some((e) => e.to === n.id)
                        );
                        return (
                          <div className="space-y-2">
                            {outgoing.length === 0 ? (
                              <div className="text-[11px] text-slate-500">
                                No outgoing wires yet. Pick a target below or click the blue + port.
                              </div>
                            ) : (
                              <div className="space-y-1">
                                {outgoing.map((edge) => {
                                  const target = nodes.find((n) => n.id === edge.to);
                                  if (!target) return null;
                                  return (
                                    <div
                                      key={edge.id}
                                      className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                                    >
                                      <span className="truncate font-medium text-slate-800">
                                        → {target.label}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() => removeEdge(edge.id)}
                                        className="text-slate-400 hover:text-red-600 font-bold px-1 cursor-pointer"
                                        title="Disconnect"
                                      >
                                        ×
                                      </button>
                                    </div>
                                  );
                                })}
                              </div>
                            )}

                            {availableTargets.length > 0 && (
                              <select
                                aria-label="Connect to component"
                                value=""
                                onChange={(e) => {
                                  if (e.target.value) {
                                    connectNodes(selectedNode.id, e.target.value);
                                  }
                                }}
                                className="w-full px-2.5 py-1.5 text-xs font-medium text-blue-700 bg-blue-50/60 border border-blue-200 rounded-lg focus:outline-none focus:border-blue-600 cursor-pointer"
                              >
                                <option value="">+ Connect to component...</option>
                                {availableTargets.map((t) => (
                                  <option key={t.id} value={t.id}>
                                    {t.label}
                                  </option>
                                ))}
                              </select>
                            )}
                          </div>
                        );
                      })()}
                    </div>

                    <div className="pt-4 border-t border-slate-200 space-y-2">
                      {selectedNode.type !== 'users' && (
                        <button
                          type="button"
                          onClick={() =>
                            updateNode(selectedNode.id, { crashed: !selectedNode.crashed })
                          }
                          className={`w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                            selectedNode.crashed
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                              : 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100'
                          }`}
                        >
                          <Skull className="w-3.5 h-3.5" />
                          {selectedNode.crashed ? 'Revive Crashed Node' : 'Kill Node (Chaos Test)'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => deleteNode(selectedNode.id)}
                        className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-600 bg-white border border-slate-200 hover:text-red-700 hover:border-red-300 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete Component
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
