// src/eventProcessor.ts

import { DomainEvent } from './types';
import { ReplacementEvent } from './replacement-event';

export class EventProcessor {
  public readonly log: DomainEvent[] = [];
  public shouldRethrow = false;

  process(ev: DomainEvent): void {
    try {
      if (ev instanceof ReplacementEvent) {
        this.processReplacement(ev);
      } else if (this.outOfOrder(ev)) {
        this.processOutOfOrder(ev);
      } else {
        this.basicProcess(ev);
      }
    } catch (err) {
      console.error('Error processing event', ev, (err as Error).message);
      ev.processingError = err as Error;
      if (this.shouldRethrow) throw err;
    }
    this.insertToLog(ev);
  }

  private insertToLog(ev: DomainEvent): void {
    this.log.push(ev);
    this.log.sort((a, b) => a.occurred.getTime() - b.occurred.getTime());
  }

  /** Standard apply */
  private basicProcess(ev: DomainEvent): void {
    ev.apply();
  }
  private basicReverse(ev: DomainEvent): void {
    ev.reverse();
  }

  /** Out-of-order detection */
  private outOfOrder(ev: DomainEvent): boolean {
    if (this.log.length === 0) return false;
    const last = this.log[this.log.length - 1];
    return last.after(ev);
  }

  /** Handle late-arriving events */
  private processOutOfOrder(ev: DomainEvent): void {
    this.rewindTo(ev);
    this.basicProcess(ev);
    this.replayAfter(ev);
  }

  /** Rewind: reverse all consequences of base */
  private rewindTo(base: DomainEvent): void {
    const cons = this.consequences(base);

    for (let i = cons.length - 1; i >= 0; i--) {
      this.basicReverse(cons[i]);
    }
  }

  /** Events after base and not ignored */
  private consequences(base: DomainEvent): DomainEvent[] {
    return this.log.filter(e => e.isConsequenceOf(base));
  }

  /** Replay forward consequences */
  private replayAfter(base: DomainEvent): void {
    for (const e of this.consequences(base)) {
      this.basicProcess(e);
    }
  }

  private processReplacement(e: ReplacementEvent): void {
    // console.debug(e.original.shouldIgnoreOnReplay, e.replacement === null, e.hasPriorReplacement)

    if (e.original.shouldIgnoreOnReplay) {
      throw new Error('Cannot replace twice');
    } else if (e.replacement === null) {
      console.log('...Process rejection...')
      this.processRejection(e);
    } else if (e.hasPriorReplacement) {
      this.processReplacementBeforeOriginal(e);
    } else {
      this.processReplacementAfterOriginal(e);
    }
  }

  /** Rejection: remove original */
  private processRejection(e: ReplacementEvent): void {
    this.rewindTo(e.original);
    this.basicReverse(e.original);
    e.original.reject();
    this.replayAfter(e.original);
  }

  /** A prior replacement exists before original */
  private processReplacementBeforeOriginal(e: ReplacementEvent): void {
    this.rewindTo(e.replacement!);
    e.original.reject();
    this.basicProcess(e.replacement!);
    this.replayAfter(e.replacement!);
  }

  /** Original is earlier than replacement */
  private processReplacementAfterOriginal(e: ReplacementEvent): void {
    // 1. Reverse all events after based
    this.rewindTo(e.original);
    // 2. Reverse original event
    this.basicReverse(e.original);
    // 3. Marked original event as rejected
    e.original.reject();
    // 4. Apply events between original and replacement
    this.replayBetween(e.original, e.replacement!);
    // 5. Apply replacement event
    this.basicProcess(e.replacement!);
    // 6. Replay events after replacement
    this.replayAfter(e.replacement!);
  }

  /** Replay events between two points */
  private replayBetween(first: DomainEvent, last: DomainEvent): void {
    for (const e of this.log) {
      if (e.isConsequenceOf(first) && last.after(e)) {
        this.basicProcess(e);
      }
    }
  }
}
