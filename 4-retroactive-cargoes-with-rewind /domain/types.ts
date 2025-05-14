export class Money {
  constructor(public readonly amount: number) {}
}

export abstract class DomainEvent {
  public processingError: Error | null = null;
  private rejected = false;

  constructor(public readonly occurred: Date) {}

  abstract apply(): void;
  abstract reverse(): void;

  /** Reject this event so it's ignored in future replays */
  reject(): void { this.rejected = true; }

  /** Should this event be ignored when replaying? */
  get shouldIgnoreOnReplay(): boolean {
    return this.rejected || this.processingError !== null;
  }

  /** Compare ordering by timestamp */
  after(other: DomainEvent): boolean {
    return this.occurred > other.occurred;
  }

  /** Is this event a candidate for rewind? */
  isConsequenceOf(base: DomainEvent): boolean {
    return !this.shouldIgnoreOnReplay && this.after(base);
  }
}
