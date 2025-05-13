export class Port {
  constructor(public readonly name: string) {}
}

export class Cargo {
  public hasBeenInCanada = false;
  public hasBeenInChina = false;
  public hasBeenInUS = false;

  constructor(
    public readonly id: string,
    public readonly weight: number,
    public currentPort: Port | null = null
  ) {}

  arriveAt(port: Port) {
    this.currentPort = port;
  }
}
