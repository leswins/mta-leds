import type { NextRequest } from "next/server";

export const AUTH_COOKIE_NAME = "mta_led_auth";

export function getAppPassword() {
  return process.env.APP_PASSWORD ?? "93linden";
}

export function isUiAuthenticated(request: NextRequest) {
  return request.cookies.get(AUTH_COOKIE_NAME)?.value === "ok";
}

export function isDisplayTokenAuthorized(request: NextRequest) {
  const expectedToken = process.env.DISPLAY_API_TOKEN;
  if (!expectedToken) {
    return true;
  }

  const authHeader = request.headers.get("authorization");
  if (!authHeader) {
    return false;
  }

  const [type, token] = authHeader.split(" ");
  return type?.toLowerCase() === "bearer" && token === expectedToken;
}
