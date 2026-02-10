import { DomainEvent } from "../domain/events";
import { Ship } from "../domain/ship";

export class EventProcessor {
  private readonly log: DomainEvent[] = [];

  async process(event: DomainEvent): Promise<void> {
    await event.apply();
    this.log.push(event);
  }

  /** Replays all logged events to rebuild ships’ state */
  async replay(): Promise<void> {
    // Reset all ships seen in the log
    this.log.forEach(e => 'ship' in e && (e.ship as Ship).reset());
    
    // Re-apply in original order
    for (const event of this.log) {
      await event.apply();
    }
  }
}
