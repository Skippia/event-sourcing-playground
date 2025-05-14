import { Ship } from './ship';
import { DomainEvent } from './types';

export class EventProcessor {
  public log: DomainEvent[] = [];

  async process(evt: DomainEvent): Promise<void> {
    await evt.apply();
    this.log.push(evt); 
  }

  async undoLast(): Promise<void> {
    const evt = this.log.pop();

    if (!evt) return;

    await evt.reverse();
  }

  /** Full replay: reset state and reapply all. */
  async replay(): Promise<void> {
    this.log.forEach(e => 'ship' in e && (e.ship as Ship).reset());

    for (const event of this.log) {
      await event.apply();
    }
  }
}
