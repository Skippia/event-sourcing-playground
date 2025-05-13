import { DomainEvent, Money } from '../domain/types.js';

/** A generic query-record capturing the external request, its result, and the triggering event. */
export class QueryEvent {
  
  constructor(
    public readonly type: string,
    public readonly domainEvent: DomainEvent,
    public readonly payload: any,
    public readonly result: Money

  ) {}
}

/** In-memory log of QueryEvents; must be persisted alongside the main event log. */
export class QueryLog {
  private store: QueryEvent[] = [];

  cacheRequest(req: QueryEvent): void {
    this.store.push(req);
  }

  findRequests(
    type: string,
    ev: DomainEvent
  ): QueryEvent[] {
    return this.store.filter(
      q => q.type === type && q.domainEvent === ev
    );
  }
}
