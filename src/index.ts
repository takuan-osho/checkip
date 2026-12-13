import { Hono, Context } from "hono";

import { logEvent, withSpan } from "./observability";

const app = new Hono<{ Bindings: CloudflareBindings }>();

/**
 * IPアドレスを受け取り、プレーンテキストのレスポンスを返す共通関数
 * @param c - HonoのContextオブジェクト
 * @param ip
 * @returns
 */
const createIpResponse = (c: Context, ip: string | undefined | null): Response => {
  if (!ip) {
    // IPが取得できなかったときの共通エラーレスポンス
    logEvent("warn", "ip_not_determined", {
      "http.route": c.req.path,
      "http.response.status_code": 500,
    });
    return c.text("Could not determine IP address", 500);
  }
  return c.text(ip);
};

app.get("/", async (c) => {
  return withSpan(
    c.executionCtx,
    "check_ip",
    { "http.route": "/", "http.request.method": "GET" },
    async (span) => {
      const ip = c.req.header("CF-Connecting-IP");
      span?.setAttribute("checkip.ip_present", Boolean(ip));
      return createIpResponse(c, ip);
    },
  );
});

app.get("/test", (c) => {
  const testIp = c.req.header("X-Test-Ip");

  if (!testIp) {
    return c.text("Required element is missing", 400);
  }
  return createIpResponse(c, testIp);
});

export default app;
