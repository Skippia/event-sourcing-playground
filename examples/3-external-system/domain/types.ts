/** Represents money—could be extended with currency, precision, etc. */
export class Money {
  constructor(public readonly amount: number) {}
}

/** Base interface for all domain events. */
export interface DomainEvent {
  readonly occurred: Date;
  apply(): Promise<void>;
}
