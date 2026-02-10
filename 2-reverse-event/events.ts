import { DomainEvent } from './types';
import { Ship } from './ship';

/** Records both the amount loaded and holds the prior count for reversal. */
export class LoadEvent implements DomainEvent {
  private previousCount!: number;

  constructor(
    public readonly occurred: Date,
    public readonly ship: Ship,
    public readonly count: number
  ) { }

  async apply(): Promise<void> {
    // 1. Save prior state for later reversal
    this.previousCount = this.ship.cargoCount;
    // 2. Mutate state
    this.ship.cargoCount += this.count;
  }

  /** Reverse: restore to the captured prior state. */
  async reverse(): Promise<void> {
    this.ship.cargoCount = this.previousCount;
  }
}
