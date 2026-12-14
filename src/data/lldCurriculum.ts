export interface OopConcept {
  name: string;
  analogy: string;
  definition: string;
  interviewTip: string;
  codeSnippet: string;
}

export interface SolidPrinciple {
  letter: 'S' | 'O' | 'L' | 'I' | 'D';
  name: string;
  oneLiner: string;
  whyItMatters: string;
  badCode: string;
  goodCode: string;
}

export interface DesignPattern {
  id: string;
  name: string;
  category: 'Creational' | 'Structural' | 'Behavioral';
  intent: string;
  lldUseCases: string;
  codeSnippet: string;
}

export interface LldRelationConcept {
  title: string;
  symbol: string;
  meaning: string;
  example: string;
}

export interface LldQuestion {
  id: string;
  number: string;
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  patternsUsed: string[];
  companies: string;
  summary: string;
  requirements: string[];
  coreEntities: { className: string; responsibilities: string; relationships: string }[];
  concurrencyAndEdgeCases: string[];
  codeTitle: string;
  codeSnippet: string;
}

export const OOP_CONCEPTS: OopConcept[] = [
  {
    name: 'Encapsulation',
    analogy: 'A car dashboard exposes a gas pedal and steering wheel while hiding fuel injection internals.',
    definition:
      'Bundle data (private fields) and behavior (public methods) inside a class so callers cannot put an object into an invalid state.',
    interviewTip:
      'Never expose raw public mutable lists or balance fields (account.balance = -500). Expose domain methods like account.withdraw(amount) that enforce invariants.',
    codeSnippet: `class BankAccount {
  private balanceCents: number = 0;

  deposit(amountCents: number): void {
    if (amountCents <= 0) throw new Error("Amount must be positive");
    this.balanceCents += amountCents;
  }

  getBalance(): number {
    return this.balanceCents;
  }
}`,
  },
  {
    name: 'Abstraction',
    analogy: 'You press "Print" without caring whether the printer is HP LaserJet or Epson Inkjet.',
    definition:
      'Define clean interfaces describing WHAT an object can do while hiding HOW specific implementations execute it.',
    interviewTip:
      'Always program to interfaces (PaymentProcessor, PricingStrategy, NotificationSender) so adding a new provider never breaks core business logic.',
    codeSnippet: `interface PaymentProcessor {
  charge(amountCents: number, token: string): PaymentReceipt;
}

// High-level CheckoutService depends only on the interface, not Stripe SDK
class CheckoutService {
  constructor(private readonly processor: PaymentProcessor) {}
}`,
  },
  {
    name: 'Composition Over Inheritance',
    analogy: 'Build a custom PC by snapping in swappable GPU/RAM modules rather than welding parts together.',
    definition:
      'Prefer "has-a" composition of small pluggable behaviors over deep, rigid "is-a" inheritance hierarchies.',
    interviewTip:
      'In Parking Lot or Chess LLD rounds, avoid 4-level class hierarchies. Compose objects with Strategy interfaces (e.g., Elevator has a SchedulingStrategy).',
    codeSnippet: `// Prefer composing pluggable pricing behavior over subclassing ParkingLot
class ParkingLot {
  constructor(
    private readonly pricingStrategy: PricingStrategy,
    private readonly spotStrategy: SpotAssignmentStrategy
  ) {}
}`,
  },
  {
    name: 'Polymorphism',
    analogy: 'A universal "Play" button triggers audio on a podcast, video on a movie, or slides on a deck.',
    definition:
      'Allow callers to treat different concrete implementations uniformly through a shared interface or base type.',
    interviewTip:
      'Eliminate giant if/else or switch blocks checking object types (if (type === "UPI") ... else if (type === "CARD")) by delegating to polymorphic classes.',
    codeSnippet: `interface SplitStrategy {
  computeShares(total: number, participants: string[], meta?: number[]): Map<string, number>;
}

// Works identically for EqualSplit, ExactSplit, or PercentageSplit
function settle(strategy: SplitStrategy, total: number, users: string[]) {
  return strategy.computeShares(total, users);
}`,
  },
];

