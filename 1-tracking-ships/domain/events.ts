import { Ship } from './ship';
import { Port, Cargo } from './value-objects';

export interface DomainEvent {
  readonly occurred: Date;
  apply(): Promise<void>;
}

export class ArrivalEvent implements DomainEvent {
  readonly type = 'Arrival';
  constructor(
    public readonly occurred: Date,
    public readonly ship: Ship,
    public readonly port: Port
  ) { }
  async apply(): Promise<void> {
    this.ship.currentPort = this.port;
  }
}

export class DepartureEvent implements DomainEvent {
  readonly type = 'Departure';
  constructor(
    public readonly occurred: Date,
    public readonly ship: Ship
  ) { }
  async apply(): Promise<void> {
    this.ship.currentPort = null;
  }
}

export class LoadEvent implements DomainEvent {
  readonly type = 'Load';
  constructor(
    public readonly occurred: Date,
    public readonly ship: Ship,
    public readonly cargo: Cargo
  ) { }
  async apply(): Promise<void> {
    this.ship.loadedCargo.push(this.cargo);
  }
}

export class UnloadEvent implements DomainEvent {
  readonly type = 'Unload';
  constructor(
    public readonly occurred: Date,
    public readonly ship: Ship,
    public readonly cargo: Cargo
  ) { }
  async apply(): Promise<void> {
    this.ship.loadedCargo = this.ship.loadedCargo.filter(c => c !== this.cargo);
  }
}
