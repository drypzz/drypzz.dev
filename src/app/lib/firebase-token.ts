import { createPublicKey, verify as verifySignature } from "node:crypto";

/**
 * Server-side Firebase ID token verification.
 *
 * We validate the RS256 signature locally against Google's public
 * certificates instead of calling Identity Toolkit with the web API key.
 * That keeps login working even when the API key is restricted to HTTP
 * referrers (browser-only), which is the common production setup.
 *
 * This module imports Node's crypto and must only be used from server
 * actions/routes, never from Edge middleware.
 */

export interface VerifiedFirebaseUser {
  uid: string;
  email: string;
  emailVerified: boolean;
}

interface JwtHeader {
  alg?: string;
  kid?: string;
  typ?: string;
}

interface JwtPayload {
  sub?: string;
  user_id?: string;
  email?: string;
  email_verified?: boolean;
  aud?: string;
  iss?: string;
  exp?: number;
  iat?: number;
  auth_time?: number;
}

interface CertCache {
  certs: Record<string, string>;
  expiresAt: number;
}

const CERT_URL =
  "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com";

let certCache: CertCache | null = null;

const decodeSegment = (segment: string) =>
  Buffer.from(segment.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString(
    "utf8"
  );

async function getGoogleCerts(forceRefresh = false): Promise<Record<string, string>> {
  if (!forceRefresh && certCache && certCache.expiresAt > Date.now()) {
    return certCache.certs;
  }

  const response = await fetch(CERT_URL, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Unable to fetch Google certificates (${response.status}).`);
  }

  const certs = (await response.json()) as Record<string, string>;
  const maxAge = Number(
    /max-age=(\d+)/.exec(response.headers.get("cache-control") ?? "")?.[1]
  );

  certCache = {
    certs,
    expiresAt: Date.now() + (Number.isFinite(maxAge) && maxAge > 0 ? maxAge : 3600) * 1000,
  };

  return certs;
}

export async function verifyFirebaseIdToken(
  idToken: string,
  projectId: string
): Promise<VerifiedFirebaseUser> {
  if (!idToken || !projectId) {
    throw new Error("Missing token or project id.");
  }

  const parts = idToken.split(".");
  if (parts.length !== 3) {
    throw new Error("Malformed ID token.");
  }

  const [rawHeader, rawPayload, rawSignature] = parts;

  let header: JwtHeader;
  let payload: JwtPayload;

  try {
    header = JSON.parse(decodeSegment(rawHeader)) as JwtHeader;
    payload = JSON.parse(decodeSegment(rawPayload)) as JwtPayload;
  } catch {
    throw new Error("Invalid token payload.");
  }

  if (header.alg !== "RS256" || !header.kid) {
    throw new Error("Unsupported token algorithm.");
  }

  if (payload.aud !== projectId) {
    throw new Error("Token audience does not match this project.");
  }

  if (payload.iss !== `https://securetoken.google.com/${projectId}`) {
    throw new Error("Token issuer is invalid.");
  }

  const now = Math.floor(Date.now() / 1000);

  if (typeof payload.exp !== "number" || payload.exp <= now) {
    throw new Error("Token has expired.");
  }

  if (typeof payload.iat !== "number" || payload.iat > now + 60) {
    throw new Error("Token issued in the future.");
  }

  const uid = payload.sub || payload.user_id;
  if (typeof uid !== "string" || uid.length === 0) {
    throw new Error("Token has no subject.");
  }

  let certs = await getGoogleCerts();
  let certificate = certs[header.kid];

  // Google rotates signing keys; an unknown kid may simply mean our cache is
  // stale, so refresh once before failing the login.
  if (!certificate) {
    certs = await getGoogleCerts(true);
    certificate = certs[header.kid];
  }

  if (!certificate) {
    throw new Error("Unknown token signing key.");
  }

  const publicKey = createPublicKey(certificate);
  const valid = verifySignature(
    "RSA-SHA256",
    Uint8Array.from(Buffer.from(`${rawHeader}.${rawPayload}`)),
    publicKey,
    Uint8Array.from(
      Buffer.from(rawSignature.replace(/-/g, "+").replace(/_/g, "/"), "base64")
    )
  );

  if (!valid) {
    throw new Error("Token signature is invalid.");
  }

  if (typeof payload.email !== "string" || !payload.email.includes("@")) {
    throw new Error("Token has no email claim.");
  }

  return {
    uid,
    email: payload.email,
    emailVerified: payload.email_verified === true,
  };
}
