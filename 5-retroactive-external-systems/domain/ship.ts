import { Cargo } from "./cargo";
import { Port } from "./value-objects";

export class Ship {
  private cargoes: Cargo[] = [];

  constructor(
    public readonly name: string,
    public currentPort: Port | null = null
  ) { }

  arriveAt(port: Port) { this.currentPort = port; }
  depart() { this.currentPort = null; }

  load(c: Cargo) {
    if (!this.currentPort) throw new Error("At sea: cannot load");
    if (c.currentPort?.name !== this.currentPort.name)
      throw new Error("Cargo not at same port");
    this.cargoes.push(c);
    c.currentPort = null;
  }

  unload(c: Cargo) {
    if (!this.currentPort) throw new Error("At sea: cannot unload");
    const i = this.cargoes.findIndex(x => x.id === c.id);
    if (i < 0) throw new Error("Cargo not on board");
    this.cargoes.splice(i, 1);
    c.currentPort = this.currentPort;
  }

  getCargoes(): Cargo[] {
    return [...this.cargoes];
  }
}
