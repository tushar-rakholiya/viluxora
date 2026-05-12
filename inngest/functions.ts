import { inngest } from "./client";

/**
 * Example durable background job — replace / extend with real workflows:
 * order fulfillment, drip emails, low-stock alerts, webhook retries.
 *
 * Invoke from code: `inngest.send({ name: "viluxora/hello.world", data: { message: "…" } })`
 * Test from Dev UI: http://localhost:8288/functions
 */
export const helloWorld = inngest.createFunction(
  {
    id: "hello-world",
    name: "Hello world (example)",
    triggers: { event: "viluxora/hello.world" },
  },
  async ({ event, step }) => {
    const message = await step.run("read-payload", async () => {
      return String((event.data as { message?: string })?.message ?? "no message");
    });

    return { ok: true as const, echoed: message };
  }
);

export const inngestFunctions = [helloWorld];
