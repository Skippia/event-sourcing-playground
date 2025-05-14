import { Cargo } from '../domain/aggregates/cargo.js';
import { Money } from '../domain/types.js';

export interface PricingGateway {
  getPrice(cargo: Cargo): Promise<Money>;
}

// Simulates the real external service call
export class RealPricingGateway implements PricingGateway {
  getPrice(cargo: Cargo): Promise<Money> {
    // Stubbed: in reality this would call a remote service
    console.log('[External pricing service]: Do a real job...')
    return Promise.resolve(new Money(cargo.weight * 100 + 500));
  }
}
