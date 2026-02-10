import { Ship } from "../domain/ship";
import { Port } from "../domain/value-objects";
import { ICustomsGatewayFront } from "./customs-gateway-front";
import { EventProcessor } from "./event-processor";
import { IAdjustable, ReplayBuffer, IGatewayEvent } from "./replay-buffer";

export class CustomsGatewayBuffer implements IAdjustable {
  private buffer: ReplayBuffer;

  constructor(
    options: { retroactiveEventsAccurateCalculationMode: boolean },
    private readonly gateway: ICustomsGatewayFront,
    processor: EventProcessor
  ) {
    this.buffer = new ReplayBuffer(options, processor, this);
  }

  notify(arrivalDate: Date, ship: Ship, port: Port, customMessage: string | null) {
    const key = this.calculateKey({
      arrivalDate: arrivalDate, ship, port, customMessage
    })

    const ev = new CustomsNotificationEvent(
      key,
      this.gateway, arrivalDate, ship, port, customMessage
    );

    this.buffer.send(ev);
  }

  cancel(arrivalDate: Date, ship: Ship, port: Port, customMessage: string | null) {
    const key = this.calculateKey({
      arrivalDate: arrivalDate, ship, port, customMessage
    })

    const ev = new CustomsCancellationEvent(
      key,
      this.gateway, arrivalDate, ship, port, customMessage);

    this.buffer.send(ev);
  }

  adjust(toCancelEvents: IGatewayEvent[], toNotifyEvents: IGatewayEvent[]) {
    toCancelEvents.forEach(e => {
      e.apply()
      // const key = this.calculateKey({
      //   arrivalDate: e.arrivalDate, ship: e.ship, port: e.port, customMessage: e.customMessage
      // })

      // new CustomsCancellationEvent(
      //   key,
      //   e.gateway, e.arrivalDate, e.ship, e.port, e.customMessage).apply();
    });

    toNotifyEvents.forEach(e => {
      e.apply()
      // const key = this.calculateKey({
      //   arrivalDate: e.arrivalDate, ship: e.ship, port: e.port, customMessage: e.customMessage
      // })

      // new CustomsNotificationEvent(
      //   key,
      //   e.gateway, e.arrivalDate, e.ship, e.port, e.customMessage).apply()
    });
  }

  calculateKey(options: { arrivalDate: Date, ship: Ship, port: Port, customMessage: string | null }) {
    const { arrivalDate, ship, port, customMessage } = options

    return customMessage ?
      `${arrivalDate}-${ship.name}-${port.name}-${customMessage}` :
      `${arrivalDate}-${ship.name}-${port.name}`
  }
}

export class CustomsNotificationEvent implements IGatewayEvent {
  constructor(
    readonly key: string,
    readonly gateway: ICustomsGatewayFront,
    readonly arrivalDate: Date,
    readonly ship: Ship,
    readonly port: Port,
    readonly customMessage: string | null
  ) { }
  apply() {
    this.gateway.notify(this.arrivalDate, this.ship, this.port, this.customMessage);
  }
}

export class CustomsCancellationEvent implements IGatewayEvent {
  constructor(
    readonly key: string,
    readonly gateway: ICustomsGatewayFront,
    readonly arrivalDate: Date,
    readonly ship: Ship,
    readonly port: Port,
    readonly customMessage: string | null
  ) { }
  apply() {
    this.gateway.cancel(this.arrivalDate, this.ship, this.port, this.customMessage);
  }
}
