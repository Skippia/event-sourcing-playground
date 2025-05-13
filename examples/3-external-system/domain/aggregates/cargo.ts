import { Registry } from "../../infra/registry.js";
import { Money } from "../types.js";

export class Cargo {
  public cargoPrice!: Money;
  constructor(public readonly id: string, public readonly weight: number) {}

  async handleArrival(): Promise<Money> {
    this.cargoPrice = await Registry.pricingGateway!.getPrice(this);
    return this.cargoPrice
  }
}
