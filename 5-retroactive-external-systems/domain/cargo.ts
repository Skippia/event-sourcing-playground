import { Port } from "./value-objects";

export class Cargo {
  private inCanada = false;
  private inChina  = false;
  private inUS     = false;

  constructor(
    public readonly id: string,
    public readonly weight: number,
    public currentPort: Port | null = null
  ) {}

  /** Mutate state and record who’s been where */
  arriveAt(port: Port) {
    this.currentPort = port;
    if (port.name === "Canada") this.inCanada = true;
    if (port.name === "China")  this.inChina  = true;
    if (port.name === "US")     this.inUS     = true;
  }

  /** Business rule: only notify US customs after Canada visit */
  needsUSCustomsNotification(): boolean {
    return this.inCanada && this.currentPort?.name === "US";
  }

  /** Business rule: only notify Chinese customs after Canada visit */
  needsChinaCustomsNotification(): boolean {
    return this.inCanada && this.currentPort?.name === "China";
  }

  /** Snapshot flags for rewind */
  snapshotFlags(): { inCanada: boolean; inChina: boolean; inUS: boolean } {
    return { inCanada: this.inCanada, inChina: this.inChina, inUS: this.inUS };
  }

  /** Restore flags on reverse */
  restoreFlags(flags: { inCanada: boolean; inChina: boolean; inUS: boolean }) {
    this.inCanada = flags.inCanada;
    this.inChina  = flags.inChina;
    this.inUS     = flags.inUS;
  }
}
