import { createHmac, timingSafeEqual } from "node:crypto";
import type { SSOUser } from "@bcgov/citz-imb-sso-js-core";
import { ENV } from "src/config";

export const INTERNAL_USER_HEADER = "x-internal-user";
export const INTERNAL_TS_HEADER = "x-internal-timestamp";
export const INTERNAL_SIG_HEADER = "x-internal-signature";

const MAX_AGE_MS = 5 * 60 * 1000;

const sign = (userB64: string, timestamp: string) =>
  createHmac("sha256", ENV.SSO_CLIENT_SECRET ?? "")
    .update(`${timestamp}.${userB64}`)
    .digest("hex");

// Headers for backend-to-backend calls made on behalf of an already authenticated user.
export const createInternalAuthHeaders = (user: unknown): Record<string, string> => {
  const userB64 = Buffer.from(JSON.stringify(user ?? {})).toString("base64");
  const timestamp = Date.now().toString();
  return {
    [INTERNAL_USER_HEADER]: userB64,
    [INTERNAL_TS_HEADER]: timestamp,
    [INTERNAL_SIG_HEADER]: sign(userB64, timestamp),
  };
};

// Returns the user if the headers carry a valid, recent signature; otherwise null.
export const verifyInternalAuthHeaders = (
  headers: Record<string, string | string[] | undefined>
): SSOUser<unknown> | null => {
  const userB64 = headers[INTERNAL_USER_HEADER];
  const timestamp = headers[INTERNAL_TS_HEADER];
  const signature = headers[INTERNAL_SIG_HEADER];
  if (
    typeof userB64 !== "string" ||
    typeof timestamp !== "string" ||
    typeof signature !== "string" ||
    !ENV.SSO_CLIENT_SECRET
  )
    return null;

  const age = Date.now() - Number(timestamp);
  if (!Number.isFinite(age) || age < 0 || age > MAX_AGE_MS) return null;

  const expected = Buffer.from(sign(userB64, timestamp));
  const received = Buffer.from(signature);
  if (expected.length !== received.length || !timingSafeEqual(expected, received))
    return null;

  try {
    return JSON.parse(Buffer.from(userB64, "base64").toString("utf8"));
  } catch {
    return null;
  }
};
