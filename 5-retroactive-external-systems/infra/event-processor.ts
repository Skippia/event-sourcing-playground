import { ReplacementEvent } from "../domain/replacement-event";
import { DomainEvent } from "../domain/types";
import { IRewindable } from "./replay-buffer";


export class EventProcessor implements IRewindable {
  public readonly log: DomainEvent[] = [];

  /** If true, exceptions during processing bubble up */
  public shouldRethrow = false;

  public onRewindStarted: () => void = () => { };
  public onRewindFinished: () => void = () => { };
  public onReplayFinished: () => void = () => { };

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
      console.error("Error processing event", ev, (err as Error).message);
      ev.processingError = err as Error;
      if (this.shouldRethrow) throw err;
    }

    this.insertToLog(ev);
  }

  private insertToLog(ev: DomainEvent): void {
    this.log.push(ev);
    this.log.sort((a, b) => a.occurred.getTime() - b.occurred.getTime());
  }

  private basicProcess(ev: DomainEvent): void {
    ev.apply();
  }

  private basicReverse(ev: DomainEvent): void {
    ev.reverse();
  }

  /** Detect if the new event’s timestamp is earlier than the last logged */
  private outOfOrder(ev: DomainEvent): boolean {
    if (this.log.length === 0) return false;
    const last = this.log[this.log.length - 1];
    return last.after(ev);
  }

  /** Rewind all consequences, apply the late event, replay */
  private processOutOfOrder(ev: DomainEvent): void {
    this.onRewindStarted();
    this.rewindTo(ev);
    this.onRewindFinished();

    this.basicProcess(ev);
    this.replayAfter(ev);

    this.onReplayFinished();
  }

  /** Undo all events strictly after `base` */
  private rewindTo(base: DomainEvent): void {
    const cons = this.consequences(base);
    for (let i = cons.length - 1; i >= 0; i--) {
      this.basicReverse(cons[i]);
    }
  }

  /** All non‑ignored events after `base` */
  private consequences(base: DomainEvent): DomainEvent[] {
    return this.log.filter(e => e.isConsequenceOf(base));
  }

  /** Reapply those same consequences in order */
  private replayAfter(base: DomainEvent): void {
    for (const e of this.consequences(base)) {
      this.basicProcess(e);
    }
  }

  private processReplacement(e: ReplacementEvent): void {
    this.onRewindStarted();

    if (e.original.shouldIgnoreOnReplay) {
      throw new Error("Cannot replace twice");
    } else if (e.replacement === null) {
      console.log(`Reject ${e.original.constructor.name} event at ${e.original.occurred}\n`);
      this.processRejection(e);
    } else if (e.hasPriorReplacement) {
      console.log(`Replace ${e.original.constructor.name} event at ${e.original.occurred} which should be earlier (at ${e.replacement.occurred})\n`);
      this.processReplacementBeforeOriginal(e);
    } else {
      console.log(`Replace ${e.original.constructor.name} event at ${e.original.occurred} which should be later (at ${e.replacement.occurred})\n`);
      this.processReplacementAfterOriginal(e);
    }

    this.onReplayFinished();
  }

  /** Case: reject the original, no replacement */
  private processRejection(e: ReplacementEvent): void {
    this.rewindTo(e.original);
    this.basicReverse(e.original);
    e.original.reject();
    this.onRewindFinished();

    this.replayAfter(e.original);
  }

  /** Case: replacement timestamp < original timestamp */
  private processReplacementBeforeOriginal(e: ReplacementEvent): void {
    this.rewindTo(e.replacement!);
    this.onRewindFinished();

    e.original.reject();

    this.basicProcess(e.replacement!);
    this.replayAfter(e.replacement!);
  }

  /** Case: original < replacement */
  private processReplacementAfterOriginal(e: ReplacementEvent): void {
    this.rewindTo(e.original);
    this.basicReverse(e.original);
    this.onRewindFinished();

    e.original.reject();

    this.replayBetween(e.original, e.replacement!);
    this.basicProcess(e.replacement!);
    this.replayAfter(e.replacement!);
  }

  /** Replay only those events between two points (exclusive of `first`, exclusive of `last`) */
  private replayBetween(first: DomainEvent, last: DomainEvent): void {
    for (const e of this.log) {
      if (e.isConsequenceOf(first) && last.after(e)) {
        this.basicProcess(e);
      }
    }
  }
}