export const SOLID_PRINCIPLES: SolidPrinciple[] = [
  {
    letter: 'S',
    name: 'Single Responsibility Principle (SRP)',
    oneLiner: 'A class should have only one reason to change.',
    whyItMatters:
      'When invoice calculation, DB persistence, and PDF printing live inside one God class, a schema change risks breaking tax math.',
    badCode: `class Invoice {
  calculateTotal() { /* tax math */ }
  saveToPostgres() { /* SQL query */ }
  sendEmailReceipt() { /* SMTP call */ }
}`,
    goodCode: `class InvoiceCalculator { calculateTotal(items: Item[]) { ... } }
class InvoiceRepository { save(invoice: Invoice) { ... } }
class InvoiceMailer     { sendReceipt(invoice: Invoice) { ... } }`,
  },
  {
    letter: 'O',
    name: 'Open / Closed Principle (OCP)',
    oneLiner: 'Open for extension, closed for modification.',
    whyItMatters:
      'Interviewers LOVE asking: "Now add Weekend Surge Pricing." If you used interfaces + Strategy, you add one new class without editing tested checkout code.',
    badCode: `function calculateFee(type: string, hours: number) {
  if (type === 'CAR') return hours * 20;
  if (type === 'BIKE') return hours * 10;
  // Adding EV_CAR forces editing this core function!
}`,
    goodCode: `interface FeeRule { calculate(hours: number): number; }
class CarFeeRule implements FeeRule { calculate(h: number) { return h * 20; } }
class EvFeeRule  implements FeeRule { calculate(h: number) { return h * 15; } }`,
  },
  {
    letter: 'L',
    name: 'Liskov Substitution Principle (LSP)',
    oneLiner: 'Subtypes must be safely substitutable for their base types without breaking expectations.',
    whyItMatters:
      'If ReadOnlyFile inherits from File and throws UnsupportedOperationError on write(), callers holding a File reference crash unexpectedly.',
    badCode: `class Bird { fly() {} }
class Penguin extends Bird {
  fly() { throw new Error("Penguins cannot fly!"); } // Violates LSP
}`,
    goodCode: `interface Bird { eat(): void; }
interface FlyingBird extends Bird { fly(): void; }
class Sparrow implements FlyingBird { eat() {} fly() {} }
class Penguin implements Bird { eat() {} }`,
  },
  {
    letter: 'I',
    name: 'Interface Segregation Principle (ISP)',
    oneLiner: 'Keep interfaces small and focused; never force classes to implement unused methods.',
    whyItMatters:
      'A bloated Worker interface with code(), manage(), and design() forces every concrete class to stub out irrelevant methods.',
    badCode: `interface PaymentGateway {
  payByCard(): void;
  payByUpi(): void;
  issueCryptoRefund(): void; // Forced on card-only gateways!
}`,
    goodCode: `interface CardPayable   { payByCard(): void; }
interface UpiPayable    { payByUpi(): void; }
interface Refundable    { refund(txId: string): void; }`,
  },
  {
    letter: 'D',
    name: 'Dependency Inversion Principle (DIP)',
    oneLiner: 'High-level business logic should depend on abstractions, not concrete low-level details.',
    whyItMatters:
      'Makes your LLD classes immediately unit-testable with in-memory mocks and lets you swap MySQL for Redis without rewriting domain logic.',
    badCode: `class BookingService {
  // Tightly coupled to concrete Postgres class
  private db = new PostgresBookingStore();
}`,
    goodCode: `interface BookingStore { save(b: Booking): void; }
class BookingService {
  constructor(private readonly store: BookingStore) {}
}`,
  },
];

