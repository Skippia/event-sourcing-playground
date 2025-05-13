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

  /** Replay past events to rebuild state; gateways see no currentEvent, so skip I/O. */
  async replay(ship: Ship): Promise<void> {
    this.currentEvent = null;
    ship.reset();

    for (const event of this.log) {
      await event.apply()
    }
  }
}
