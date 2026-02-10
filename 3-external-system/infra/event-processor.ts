import { Ship } from '../domain/aggregates/ship.js';
import { DomainEvent } from '../domain/types.js';

export class EventProcessor {
  public currentEvent: DomainEvent | null = null;
  public log: DomainEvent[] = [];

  async process(event: DomainEvent): Promise<void> {
    this.currentEvent = event;
    await event.apply();
    this.log.push(event);
    this.currentEvent = null;
  }

  async replay(): Promise<void> {
    this.log.forEach(e => 'ship' in e && (e.ship as Ship).reset());

    for (const event of this.log) {
      this.currentEvent = event;
      await event.apply()
      this.currentEvent = null;
    }
  }
}
