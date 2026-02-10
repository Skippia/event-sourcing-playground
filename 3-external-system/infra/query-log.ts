import { DomainEvent, Money } from '../domain/types.js';

/** A generic query-record capturing the external request, its result, and the triggering event. */
export class QueryEvent {

  constructor(
    public readonly type: string,
    public readonly domainEvent: DomainEvent | null,
    public readonly payload: any,
    public readonly result: Money

  ) { }
}

/** In-memory log of QueryEvents; must be persisted alongside the main event log. */
export class QueryLog {
  private store: QueryEvent[] = [];

  cacheRequest(req: QueryEvent): void {
    this.store.push(req);
  }

  findCachedVal(
    searchOptions: {
      key: string,
      event: DomainEvent | null,
      id: string
    }
  ): QueryEvent | undefined {
    return this.store
      .filter(
        q => q.type === searchOptions.key &&
          searchOptions.event?.constructor &&
          q.domainEvent instanceof searchOptions.event.constructor
      )
      .find(req => req.payload === searchOptions.id);
  }
}
