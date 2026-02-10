export abstract class DomainEvent {
  public processingError: Error | null = null;
  private rejected = false;

  constructor(public readonly occurred: Date) {}

  abstract apply(): void;
  abstract reverse(): void;

  reject(): void { this.rejected = true; }
  
  get shouldIgnoreOnReplay(): boolean {
    return this.rejected || this.processingError !== null;
  }

  after(other: DomainEvent): boolean {
    return this.occurred > other.occurred;
  }

  isConsequenceOf(base: DomainEvent): boolean {
    return !this.shouldIgnoreOnReplay && this.after(base);
  }
}
