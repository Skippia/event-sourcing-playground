import { DomainEvent } from "./types";

/** Special event that replaces an original with another. */
export class ReplacementEvent extends DomainEvent {
  constructor(
    public readonly original: DomainEvent,
    public readonly replacement: DomainEvent | null
  ) {
    super(replacement?.occurred || original.occurred);
  }

  apply(): void {
    throw new Error("ReplacementEvent should not be applied directly");
  }

  reverse(): void {
    throw new Error("ReplacementEvent should not be reversed directly");
  }

  get hasPriorReplacement(): boolean {
    if (!this.replacement) return false;
    return this.original.after(this.replacement);
  }
}
