/**
 * Sentry data collection for M2U Personality Buddy. Journal entries, SORA messages and
 * interview answers travel in request bodies, so bodies, cookies, query strings,
 * AI inputs/outputs and database query data are never sent.
 */
import type * as Sentry from "@sentry/nextjs";

type DataCollection = NonNullable<NonNullable<Parameters<typeof Sentry.init>[0]>["dataCollection"]>;

export const sentryDataCollection: DataCollection = {
  userInfo: false,
  cookies: false,
  httpHeaders: { request: { allow: ["user-agent", "content-type", "accept"] }, response: false },
  httpBodies: [],
  urlQueryParams: false,
  genAI: { inputs: false, outputs: false },
  databaseQueryData: false,
};
