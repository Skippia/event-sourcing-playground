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

  async replay(ship: Ship): Promise<void> {
    ship.reset();

    for (const event of this.log) {
      this.currentEvent = event;
      await event.apply()
      this.currentEvent = null;
    }
  }
}
