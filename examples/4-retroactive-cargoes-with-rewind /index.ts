import { ArrivalEvent, LoadEvent } from "./cargo-events";
import { EventProcessor } from "./event-processor";
import { ReplacementEvent } from "./replacement-event";
import { Ship } from "./ship";
import { Cargo, Port } from "./value-objects";

const processor = new EventProcessor();
const sfoPort = new Port('SFO');
const ship = new Ship('Mercury', sfoPort);
const cargo = new Cargo('Gold Bars', 1000, sfoPort);
// Check` - 16
// ( 1 )     (5)       (15)     (17)     (30)
//? Build -> Check -> Load1 -> Load2 -> Depart
//? Build -> Check (rejected) -> CheckReversed -> Load1 -> Check` -> Load2 -> Depart

/**
 *! Example 1. Won't work. Since "corrected" event break the sequence (load -> arrival)
 *            (01)     (02)
 *? Before: Arrival -> Load
 *            (01)                                     (02)      (03)
 *? After:  Arrival (reversed + marked as rejected) -> Load ->  Arrival` 
 */
/* const arrivalEvent = new ArrivalEvent(new Date('2024-01-01'),ship, sfoPort)
const loadEvent = new LoadEvent(new Date('2024-01-02'), cargo, ship)

processor.process(arrivalEvent);
processor.process(loadEvent)

const correctedArrivalEvent = new ArrivalEvent(new Date('2024-01-03'), ship, sfoPort);
processor.process(new ReplacementEvent(arrivalEvent, correctedArrivalEvent)); 
 */
/**
 *! Example 2. Will work. Just fixed incorrect old data event in arrival (corrected > original)
 ** check `processReplacementAfterOriginal`
 *            (02)     (04)
 *? Before: Arrival -> Load
 *            (02)                            (03)      (04)
 *? After:  Arrival (reversed + marked as rejected) -> Arrival` -> Load
 */
/* const arrivalEvent = new ArrivalEvent(new Date('2024-01-02'), ship, sfoPort)
const loadEvent = new LoadEvent(new Date('2024-01-04'), cargo, ship)

processor.process(arrivalEvent);
processor.process(loadEvent)

const correctedArrivalEvent = new ArrivalEvent(new Date('2024-01-03'), ship, sfoPort);
processor.process(new ReplacementEvent(arrivalEvent, correctedArrivalEvent));
 */
/**
 *! Example 3. Will work. Just fixed incorrect old data event in arrival (corrected < original)
 ** check `processReplacementBeforeOriginal`
 *            (02)     (04)
 *? Before: Arrival -> Load
 *            (02)                            (01)      (04)
 *? After:  Arrival (reversed + marked as rejected) -> Arrival` -> Load
 */
/* const arrivalEvent = new ArrivalEvent(new Date('2024-01-02'),ship, sfoPort)
const loadEvent = new LoadEvent(new Date('2024-01-04'), cargo, ship)

processor.process(arrivalEvent);
processor.process(loadEvent)

const correctedArrivalEvent = new ArrivalEvent(new Date('2024-01-01'), ship, sfoPort);
processor.process(new ReplacementEvent(arrivalEvent, correctedArrivalEvent));
 */

/**
 *! Example 4. Will work. Regardless of violation of order events, it will fix the sequence 
 *           (02)     (01)
 *?  Before: Load -> Arrival
 *?  After: Load -> Load reversed -> Arrival -> Load 
 */
const loadEvent = new LoadEvent(new Date('2024-01-02'), cargo, ship)
const arrivalEvent = new ArrivalEvent(new Date('2024-01-01'),ship, sfoPort)

processor.process(loadEvent)
processor.process(arrivalEvent);


// Final state reflects the new arrival order correctly.
console.log(ship, processor.log);
