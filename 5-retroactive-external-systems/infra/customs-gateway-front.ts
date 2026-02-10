import { Ship } from "../domain/ship";
import { Port } from "../domain/value-objects";

export interface ICustomsGatewayFront {
  notify(arrivalDate: Date, ship: Ship, port: Port, customMessage: string | null): void;
  cancel(arrivalDate: Date, ship: Ship, port: Port, customMessage: string | null): void;
}
export class CustomsGatewayFront implements ICustomsGatewayFront {

  notify(arrivalDate: Date, ship: Ship, port: Port, customMessage: string | null): void {
    if (customMessage) {
      console.log(`[NOTIFY_EVENT]: ${ship.name} at ${port.name} on ${arrivalDate.toISOString()}. <<${customMessage}>>`);
      return
    }
    console.log(`[NOTIFY_EVENT]: ${ship.name} at ${port.name} on ${arrivalDate.toISOString()}`);
  }
  cancel(arrivalDate: Date, ship: Ship, port: Port, customMessage: string | null): void {
    if (customMessage) {
      console.log(`[CANCEL_EVENT]: ${ship.name} at ${port.name} on ${arrivalDate.toISOString()}. <<${customMessage}>>`);
      return
    }
    console.log(`[CANCEL_EVENT]: ${ship.name} at ${port.name} on ${arrivalDate.toISOString()}`);

  }
}
