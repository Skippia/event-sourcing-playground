import { Cargo } from "./domain/cargo";
import { ArrivalEvent, LoadEvent } from "./domain/cargo-events";
import { ReplacementEvent } from "./domain/replacement-event";
import { Ship } from "./domain/ship";
import { Port } from "./domain/value-objects";
import { Registry } from "./infra/registry";

async function main() {
  Registry.init({
    retroactiveEventsAccurateCalculationMode: false
  });

  const processor = Registry.processor;

  const sfo = new Port("US");
  const ch = new Port("China");
  const ca = new Port("Canada");

  const ship = new Ship("Mercury", sfo);
  const gold = new Cargo("GoldBars", 1000, sfo);

  const loadEvent = new LoadEvent(new Date("2024-01-01"), gold, ship)
  const arrrivalEventCa = new ArrivalEvent(new Date("2024-01-02"), ship, ca)
  const arrrivalEventCh = new ArrivalEvent(new Date("2024-01-03"), ship, ch)
  const arrivalEventUs = new ArrivalEvent(new Date("2024-01-04"), ship, sfo)

  processor.process(loadEvent);
  processor.process(arrrivalEventCa);
  processor.process(arrrivalEventCh);
  processor.process(arrivalEventUs);

  // Retroactively reject the CA arrival (cargo never actually went to Canada)
  processor.process(new ReplacementEvent(arrrivalEventCa, null));

  //  Retroactively correct the US arrival date
  const fixedUS = new ArrivalEvent(new Date("2024-01-05"), ship, sfo);
  processor.process(new ReplacementEvent(arrivalEventUs, fixedUS));

  // Inspect final state
  console.log("Final ship state:", ship);
  console.log('-------------')
  // console.log("Event log:", processor.log);
}

main().catch(console.error);
