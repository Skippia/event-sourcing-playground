import { LoggedPricingGateway } from "./logged-pricing-gateway.js";
import { RealPricingGateway } from "./pricing-gateway.js";
import { EventProcessor } from "./event-processor.js";
import { QueryLog } from "./query-log.js";

export const Registry = {
  processor: new EventProcessor(),
  queryLog: new QueryLog(),
  pricingGateway: null as LoggedPricingGateway | null,

  init() {
    this.pricingGateway = new LoggedPricingGateway(
      new RealPricingGateway(),
      this.queryLog,
      this.processor
    );
  }
};
