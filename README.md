## Example: 5-retroactive-external-systems

### Description
We have such invariants:
- If ship arrivals at US and was in Canada - notify about it with custom message (<<Hello from Canada to US!>>)
- If ship arrivals at any port and above condition is not fulfilled - notify about it with default message
  
In this example we process 3 events step by step (Arrival at Canada -> Arrival at China -> Arrival at US), then reject event about arrival at Canada, then change arrival's date at US (postpone on day later). `Retroactive event` pattern allows to resolve it.

#### Notes
- We must cancel external-side effect about arrival in US with re-notification (even considering that it's truth) because its message implies that ship was in Canada (but earlier we have rejected arrival at Canada)
- We must not cancel and re-notify event about arrival at China, since it's irrelevant about event correction of our two events 
- `retroactiveEventsAccurateCalculationMode` option at `examples/5-retroactive-external-systems/index.ts` - algorithm on rewind and replay stages (during replacement / rejecting event) records events on `rewound` and `replayed` arrays and based on their matching avoids unnecessary cancelling and re-notifying. If value equals `false`, algorithm fully rewinds and replays side-effects (cancel all events during rewind stage and re-notify all events during replay stage).
    
### Demo: Accurate calculation mode is enabled (output log)

[NOTIFY_EVENT]: Mercury at Canada on 2024-01-02T00:00:00.000

[NOTIFY_EVENT]: Mercury at China on 2024-01-03T00:00:00.000

[NOTIFY_EVENT]: Mercury at US on 2024-01-04T00:00:00.000Z. <<Hello from Canada to US!>>

Rewind process...

Reject ArrivalEvent event at Tue Jan 02 2024 03:00:00 GMT+0300 (Moscow Standard Time)

[Retroactive events accurate calculation mode] is enabled...

[CANCEL_EVENT]: Mercury at US on 2024-01-04T00:00:00.000Z. <<Hello from Canada to US!>>

[CANCEL_EVENT]: Mercury at Canada on 2024-01-02T00:00:00.000Z

[NOTIFY_EVENT]: Mercury at US on 2024-01-04T00:00:00.000Z

Rewind process...

Replace ArrivalEvent event at Thu Jan 04 2024 03:00:00 GMT+0300 (Moscow Standard Time) which should be later (at Fri Jan 05 2024 03:00:00 GMT+0300 (Moscow Standard Time))

[CANCEL_EVENT]: Mercury at US on 2024-01-04T00:00:00.000Z

[NOTIFY_EVENT]: Mercury at US on 2024-01-05T00:00:00.000Z


### Demo: Accurate calculation  mode is disabled (output log)

[NOTIFY_EVENT]: Mercury at Canada on 2024-01-02T00:00:00.000Z

[NOTIFY_EVENT]: Mercury at China on 2024-01-03T00:00:00.000Z

[NOTIFY_EVENT]: Mercury at US on 2024-01-04T00:00:00.000Z. <<Hello from Canada to US!>>

Rewind process...

Reject ArrivalEvent event at Tue Jan 02 2024 03:00:00 GMT+0300 (Moscow Standard Time)

[Retroactive events accurate calculation mode] is disabled...

[CANCEL_EVENT]: Mercury at US on 2024-01-04T00:00:00.000Z. <<Hello from Canada to US!>>

[CANCEL_EVENT]: Mercury at China on 2024-01-03T00:00:00.000Z                              <-- unnecessary extra event

[CANCEL_EVENT]: Mercury at Canada on 2024-01-02T00:00:00.000Z

[NOTIFY_EVENT]: Mercury at China on 2024-01-03T00:00:00.000Z                              <-- unnecessary extra event

[NOTIFY_EVENT]: Mercury at US on 2024-01-04T00:00:00.000Z

Rewind process...

Replace ArrivalEvent event at Thu Jan 04 2024 03:00:00 GMT+0300 (Moscow Standard Time) which should be later (at Fri Jan 05 2024 03:00:00 GMT+0300 (Moscow Standard Time))

[CANCEL_EVENT]: Mercury at US on 2024-01-04T00:00:00.000Z

[NOTIFY_EVENT]: Mercury at US on 2024-01-05T00:00:00.000Z

### Ship state at the end
```Javascript
Ship {
  name: 'Mercury',
  currentPort: Port { name: 'US' },
  cargoes: [
    Cargo {
      id: 'GoldBars',
      weight: 1000,
      currentPort: null,
      hasBeenInCanada: false,
      hasBeenInChina: true,
      hasBeenInUS: true
    }
  ]
}
```
