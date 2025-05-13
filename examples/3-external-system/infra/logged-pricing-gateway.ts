import { EventProcessor } from './processor.js';
import { Cargo } from '../domain/aggregates/cargo.js';
import { Money } from '../domain/types.js';
import { PricingGateway } from './pricing-gateway.js';
import { QueryLog, QueryEvent } from './query-log.js';

export class LoggedPricingGateway implements PricingGateway {
  constructor(
    private readonly real: PricingGateway,
    private readonly log: QueryLog,
    private readonly processor: EventProcessor
  ) { }

  async getPrice(cargo: Cargo): Promise<Money> {
    console.log('this.log',this.log)
    // 1. Attempt to find all cachedEvents by current event
    const queryEvents = this.log
      .findRequests('GetPriceRequest', this.processor.currentEvent!)

    // Filter these events by carrent aggregateId (`cargo.id`)
    const past = queryEvents
      .find(req => req.payload === cargo.id);

    console.log('past', past)
    
    // Live mode - must cache result
    if (!past) {
      // 2. Otherwise, perform new request
      const result = await this.real.getPrice(cargo);
      
      // 3. Cache result in query log
      const req = new QueryEvent('GetPriceRequest', this.processor.currentEvent!, cargo.id, result);
      this.log.cacheRequest(req);
      
      return result;
    } 
    
    return past.result;
  }
}
