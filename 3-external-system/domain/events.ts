import { DomainEvent, Money } from './types.js';
import { Ship } from './aggregates/ship.js';
import { Cargo } from './aggregates/cargo.js';

export class ArrivalEvent implements DomainEvent {
  constructor(
    public readonly occurred: Date,
    public readonly ship: Ship,
    public readonly cargo: Cargo
  ) { }

  async apply(): Promise<void> {
    // 1. Business state change
    this.ship.loadCargo(this.cargo);

    // 2. External query for valuation
    const totalPrice = (await Promise
      .all(this.ship.loadedCargo.map(cargo => cargo.handleArrival())))
      .reduce((acc, cargo) => acc + cargo.amount, 0)

    // 3. Business state change
    this.ship.setSumCargoPrice(new Money(totalPrice))

  }
}
