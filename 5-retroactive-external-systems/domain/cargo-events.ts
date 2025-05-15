import { Registry } from "../infra/registry";
import { Cargo } from "./cargo";
import { Ship } from "./ship";
import { DomainEvent } from "./types";
import {  Port } from "./value-objects";

/**
 * Send notification to gateway if cargo has been in Canada and arrived in US
 */
export class ArrivalEvent extends DomainEvent {
  public notificationSent = false;
  public priorInCanada = new Map<Cargo, boolean>();
  public priorInChina = new Map<Cargo, boolean>();
  public priorInUS = new Map<Cargo, boolean>();

  constructor(
    occurred: Date,
    public readonly ship: Ship,
    public readonly port: Port
  ) { super(occurred); }

  apply(): void {
    this.ship.arriveAt(this.port);

    for (const c of this.ship.getCargoes()) {
      this.priorInCanada.set(c, c.hasBeenInCanada);
      this.priorInChina.set(c, c.hasBeenInChina);
      this.priorInUS.set(c, c.hasBeenInUS);

      if (this.port.name === 'Canada') c.hasBeenInCanada = true;
      else if (this.port.name === 'China') c.hasBeenInChina = true;
      else if (this.port.name === 'US') c.hasBeenInUS = true;


      // Only if arrival in Canada and was in Canada
      if (c.hasBeenInCanada && this.port.name === 'US') {
        Registry.customsGateway!.notify(this.occurred, this.ship, this.port, 'Hello from Canada to US!');
        this.notificationSent = true;
      } else {
        Registry.customsGateway!.notify(this.occurred, this.ship, this.port, null);
        this.notificationSent = true;
      }
    }
  }

  reverse(): void {
    const prevPort = this.ship.currentPort
    this.ship.depart();

    for (const c of this.ship.getCargoes()) {
      const hasBeenInCanada = c.hasBeenInCanada

      c.hasBeenInCanada = this.priorInCanada.get(c)!;
      c.hasBeenInChina = this.priorInChina.get(c)!;
      c.hasBeenInUS = this.priorInUS.get(c)!;

      if (this.notificationSent) {
        if (hasBeenInCanada && prevPort?.name === 'US') {
          Registry.customsGateway!.cancel(this.occurred, this.ship, this.port, 'Hello from Canada to US!');
          return
        }
        Registry.customsGateway!.cancel(this.occurred, this.ship, this.port, null);

      }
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
