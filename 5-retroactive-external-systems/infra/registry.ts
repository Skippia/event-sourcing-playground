import { CustomsGatewayBuffer } from "./customs-gateway-buffer";
import { CustomsGatewayFront } from "./customs-gateway-front";
import { EventProcessor } from "./event-processor";


export const Registry = {
  processor: new EventProcessor(),
  customsGateway: null as CustomsGatewayBuffer | null,

  init(options: { retroactiveEventsAccurateCalculationMode: boolean }) {
    this.customsGateway = new CustomsGatewayBuffer(
      options,
      new CustomsGatewayFront(),
      this.processor
    );
  }
};
