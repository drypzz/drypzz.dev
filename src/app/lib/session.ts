/**
 * Stateless, signed admin session.
 *
 * The token is a compact `payload.signature` pair signed with HMAC-SHA256
 * using the Web Crypto API, so it can be verified both in the Edge middleware
 * and in Node server actions. It intentionally carries no Firebase ID token:
 * the client keeps its Firebase session, while this cookie only proves that
 * the server authorized this admin and for how long.
 */

export type AdminRole = "super" | "mod";

export interface SessionPayload {
  uid: string;
  email: string;
  role: AdminRole;
  /** Expiration, in seconds since the Unix epoch. */
  exp: number;
}

const encoder = new TextEncoder();
const decoder = new TextDecoder();

/**
 * Development-only fallback so a stale or missing `.env` does not block local
 * login. It is shared by the middleware and server actions (same constant), but
 * production always requires the real `NEXT_PUBLIC_SESSION_SECRET`.
 */
const DEV_FALLBACK_SECRET =
  "636a9dc93b0400534041e3d05ebdaf693de752920f81cc13d58c6b6147375b68";

const getSecret = () =>
  process.env.NEXT_PUBLIC_SESSION_SECRET ||
  (process.env.NODE_ENV !== "production" ? DEV_FALLBACK_SECRET : "");

const toBase64Url = (bytes: Uint8Array) => {
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });

  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
};

const fromBase64Url = (value: string) =>
  atob(value.replace(/-/g, "+").replace(/_/g, "/"));

const importKey = async (secret: string) =>
  crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );

export async function signSession(payload: SessionPayload): Promise<string> {
  const secret = getSecret();

  if (!secret) {
    throw new Error("NEXT_PUBLIC_SESSION_SECRET is not configured.");
  }

  const body = toBase64Url(encoder.encode(JSON.stringify(payload)));
  const signature = await crypto.subtle.sign(
    "HMAC",
    await importKey(secret),
    encoder.encode(body)
  );

  return `${body}.${toBase64Url(new Uint8Array(signature))}`;
}

export async function verifySession(
  token: string | undefined | null
): Promise<SessionPayload | null> {
  const secret = getSecret();

  if (!token || !secret) return null;

  const [body, signature] = token.split(".");
  if (!body || !signature) return null;

  try {
    const valid = await crypto.subtle.verify(
      "HMAC",
      await importKey(secret),
      Uint8Array.from(fromBase64Url(signature), (char) => char.charCodeAt(0)),
      encoder.encode(body)
    );

    if (!valid) return null;

    const payload = JSON.parse(
      decoder.decode(
        Uint8Array.from(fromBase64Url(body), (char) => char.charCodeAt(0))
      )
    ) as SessionPayload;

    if (
      typeof payload?.exp !== "number" ||
      payload.exp * 1000 <= Date.now() ||
      typeof payload.email !== "string" ||
      (payload.role !== "super" && payload.role !== "mod")
    ) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

/** Max session age: 7 days. */
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7;
