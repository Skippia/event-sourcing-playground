import { Ship } from "../domain/ship";
import { Port } from "../domain/value-objects";
import { ICustomsGatewayFront } from "./customs-gateway-front";
import { EventProcessor } from "./event-processor";

export interface IGatewayEvent {
  readonly key: string
  readonly gateway: ICustomsGatewayFront,
  readonly arrivalDate: Date,
  readonly ship: Ship,
  readonly port: Port
  readonly customMessage: string | null

  apply(): void;
}

export interface IRewindable {
  onRewindStarted: Function
  onRewindFinished: Function
  onReplayFinished: Function
}

export interface IAdjustable {
  /**
   * @param toCancelEvents - rewound events
   * @param toNotifyEvents - replayed events
   */
  adjust(toCancelEvents: IGatewayEvent[], toNotifyEvents: IGatewayEvent[]): void;
}

export class ReplayBuffer {
  private rewound: IGatewayEvent[];
  private replayed: IGatewayEvent[];

  private sent: IGatewayEvent[]
  private current: IGatewayEvent[]
  private isActive: boolean
  private isWarnedUser = false

  constructor(
    private readonly options: { retroactiveEventsAccurateCalculationMode: boolean },
    private readonly processor: EventProcessor,
    private readonly adjuster: IAdjustable
  ) {
    this.subscribeToProcessorEvents()
    this.rewound = [];
    this.replayed = [];
    this.sent = [];

    this.current = this.sent;
    this.isActive = true;

  }

  subscribeToProcessorEvents() {
    this.processor.onRewindStarted = () => this._rewindStarted()
    this.processor.onRewindFinished = () => this._rewindFinished()
    this.processor.onReplayFinished = () => this._replayFinished()
  }

  send(ev: IGatewayEvent) {
    this.current.push(ev);

    if (this.isActive) ev.apply();
  }

  private _rewindStarted() {
    console.log('\nRewind process...\n')
    this.isActive = false;
    this.rewound = [];
    this.current = this.rewound;

  }


  private _rewindFinished() {
    this.replayed = [];
    this.current = this.replayed;
  }

  private _replayFinished() {
    this.current = this.sent;

    const determineChange = this.options.retroactiveEventsAccurateCalculationMode
      ? this.determineChangeAccurately.bind(this)
      : this.determineChange.bind(this)

    if (!this.isWarnedUser) {
      console.log(`[Retroactive events accurate calculation mode] is ${this.options.retroactiveEventsAccurateCalculationMode ? 'enabled' : 'disabled'}...\n`)
      this.isWarnedUser = true
    }

    determineChange()

    this.isActive = true;
    this.rewound = []
    this.replayed = []


  }

  private determineChange() {
    this.adjuster.adjust(this.rewound, this.replayed);
  }

  private determineChangeAccurately() {
    const replayKeys = new Set(this.replayed.map(e => e.key));
    const rewindKeys = new Set(this.rewound.map(e => e.key));

    // Cancel only those keys that did not survive the replay
    const toCancel = this.rewound.filter(e => !replayKeys.has(e.key));

    // Notify only those keys that are newly introduced
    const toNotify = this.replayed.filter(e => !rewindKeys.has(e.key));

    this.adjuster.adjust(toCancel, toNotify);
  }
}
