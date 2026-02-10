export class CustomsKeyFactory {
  static for(options: {
    arrivalDate: Date;
    shipName: string;
    portName: string;
    customMessage?: string;
  }): string {
    const base = `${options.arrivalDate.toISOString()}|${options.shipName}|${options.portName}`;
    return options.customMessage ? `${base}|${options.customMessage}` : base;
  }
}


