import { DomainEvent } from './types';

/** Special event that replaces an original with another. */
export class ReplacementEvent extends DomainEvent {
  constructor(
    public readonly original: DomainEvent,
    public readonly replacement: DomainEvent | null
  ) {
    super(replacement?.occurred || original.occurred);
  }

  apply(): void {
    throw new Error('ReplacementEvent.process() should never be called directly');
  }

  reverse(): void {
    throw new Error('ReplacementEvent.reverse() should never be called');
  }

  /** Has a prior replacement before the original? */
  get hasPriorReplacement(): boolean {
    if (!this.replacement) return false;
    return this.original.after(this.replacement);
  }
}
