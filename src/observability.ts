// OpenTelemetry-first observability helpers.
//
// Logs: structured JSON, one event per line, OTel semantic-convention
// field names where they exist (event.name, severity_text, http.route).
// Traces: platform auto-instrumentation plus custom spans via
// ctx.tracing. Export is OTLP through the account-level destination in
// cloudflare.config.ts, so the backend can be swapped by changing the
// destination slug there; no code change is needed to leave Grafana.

export interface SpanLike {
  setAttribute(key: string, value: string | number | boolean): void;
  readonly isTraced?: boolean;
}

interface TracingLike {
  enterSpan<T>(
    name: string,
    callback: (span: SpanLike) => Promise<T> | T,
  ): Promise<T>;
}

// ctx.tracing is provided by the Workers runtime when traces are enabled.
// It is not in @cloudflare/workers-types yet, hence the structural type.
export const withSpan = async <T>(
  ctx: unknown,
  name: string,
  attributes: Record<string, string | number | boolean>,
  fn: (span: SpanLike | undefined) => Promise<T> | T,
): Promise<T> => {
  const tracing = (ctx as { tracing?: TracingLike } | undefined)?.tracing;
  if (!tracing || typeof tracing.enterSpan !== "function") {
    return fn(undefined);
  }
  let started = false;
  try {
    return await tracing.enterSpan(name, async (span) => {
      started = true;
      for (const [key, value] of Object.entries(attributes)) {
        span.setAttribute(key, value);
      }
      return fn(span);
    });
  } catch (error) {
    if (started) {
      throw error;
    }
    return fn(undefined);
  }
};

export const logEvent = (
  level: "info" | "warn" | "error",
  eventName: string,
  fields: Record<string, unknown> = {},
): void => {
  const line = JSON.stringify({
    level,
    severity_text: level.toUpperCase(),
    ts: new Date().toISOString(),
    service: "checkip",
    "service.name": "checkip",
    event: eventName,
    "event.name": eventName,
    ...fields,
  });
  if (level === "error") {
    console.error(line);
  } else if (level === "warn") {
    console.warn(line);
  } else {
    console.log(line);
  }
};
