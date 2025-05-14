export class Ship {
  public cargoCount = 0;

  constructor(public readonly name: string) {}

  reset(): void {
    this.cargoCount = 0;
  }
}
