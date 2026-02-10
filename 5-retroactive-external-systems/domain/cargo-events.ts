import { DomainEvent } from "./types";
import { Ship }        from "./ship";
import { Port }        from "./value-objects";
import { Cargo }       from "./cargo";

export class ArrivalEvent extends DomainEvent {
  public priorFlags = new Map<Cargo, ReturnType<Cargo["snapshotFlags"]>>();

  constructor(
    occurred: Date,
    public readonly ship: Ship,
    public readonly port: Port
  ) {
    super(occurred);
  }

  apply(): void {
    this.ship.arriveAt(this.port);

    for (const currentCargo of this.ship.getCargoes()) {
      this.priorFlags.set(currentCargo, currentCargo.snapshotFlags());
      currentCargo.arriveAt(this.port);
    }
  }

  reverse(): void {
    this.ship.depart();

    for (const c of this.ship.getCargoes()) {
      const flags = this.priorFlags.get(c)!;
      c.restoreFlags(flags);
    }
  }
}

export class LoadEvent extends DomainEvent {
  private priorPort!: Port | null;

  constructor(
    occurred: Date,
    public readonly cargo: Cargo,
    public readonly ship: Ship
  ) {
    super(occurred);
  }

  apply(): void {
    this.priorPort = this.cargo.currentPort;
    this.ship.load(this.cargo);
  }

  reverse(): void {
    this.ship.unload(this.cargo);
    this.cargo.currentPort = this.priorPort;
  }
}
