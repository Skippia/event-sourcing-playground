import { EventProcessor } from './event-processor.js';
import { Cargo } from '../domain/aggregates/cargo.js';
import { Money } from '../domain/types.js';
import { PricingGateway } from './pricing-gateway.js';
import { QueryLog, QueryEvent } from './query-log.js';

export class LoggedPricingGateway implements PricingGateway {
  constructor(
    private readonly real: PricingGateway,
    private readonly queryLog: QueryLog,
    private readonly processor: EventProcessor
  ) { }

  async getPrice(cargo: Cargo): Promise<Money> {
    // 1. Attempt to find cached value based on context (key, current event, and current cargo aggregateId)
    const past = this.queryLog
      .findCachedVal({
        key: 'GetPriceReqForCargo',
        event: this.processor.currentEvent,
        id: cargo.id
      })

    // Live mode - must cache result
    if (!past) {
      // 2. Otherwise, perform new request
      const result = await this.real.getPrice(cargo);

      // 3. Cache result in query log
      const req = new QueryEvent('GetPriceReqForCargo', this.processor.currentEvent, cargo.id, result);
      this.queryLog.cacheRequest(req);

      return result;
    }

    return past.result;
  }
}
