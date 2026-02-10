import { Money, DomainEvent } from "../domain/types.js";

export class QueryEvent {
  public result!: Money;

  constructor(
    public readonly type: string,
    public readonly domainEvent: DomainEvent,
    public readonly cargoId: string
  ) {}
}
