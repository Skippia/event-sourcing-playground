
import { Ship } from './ship';
import { DomainEvent } from './types';
import { Port, Cargo } from './value-objects';

export class ArrivalEvent extends DomainEvent {
  constructor(
    occurred: Date,
    public readonly ship: Ship,
    public readonly port: Port
  ) { super(occurred); }

  apply(): void {
    this.ship.arriveAt(this.port);
  }
  reverse(): void {
    this.ship.depart();
  }
}

export class LoadEvent extends DomainEvent {
  private priorPort!: Port | null;

  constructor(
    occurred: Date,
    public readonly cargo: Cargo,
    public readonly ship: Ship
  ) { super(occurred); }

  apply(): void {
    this.priorPort = this.cargo.currentPort;
    this.ship.load(this.cargo);
  }
  reverse(): void {
    this.ship.unload(this.cargo);
    this.cargo.currentPort = this.priorPort;
  }
}