export const DESIGN_PATTERNS: DesignPattern[] = [
  {
    id: 'strategy',
    name: 'Strategy Pattern',
    category: 'Behavioral',
    intent: 'Encapsulate interchangeable algorithms behind one interface and swap them at runtime.',
    lldUseCases: 'Parking Lot pricing, Splitwise split modes, Elevator scheduling, Payment methods.',
    codeSnippet: `interface PricingStrategy {
  calculate(durationMinutes: number): number;
}
class HourlyPricing implements PricingStrategy {
  calculate(mins: number) { return Math.ceil(mins / 60) * 5; }
}
class FlatDailyPricing implements PricingStrategy {
  calculate() { return 25; }
}`,
  },
  {
    id: 'factory',
    name: 'Factory Method',
    category: 'Creational',
    intent: 'Centralize complex object creation so callers never scatter "new ConcreteClass()" everywhere.',
    lldUseCases: 'Creating Vehicle/ParkingSpot types, Chess Pieces, Notification Channels (SMS/Email/Push).',
    codeSnippet: `class NotificationFactory {
  static create(channel: 'SMS' | 'EMAIL'): Notifier {
    if (channel === 'SMS') return new SmsNotifier();
    return new EmailNotifier();
  }
}`,
  },
  {
    id: 'state',
    name: 'State Pattern',
    category: 'Behavioral',
    intent: 'Allow an object to alter its behavior cleanly when its internal state changes—eliminating messy boolean flags.',
    lldUseCases: 'Vending Machine (Idle -> HasMoney -> Dispensing), Order Lifecycle, Elevator states.',
    codeSnippet: `interface VendingState {
  insertCoin(machine: VendingMachine, amount: number): void;
  dispense(machine: VendingMachine): void;
}
class IdleState implements VendingState {
  insertCoin(m: VendingMachine, amt: number) {
    m.addBalance(amt);
    m.setState(new HasMoneyState());
  }
  dispense() { throw new Error("Insert coin first"); }
}`,
  },
  {
    id: 'observer',
    name: 'Observer Pattern',
    category: 'Behavioral',
    intent: 'Define a 1-to-many subscription so when one object changes state, all listeners are notified automatically.',
    lldUseCases: 'Stock price alerts, Logger multiple sinks (Console + File + Cloud), Auction bid notifications.',
    codeSnippet: `interface StockObserver { onPriceChange(symbol: string, price: number): void; }
class StockTicker {
  private observers: StockObserver[] = [];
  subscribe(o: StockObserver) { this.observers.push(o); }
  setPrice(sym: string, p: number) {
    this.observers.forEach((o) => o.onPriceChange(sym, p));
  }
}`,
  },
  {
    id: 'singleton',
    name: 'Singleton (Thread-Safe)',
    category: 'Creational',
    intent: 'Ensure a class has exactly one shared instance with controlled global access.',
    lldUseCases: 'Logger Manager, Configuration Registry, Parking Lot Controller, Connection Pool.',
    codeSnippet: `class Logger {
  private static instance: Logger;
  private constructor() {} // Prevent external "new"
  static getInstance(): Logger {
    if (!Logger.instance) Logger.instance = new Logger();
    return Logger.instance;
  }
}`,
  },
  {
    id: 'builder',
    name: 'Builder Pattern',
    category: 'Creational',
    intent: 'Construct complex immutable objects step-by-step instead of passing 9 confusing constructor arguments.',
    lldUseCases: 'HTTP Request Builder, Coffee/Pizza Order configurator, SQL Query Builder.',
    codeSnippet: `const query = new QueryBuilder()
  .select(['id', 'name'])
  .from('bookings')
  .where('status = "CONFIRMED"')
  .limit(20)
  .build();`,
  },
  {
    id: 'decorator',
    name: 'Decorator Pattern',
    category: 'Structural',
    intent: 'Dynamically layer additional behaviors onto an object without creating an explosion of subclasses.',
    lldUseCases: 'Coffee Shop add-ons (Milk + Espresso), Middleware pipelines (Logging + Auth + Retry).',
    codeSnippet: `interface Coffee { cost(): number; }
class Espresso implements Coffee { cost() { return 3; } }
class OatMilkDecorator implements Coffee {
  constructor(private readonly base: Coffee) {}
  cost() { return this.base.cost() + 1; }
}`,
  },
  {
    id: 'chain',
    name: 'Chain of Responsibility',
    category: 'Behavioral',
    intent: 'Pass a request along a chain of handlers where each decides to process it or forward it to the next.',
    lldUseCases: 'Logging levels (INFO -> WARN -> ERROR), ATM Cash Dispenser ($100 -> $50 -> $20), Auth filters.',
    codeSnippet: `abstract class LogHandler {
  protected next?: LogHandler;
  setNext(h: LogHandler) { this.next = h; return h; }
  abstract handle(level: number, msg: string): void;
}`,
  },
];

export const LLD_RELATIONSHIPS: LldRelationConcept[] = [
  {
    title: 'Association ("uses-a")',
    symbol: 'A ──▶ B',
    meaning: 'Two independent classes interact; neither owns the other\'s lifecycle.',
    example: 'Driver uses a Car; Doctor treats a Patient.',
  },
  {
    title: 'Aggregation ("has-a", weak)',
    symbol: 'A ◇── B',
    meaning: 'Parent holds references to children, but children still exist if the parent is destroyed.',
    example: 'Team has Players; Department has Employees.',
  },
  {
    title: 'Composition ("owns-a", strong)',
    symbol: 'A ◆── B',
    meaning: 'Strict ownership—if the parent is deleted, all child parts cease to exist.',
    example: 'ParkingLot owns ParkingFloors; Order owns OrderLineItems.',
  },
  {
    title: 'Concurrency & Thread Safety',
    symbol: 'Lock / CAS',
    meaning: 'Guard shared mutable state (seats, parking spots, balances) using per-entity locks or optimistic versioning.',
    example: 'Lock individual Seat(id) in BookMyShow instead of locking the entire Theater.',
  },
];

