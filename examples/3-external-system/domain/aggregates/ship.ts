import { Cargo } from "./cargo.js";
import { Money } from "../types.js";

export class Ship {
  public loadedCargo: Cargo[] = [];
  public totalPrice: Money | null = null

  constructor(public readonly name: string) {}

  /** Load cargo onto the ship */
  loadCargo(cargo: Cargo): void {
    this.loadedCargo.push(cargo);
  }

  setSumCargoPrice(totalPrice: Money) {
    this.totalPrice = totalPrice
  }

  /** Reset state (for replay) */
  reset(): void {
    this.loadedCargo = [];
  }
}
