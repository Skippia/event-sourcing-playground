import { Cargo } from "./cargo";
import {  Port } from "./value-objects";

export class Ship {
  public cargoes: Cargo[] = [];

  constructor(
    public readonly name: string,
    public currentPort: Port | null = null
  ) { }

  arriveAt(port: Port) {
    this.currentPort = port;
  }

  depart() {
    this.currentPort = null;
  }

  load(cargo: Cargo) {
    if (!this.currentPort) {
      throw new Error(`Ship is at sea and cannot load cargo.`);
    }

    if (cargo.currentPort?.name !== this.currentPort.name) {
      throw new Error(
        `Cannot load cargo not at the same port as the ship (${this.currentPort.name}).`
      );
    }

    this.cargoes.push(cargo);
    cargo.currentPort = null;
  }

  unload(cargo: Cargo) {
    if (!this.currentPort) {
      throw new Error(`Ship is at sea and cannot unload.`);
    }

    const index = this.cargoes.findIndex(c => c.id === cargo.id);

    if (index === -1) {
      throw new Error(`Cargo ${cargo.id} is not on this ship.`);
    }

    this.cargoes.splice(index, 1);
    cargo.arriveAt(this.currentPort);
  }

  unloadAll() {
    if (!this.currentPort) {
      throw new Error(`Ship is at sea and cannot unload.`);
    }

    for (const cargo of this.cargoes) {
      cargo.arriveAt(this.currentPort);
    }

    this.cargoes = [];
  }

  getCargoes(): Cargo[] {
    return [...this.cargoes];
  }
}
