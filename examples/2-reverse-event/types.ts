export interface DomainEvent {
  readonly occurred: Date;
  apply(): Promise<void>;
  reverse(): Promise<void>;
}
