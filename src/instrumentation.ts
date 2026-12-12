import * as Sentry from "@sentry/nextjs";
import { sentryDataCollection } from "@/lib/sentry-privacy";

export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { assertProductionSafety } = await import("@/lib/config");
    assertProductionSafety();
  }
  if (process.env.SENTRY_DSN) {
    Sentry.init({
      dsn: process.env.SENTRY_DSN,
      environment: process.env.SENTRY_ENVIRONMENT ?? process.env.NODE_ENV,
      tracesSampleRate: Number(process.env.SENTRY_TRACES_SAMPLE_RATE ?? 0.1),
      // Never attach request bodies, cookies or user IP: journal and SORA content stays private.
      dataCollection: sentryDataCollection,
    });
  }
}

export const onRequestError = Sentry.captureRequestError;
