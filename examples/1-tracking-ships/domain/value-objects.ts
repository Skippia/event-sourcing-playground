export class Port {
  constructor(
    public readonly name: string,
    public readonly country: string
  ) {}
}

export class Cargo {
  constructor(public readonly description: string) {}
}
