import { useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { CHECKLIST_ITEMS, type ChecklistItem } from '../data/curriculum';

interface ReadinessChecklistProps {
  completedIds: string[];
  onToggleItem: (id: string) => void;
  onResetAll: () => void;
}

const DOMAINS: Array<'All' | ChecklistItem['domain']> = [
  'All',
  'HLD Fundamentals',
  'HLD Practice',
  'LLD Fundamentals',
  'LLD Practice',
];

export function ReadinessChecklist({
  completedIds,
  onToggleItem,
  onResetAll,
}: ReadinessChecklistProps) {
  const [filter, setFilter] = useState<'All' | ChecklistItem['domain']>('All');

  const visibleItems =
    filter === 'All'
      ? CHECKLIST_ITEMS
      : CHECKLIST_ITEMS.filter((item) => item.domain === filter);

  const percent = Math.round((completedIds.length / CHECKLIST_ITEMS.length) * 100);

  return (
    <section id="checklist" className="scroll-mt-20 py-20 border-t border-slate-200 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-blue-700 mb-2">
              Track 06 · Zero-to-Hero Study Roadmap
            </p>
            <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-slate-900 text-balance">
              Complete HLD &amp; LLD Mastery Checklist
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              Check off every milestone across HLD foundations, top distributed architecture rounds,
              SOLID &amp; design patterns, and LLD machine coding. Progress saves automatically.
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="text-right font-mono tabular-nums">
              <div className="text-sm font-semibold text-slate-900">
                {completedIds.length} / {CHECKLIST_ITEMS.length} mastered
              </div>
              <div className="text-xs text-slate-500">{percent}% complete</div>
            </div>
            {completedIds.length > 0 && (
              <button
                type="button"
                onClick={onResetAll}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-600 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Clean Progress Bar */}
        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mb-8">
          <div
            className="h-full bg-blue-700 transition-transform duration-300 origin-left"
            style={{ transform: `scaleX(${percent / 100})` }}
          />
        </div>

        {/* Domain Filter Controls */}
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 rounded-xl border border-slate-200 mb-6 w-fit">
          {DOMAINS.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setFilter(d)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                filter === d
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        {/* Checklist Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleItems.map((item) => {
            const checked = completedIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onToggleItem(item.id)}
                aria-pressed={checked}
                className={`text-left p-5 rounded-xl border transition-colors flex items-start gap-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                  checked
                    ? 'bg-slate-50 border-blue-200'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                    checked
                      ? 'bg-blue-700 border-blue-700 text-white'
                      : 'bg-white border-slate-300 text-transparent'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                </span>
                <div className="min-w-0">
                  <div className="text-xs text-slate-500 mb-1">{item.domain}</div>
                  <div
                    className={`text-sm font-semibold ${
                      checked ? 'text-slate-500 line-through' : 'text-slate-900'
                    }`}
                  >
                    {item.title}
                  </div>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{item.detail}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
