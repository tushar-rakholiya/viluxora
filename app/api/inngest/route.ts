import { serve } from "inngest/next";
import { inngest } from "@/inngest/client";
import { inngestFunctions } from "@/inngest/functions";

/**
 * Inngest calls this route to discover functions and execute steps.
 * Local: set INNGEST_DEV=1 and run `npx inngest-cli@latest dev`
 * Production: set INNGEST_EVENT_KEY + INNGEST_SIGNING_KEY from Inngest Cloud.
 */
export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: inngestFunctions,
});

export const maxDuration = 300;
