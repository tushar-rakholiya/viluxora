import { Inngest } from "inngest";

/** Single app-wide client. Use distinct `name` prefixes on events, e.g. `viluxora/order.paid`. */
export const inngest = new Inngest({
  id: "viluxora",
  name: "Vi.Luxora",
});