export const LLD_QUESTIONS: LldQuestion[] = [
  {
    id: 'parking-lot',
    number: '01',
    title: 'Design a Multi-Floor Parking Lot System',
    difficulty: 'Beginner',
    patternsUsed: ['Strategy', 'Factory', 'Singleton'],
    companies: 'Amazon · Microsoft · Flipkart · Uber',
    summary:
      'The #1 most asked entry-to-senior LLD interview problem. Assigns optimal spots by vehicle size, issues tickets, and computes dynamic exit fees.',
    requirements: [
      'Multiple floors, each with Compact, Regular, Large, and EV parking spots.',
      'Multiple entry and exit gates operating concurrently without double-assigning a spot.',
      'Hourly / Flat-rate fee calculation at exit with Card / UPI / Cash payments.',
      'Display board showing real-time free spot counts per floor.',
    ],
    coreEntities: [
      { className: 'ParkingLot (Singleton)', responsibilities: 'Coordinates floors, entry/exit gates, and delegates spot search.', relationships: 'Composition ◆── ParkingFloor' },
      { className: 'ParkingSpot & Vehicle', responsibilities: 'Spot tracks occupancy & compatible VehicleType; Vehicle holds licensePlate & size.', relationships: 'Association ──▶ Vehicle' },
      { className: 'Ticket', responsibilities: 'Binds vehicle, assigned spot, entryTime, and ticketStatus (ACTIVE / PAID).', relationships: 'Association ──▶ ParkingSpot' },
      { className: 'PricingStrategy & SpotStrategy', responsibilities: 'Pluggable nearest-entrance assignment and hourly/weekend fee calculation.', relationships: 'Strategy Interface' },
    ],
    concurrencyAndEdgeCases: [
      'Two cars arriving at Entry Gate 1 & Gate 2 simultaneously: synchronize spot reservation on the specific ParkingSpot (or floor min-heap lock) so the same spot is never double-assigned.',
      'Parking lot full: return clean LotFullException before creating a Ticket.',
      'Lost ticket or payment failure: keep spot occupied until payment succeeds; release spot atomically on Paid.',
    ],
    codeTitle: 'Core Interfaces & Atomic Spot Assignment',
    codeSnippet: `enum VehicleType { MOTORCYCLE, CAR, TRUCK }
enum SpotType    { COMPACT, REGULAR, LARGE }

interface PricingStrategy {
  computeFee(entryTime: Date, exitTime: Date, type: VehicleType): number;
}

class ParkingSpot {
  private occupied = false;
  constructor(public readonly id: string, public readonly type: SpotType) {}

  // Synchronized / atomic reservation prevents double-booking across gates
  tryReserve(): boolean {
    if (this.occupied) return false;
    this.occupied = true;
    return true;
  }

  release(): void { this.occupied = false; }
}

class EntranceGate {
  constructor(
    private readonly spotFinder: SpotAssignmentStrategy,
    private readonly ticketRepo: TicketRepository
  ) {}

  issueTicket(vehicle: Vehicle): Ticket {
    const spot = this.spotFinder.findAndReserve(vehicle.type);
    if (!spot) throw new Error("Parking lot is full for " + vehicle.type);
    const ticket = new Ticket(crypto.randomUUID(), vehicle, spot, new Date());
    this.ticketRepo.save(ticket);
    return ticket;
  }
}`,
  },
  {
    id: 'vending-machine',
    number: '02',
    title: 'Design a Vending Machine',
    difficulty: 'Beginner',
    patternsUsed: ['State', 'Strategy', 'Chain of Responsibility'],
    companies: 'Amazon · Google · Adobe · Goldman Sachs',
    summary:
      'Classic showcase of the State Design Pattern—handles coin insertion, item selection, exact change return, and out-of-stock cancellation cleanly.',
    requirements: [
      'Support multiple item slots with prices and stock counts.',
      'Accept coins/notes, track inserted balance, and allow cancellation with full refund.',
      'Dispense selected item and return exact change using available coin denominations.',
      'Reject invalid transitions (e.g., pressing Dispense before paying).',
    ],
    coreEntities: [
      { className: 'VendingMachine (Context)', responsibilities: 'Holds current VendingState, Inventory, CashRegister, and active balance.', relationships: 'Composition ◆── Inventory' },
      { className: 'VendingState (Interface)', responsibilities: 'Defines insertMoney(), selectItem(), dispense(), cancel(). Implemented by IdleState, HasMoneyState, DispensingState.', relationships: 'State Pattern' },
      { className: 'Inventory & ItemSlot', responsibilities: 'Maps slotCode ("A1") -> Item + quantity; prevents dispensing when count === 0.', relationships: 'Aggregation ◇── Item' },
      { className: 'ChangeDispenser', responsibilities: 'Computes optimal coin breakdown (Chain of Responsibility or greedy coin inventory).', relationships: 'Association ──▶ CashRegister' },
    ],
    concurrencyAndEdgeCases: [
      'Insufficient change in machine: verify change can be formed BEFORE committing item dispense; otherwise refund and alert.',
      'Invalid state calls (inserting coins while dispensing): current State object cleanly throws IllegalStateError without sprawling if/else flags.',
      'Inventory out of stock: return clear error and keep user balance intact so they can pick another slot or cancel.',
    ],
    codeTitle: 'Clean State Pattern Transition Skeleton',
    codeSnippet: `interface VendingState {
  insertMoney(vm: VendingMachine, cents: number): void;
  selectSlot(vm: VendingMachine, slotCode: string): void;
  dispense(vm: VendingMachine): Item;
  cancel(vm: VendingMachine): number;
}

class IdleState implements VendingState {
  insertMoney(vm: VendingMachine, cents: number) {
    vm.addBalance(cents);
    vm.setState(vm.hasMoneyState);
  }
  selectSlot() { throw new Error("Please insert money first"); }
  dispense()   { throw new Error("No item selected"); }
  cancel()     { return 0; }
}

class HasMoneyState implements VendingState {
  insertMoney(vm: VendingMachine, cents: number) { vm.addBalance(cents); }
  selectSlot(vm: VendingMachine, code: string) {
    const slot = vm.inventory.getSlot(code);
    if (!slot || slot.qty === 0) throw new Error("Out of stock");
    if (vm.balance < slot.priceCents) throw new Error("Insufficient balance");
    vm.selectedSlot = code;
    vm.setState(vm.dispensingState);
  }
  dispense() { throw new Error("Select an item first"); }
  cancel(vm: VendingMachine) {
    const refund = vm.resetBalance();
    vm.setState(vm.idleState);
    return refund;
  }
}`,
  },
  {
    id: 'tic-tac-toe-chess',
    number: '03',
    title: 'Design Tic-Tac-Toe / Extensible Board Game (Chess)',
    difficulty: 'Beginner',
    patternsUsed: ['Command', 'Strategy', 'Factory'],
    companies: 'Amazon · Meta · Microsoft · Atlassian',
    summary:
      'Demonstrates clean domain modeling, O(1) win detection, undo/redo via Command pattern, and extensible N×N board or Piece move rules.',
    requirements: [
      'Support N×N board with K players (Tic-Tac-Toe) or polymorphic Piece rules (Chess).',
      'Validate legal moves, alternate turns, and detect Win / Draw / Checkmate.',
      'Support Undo/Redo move history cleanly.',
    ],
    coreEntities: [
      { className: 'Game & TurnManager', responsibilities: 'Orchestrates active players queue, game status (IN_PROGRESS, WON, DRAW), and MoveHistory stack.', relationships: 'Composition ◆── Board' },
      { className: 'Board & Cell', responsibilities: 'Stores N×N grid of Cells; exposes placePiece() and bounds checks.', relationships: 'Composition ◆── Cell' },
      { className: 'MoveCommand', responsibilities: 'Encapsulates (player, from, to, capturedPiece) so undo() reverses board state cleanly.', relationships: 'Command Pattern' },
      { className: 'WinChecker / MoveValidator', responsibilities: 'Tracks row/col/diagonal counters for O(1) win check in Tic-Tac-Toe, or per-piece MoveStrategy in Chess.', relationships: 'Strategy Pattern' },
    ],
    concurrencyAndEdgeCases: [
      'O(1) Win Detection in N×N Tic-Tac-Toe: maintain rowCount[player][r], colCount[player][c], diagCount, antiDiagCount instead of scanning O(N^2) after every move.',
      'Out-of-bounds or occupied cell move: reject without advancing the player turn.',
      'Undo after game ended: decide whether undo is locked once status !== IN_PROGRESS.',
    ],
    codeTitle: 'O(1) Win Detector & Move Command',
    codeSnippet: `interface MoveCommand {
  execute(board: Board): void;
  undo(board: Board): void;
}

class O1WinTracker {
  private rows: Map<string, number[]> = new Map();
  private cols: Map<string, number[]> = new Map();
  private diag: Map<string, number> = new Map();
  private antiDiag: Map<string, number> = new Map();

  constructor(private readonly size: number) {}

  recordMove(playerId: string, r: number, c: number): boolean {
    const rArr = this.rows.get(playerId) ?? Array(this.size).fill(0);
    const cArr = this.cols.get(playerId) ?? Array(this.size).fill(0);
    rArr[r]++; cArr[c]++;
    this.rows.set(playerId, rArr);
    this.cols.set(playerId, cArr);

    if (r === c) this.diag.set(playerId, (this.diag.get(playerId) ?? 0) + 1);
    if (r + c === this.size - 1)
      this.antiDiag.set(playerId, (this.antiDiag.get(playerId) ?? 0) + 1);

    return (
      rArr[r] === this.size ||
      cArr[c] === this.size ||
      this.diag.get(playerId) === this.size ||
      this.antiDiag.get(playerId) === this.size
    );
  }
}`,
  },
  {
    id: 'splitwise',
    number: '04',
    title: 'Design Splitwise (Expense Sharing App)',
    difficulty: 'Intermediate',
    patternsUsed: ['Strategy', 'Factory', 'Observer'],
    companies: 'Flipkart · Razorpay · Uber · PhonePe',
    summary:
      'Models group expenses, pluggable split validation (Equal, Exact, Percentage), net balance sheets, and minimum-transaction debt simplification.',
    requirements: [
      'Create groups, add expenses paid by one user and split via EQUAL, EXACT, or PERCENT.',
      'Validate split invariants (e.g., percentages must sum to 100%, exact sums must equal total).',
      'Show each user\'s net balance and simplify group debts to minimize transactions.',
    ],
    coreEntities: [
      { className: 'Expense & Split', responsibilities: 'Immutable record of paidBy, totalCents, splitType, and list of (userId, owedCents).', relationships: 'Composition ◆── Split' },
      { className: 'SplitStrategy (Equal/Exact/Percent)', responsibilities: 'Validates inputs and computes exact integer-cent splits (distributing rounding remainder cents fairly).', relationships: 'Strategy Pattern' },
      { className: 'BalanceSheetService', responsibilities: 'Maintains net balance map (userA -> userB -> amountCents) updated atomically per expense.', relationships: 'Association ──▶ User' },
      { className: 'DebtSimplifier', responsibilities: 'Uses two heaps (max creditor vs max debtor) to settle net balances in minimal transfers.', relationships: 'Service' },
    ],
    concurrencyAndEdgeCases: [
      'Penny rounding ($10.00 split 3 ways = 333, 333, 334 cents): work strictly in integer cents and assign remainder cents deterministically so total always balances to zero.',
      'Percentage sum != 100 or negative amounts: reject inside SplitStrategy.validate() before mutating balances.',
      'Updating/deleting an expense: apply an inverse adjustment entry to keep balance sheets consistent.',
    ],
    codeTitle: 'Strategy-Based Split Engine (Integer Cents)',
    codeSnippet: `interface SplitStrategy {
  calculateSplits(totalCents: number, userIds: string[], values?: number[]): Split[];
}

class EqualSplitStrategy implements SplitStrategy {
  calculateSplits(totalCents: number, userIds: string[]): Split[] {
    const base = Math.floor(totalCents / userIds.length);
    let remainder = totalCents - base * userIds.length;
    return userIds.map((userId) => {
      const share = base + (remainder-- > 0 ? 1 : 0); // Guarantees exact sum!
      return { userId, amountCents: share };
    });
  }
}

class PercentSplitStrategy implements SplitStrategy {
  calculateSplits(totalCents: number, userIds: string[], percents: number[] = []): Split[] {
    const sum = percents.reduce((a, b) => a + b, 0);
    if (sum !== 100 || percents.length !== userIds.length) {
      throw new Error("Percentages must sum to 100");
    }
    return userIds.map((userId, i) => ({
      userId,
      amountCents: Math.round((totalCents * percents[i]) / 100),
    }));
  }
}`,
  },
  {
    id: 'movie-booking',
    number: '05',
    title: 'Design BookMyShow (Movie Ticket Booking)',
    difficulty: 'Advanced',
    patternsUsed: ['Strategy', 'State', 'Locking / Concurrency'],
    companies: 'Amazon · Uber · Airbnb · Razorpay',
    summary:
      'Tests concurrency mastery: thousands of users clicking the exact same front-row seat simultaneously with temporary 10-minute checkout holds.',
    requirements: [
      'Browse movies by city, theater, screen, and showtime with seat layout (Silver/Gold/VIP).',
      'Select multiple seats, place a temporary 10-minute hold during payment, and confirm booking.',
      'Automatically release held seats if payment fails or the 10-minute timer expires.',
    ],
    coreEntities: [
      { className: 'Show & ShowSeat', responsibilities: 'Show links Movie + Screen + startTime; ShowSeat tracks per-show SeatStatus (AVAILABLE, LOCKED, BOOKED) and version.', relationships: 'Composition ◆── ShowSeat' },
      { className: 'SeatLockProvider', responsibilities: 'Manages temporary TTL seat locks (in-memory ConcurrentMap or Redis SET NX EX 600) bound to userId.', relationships: 'Service Interface' },
      { className: 'BookingService', responsibilities: 'Coordinates atomic seat locking, payment verification, and transitioning ShowSeats to BOOKED.', relationships: 'Orchestrator' },
    ],
    concurrencyAndEdgeCases: [
      'Deadlock prevention on multi-seat booking: if User A requests seats [5, 6] and User B requests [6, 5], ALWAYS sort seatIds ascending before acquiring locks!',
      'Partial failure: if Seat 5 locks successfully but Seat 6 is already taken, immediately roll back Seat 5\'s lock.',
      'Expired lock verification: before confirming payment, re-verify the user still owns valid non-expired locks on all seats.',
    ],
    codeTitle: 'Deadlock-Free Multi-Seat Lock Manager',
    codeSnippet: `interface SeatLock {
  showSeatId: string;
  lockedByUserId: string;
  expiresAtMs: number;
}

class InMemorySeatLockProvider {
  private locks = new Map<string, SeatLock>();

  lockSeats(showId: string, seatIds: string[], userId: string, ttlMs = 600_000): boolean {
    const now = Date.now();
    // Sort seatIds canonically to prevent circular deadlocks!
    const sorted = [...seatIds].sort();
    const keys = sorted.map((id) => \`\${showId}:\${id}\`);

    for (const key of keys) {
      const existing = this.locks.get(key);
      if (existing && existing.expiresAtMs > now && existing.lockedByUserId !== userId) {
        return false; // Conflict -> reject cleanly without partial locks
      }
    }
    for (const key of keys) {
      this.locks.set(key, { showSeatId: key, lockedByUserId: userId, expiresAtMs: now + ttlMs });
    }
    return true;
  }
}`,
  },
  {
    id: 'elevator-system',
    number: '06',
    title: 'Design an Elevator Control System',
    difficulty: 'Intermediate',
    patternsUsed: ['Strategy', 'State', 'Observer'],
    companies: 'Google · Microsoft · Amazon · Bloomberg',
    summary:
      'Coordinates N elevators across M floors using pluggable scheduling algorithms (SCAN/LOOK) to minimize passenger wait time.',
    requirements: [
      'External hall buttons (UP/DOWN on each floor) and internal cabin destination buttons.',
      'Dispatch optimal elevator car considering current direction, floor distance, and capacity.',
      'Support swapping scheduling strategies (Nearest Car, LOOK/SCAN, Peak-Hour Zone).',
    ],
    coreEntities: [
      { className: 'ElevatorController', responsibilities: 'Receives external hall calls and delegates car selection to ElevatorDispatchStrategy.', relationships: 'Aggregation ◇── ElevatorCar' },
      { className: 'ElevatorCar', responsibilities: 'Tracks currentFloor, Direction (UP/DOWN/IDLE), upStops (MinHeap), and downStops (MaxHeap).', relationships: 'Composition ◆── Door' },
      { className: 'DispatchStrategy', responsibilities: 'Scores candidate elevators (preferring cars already moving toward the floor in the same direction).', relationships: 'Strategy Pattern' },
    ],
    concurrencyAndEdgeCases: [
      'LOOK / SCAN algorithm prevents starvation: keep serving all requests in the current direction via a Min-Heap (going UP) before reversing to serve the Max-Heap (going DOWN).',
      'Weight overload sensor or maintenance mode: exclude full/maintenance cars from dispatch eligibility.',
      'Duplicate button presses: use a Set alongside Heaps so pressing Floor 5 ten times queues Floor 5 only once.',
    ],
    codeTitle: 'Elevator Car with Dual-Heap LOOK Scheduling',
    codeSnippet: `enum Direction { UP, DOWN, IDLE }

class ElevatorCar {
  currentFloor = 0;
  direction = Direction.IDLE;
  private upStops = new Set<number>();
  private downStops = new Set<number>();

  addDestination(floor: number): void {
    if (floor > this.currentFloor) this.upStops.add(floor);
    else if (floor < this.currentFloor) this.downStops.add(floor);
    if (this.direction === Direction.IDLE) {
      this.direction = floor >= this.currentFloor ? Direction.UP : Direction.DOWN;
    }
  }

  step(): void {
    if (this.direction === Direction.UP) {
      const next = Math.min(...this.upStops);
      if (Number.isFinite(next)) {
        this.currentFloor = next;
        this.upStops.delete(next);
      }
      if (this.upStops.size === 0) {
        this.direction = this.downStops.size > 0 ? Direction.DOWN : Direction.IDLE;
      }
    }
  }
}`,
  },
  {
    id: 'lru-lfu-cache',
    number: '07',
    title: 'Design an Extensible LRU / LFU Cache Library',
    difficulty: 'Intermediate',
    patternsUsed: ['Strategy', 'Proxy / Decorator'],
    companies: 'Meta · Google · Amazon · Netflix',
    summary:
      'Achieve O(1) get/put operations while separating storage from pluggable eviction policies (LRU, LFU, TTL) and thread-safety.',
    requirements: [
      'O(1) get(key) and O(1) put(key, value) with bounded capacity.',
      'Support swapping eviction policies (LRU vs LFU) without changing cache client code.',
      'Optional per-key TTL expiration and thread-safe concurrent access.',
    ],
    coreEntities: [
      { className: 'Cache<K, V>', responsibilities: 'Facade combining Storage<K, V> (HashMap) and EvictionPolicy<K>.', relationships: 'Composition ◆── EvictionPolicy' },
      { className: 'EvictionPolicy<K> (Interface)', responsibilities: 'Exposes keyAccessed(key) and evictKey()—implemented via Doubly Linked List (LRU) or Freq-Buckets (LFU).', relationships: 'Strategy Pattern' },
      { className: 'DoublyLinkedListNode<K>', responsibilities: 'Supports O(1) detach and move-to-head when a key is accessed.', relationships: 'Internal Data Structure' },
    ],
    concurrencyAndEdgeCases: [
      'Update existing key on put(): update value and refresh recency WITHOUT triggering capacity eviction.',
      'High-concurrency contention: instead of one global mutex, shard the cache into 16–32 striped buckets (keyHash % shards), each with its own lock.',
      'Capacity <= 0: fail fast in constructor validation.',
    ],
    codeTitle: 'Pluggable Eviction Policy Cache Architecture',
    codeSnippet: `interface EvictionPolicy<K> {
  keyAccessed(key: K): void;
  evictKey(): K | undefined;
}

class Cache<K, V> {
  private store = new Map<K, V>();
  constructor(
    private readonly capacity: number,
    private readonly policy: EvictionPolicy<K>
  ) {
    if (capacity <= 0) throw new Error("Capacity must be > 0");
  }

  get(key: K): V | undefined {
    if (!this.store.has(key)) return undefined;
    this.policy.keyAccessed(key);
    return this.store.get(key);
  }

  put(key: K, value: V): void {
    if (!this.store.has(key) && this.store.size >= this.capacity) {
      const victim = this.policy.evictKey();
      if (victim !== undefined) this.store.delete(victim);
    }
    this.store.set(key, value);
    this.policy.keyAccessed(key);
  }
}`,
  },
  {
    id: 'logging-framework',
    number: '08',
    title: 'Design a Logging Framework (Log4j / Pino)',
    difficulty: 'Intermediate',
    patternsUsed: ['Chain of Responsibility', 'Observer', 'Singleton'],
    companies: 'Microsoft · Atlassian · Datadog · Amazon',
    summary:
      'Combines Chain of Responsibility (log severity levels), Observer (pluggable output sinks), and async buffering for zero-latency application logging.',
    requirements: [
      'Support log levels: DEBUG < INFO < WARN < ERROR < FATAL with configurable threshold.',
      'Route logs simultaneously to multiple sinks (Console, Rotating File, Cloud/ELK).',
      'Support pluggable formatting (Plain Text vs Structured JSON) without blocking app threads.',
    ],
    coreEntities: [
      { className: 'Logger (Singleton)', responsibilities: 'Entry point holding minimum LogLevel and dispatching LogMessage into the handler chain.', relationships: 'Singleton' },
      { className: 'LogSink / Appender (Observer)', responsibilities: 'Interface write(formattedLog) implemented by ConsoleSink, FileSink, AsyncQueueSink.', relationships: 'Observer Pattern' },
      { className: 'LogFormatter (Strategy)', responsibilities: 'Formats timestamp, level, traceId, and JSON fields consistently.', relationships: 'Strategy Pattern' },
    ],
    concurrencyAndEdgeCases: [
      'Blocking I/O on disk/network sinks: wrap File/Cloud sinks in a bounded ring-buffer AsyncSink so slow disks never stall HTTP request threads.',
      'Log volume burst when buffer fills: drop DEBUG logs first while preserving ERROR/FATAL logs.',
      'Thread-safe file rotation: synchronize flush/rename operations inside FileSink.',
    ],
    codeTitle: 'Extensible Logger with Sinks & Formatter',
    codeSnippet: `enum LogLevel { DEBUG = 1, INFO = 2, WARN = 3, ERROR = 4 }

interface LogEntry { level: LogLevel; message: string; timestamp: string; }
interface LogFormatter { format(entry: LogEntry): string; }
interface LogSink { write(payload: string): void; }

class Logger {
  private sinks: LogSink[] = [];
  constructor(
    private minLevel: LogLevel,
    private formatter: LogFormatter
  ) {}

  addSink(sink: LogSink): void { this.sinks.push(sink); }

  log(level: LogLevel, message: string): void {
    if (level < this.minLevel) return;
    const formatted = this.formatter.format({
      level,
      message,
      timestamp: new Date().toISOString(),
    });
    for (const sink of this.sinks) sink.write(formatted);
  }
}`,
  },
];
