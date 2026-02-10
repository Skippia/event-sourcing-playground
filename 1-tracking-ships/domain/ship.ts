import { Port, Cargo } from "./value-objects";

export class Ship {
  public currentPort: Port | null = null;
  public loadedCargo: Cargo[] = [];

  constructor(public readonly name: string) {}

  load(c: Cargo): void {
    this.loadedCargo.push(c);
  }

  unload(c: Cargo): void {
    this.loadedCargo = this.loadedCargo.filter(item => item !== c);
  }

  arriveAt(port: Port): void {
    this.currentPort = port;
  }

  depart(): void {
    this.currentPort = null;
  }

  reset(): void {
    this.currentPort = null;
    this.loadedCargo = [];
  }
}
