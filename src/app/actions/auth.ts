"use server";

import { cookies, headers } from "next/headers";

import {
  SESSION_MAX_AGE,
  signSession,
  type AdminRole,
} from "@/app/lib/session";
import { verifyFirebaseIdToken } from "@/app/lib/firebase-token";

interface FirebaseAccount {
  localId: string;
  email?: string;
  emailVerified?: boolean;
}

interface AdminRecord {
  email?: string;
  role?: string;
}

export type CreateSessionError =
  | "config"
  | "invalid_token"
  | "not_allowed"
  | "unavailable";

export type CreateSessionResult =
  | { ok: true; role: AdminRole }
  | { ok: false; error: CreateSessionError };

type RoleResult =
  | { kind: "ok"; role: AdminRole }
  | { kind: "denied" }
  | { kind: "error"; detail: string };

/**
 * Fallback check used only when local JWT verification cannot run (for
 * example, if Google's certificate endpoint is unreachable). Identity
 * Toolkit requires a web API key without HTTP-referrer restrictions.
 */
async function verifyWithIdentityToolkit(
  idToken: string
): Promise<FirebaseAccount | null> {
  const apiKey = process.env.NEXT_PUBLIC_API_KEY;
  if (!apiKey) return null;

  const response = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
      cache: "no-store",
    }
  );

  const body = await response.text();

  if (!response.ok) {
    console.error(
      `[auth] Identity Toolkit rejected the token (${response.status}): ${body.slice(0, 300)}`
    );
    return null;
  }

  try {
    const data = JSON.parse(body) as { users?: FirebaseAccount[] };
    const account = data.users?.[0];
    return account?.localId && account.email ? account : null;
  } catch {
    return null;
  }
}

async function verifyToken(idToken: string): Promise<FirebaseAccount | null> {
  const projectId = process.env.NEXT_PUBLIC_PROJECT_ID;

  if (!projectId) {
    console.error("[auth] NEXT_PUBLIC_PROJECT_ID is not configured.");
    return null;
  }

  try {
    const verified = await verifyFirebaseIdToken(idToken, projectId);

    return {
      localId: verified.uid,
      email: verified.email,
      emailVerified: verified.emailVerified,
    };
  } catch (error) {
    console.error(
      "[auth] Local ID token verification failed:",
      error instanceof Error ? error.message : error
    );
  }

  const fallback = await verifyWithIdentityToolkit(idToken);

  if (fallback) {
    console.warn(
      "[auth] Session created through the Identity Toolkit fallback. Local JWT verification failed."
    );
  }

  return fallback;
}

/**
 * Reads the allow-list straight from the Realtime Database using the user's
 * own ID token. The role is therefore derived server-side instead of trusting
 * `localStorage`.
 */
async function resolveRole(
  email: string,
  idToken: string
): Promise<RoleResult> {
  const databaseUrl = process.env.NEXT_PUBLIC_DATABASE_URL;

  if (!databaseUrl) {
    return { kind: "error", detail: "NEXT_PUBLIC_DATABASE_URL is not configured." };
  }

  const base = databaseUrl.replace(/\/$/, "");
  const auth = `auth=${encodeURIComponent(idToken)}`;

  const readAdmins = async (url: string) => {
    const response = await fetch(url, { cache: "no-store" });

    if (!response.ok) {
      return {
        ok: false as const,
        detail: `${response.status}: ${(await response.text()).slice(0, 200)}`,
      };
    }

    const data = (await response.json()) as Record<string, AdminRecord> | null;
    return { ok: true as const, data };
  };

  try {
    // Preferred path: the same full read the dashboard already performs.
    let result = await readAdmins(`${base}/admins.json?${auth}`);

    // Some rulesets allow an indexed query but not a full node read. Try the
    // email lookup before declaring the service unavailable.
    if (!result.ok) {
      const lookup = encodeURIComponent(JSON.stringify(email));
      result = await readAdmins(
        `${base}/admins.json?orderBy=${encodeURIComponent(
          JSON.stringify("email")
        )}&equalTo=${lookup}&${auth}`
      );
    }

    if (!result.ok) {
      return { kind: "error", detail: `Realtime Database rejected the read (${result.detail})` };
    }

    if (!result.data) return { kind: "denied" };

    const admin = Object.values(result.data).find(
      (entry) =>
        entry &&
        typeof entry === "object" &&
        typeof entry.email === "string" &&
        entry.email.toLowerCase() === email.toLowerCase()
    );

    if (!admin) return { kind: "denied" };

    return { kind: "ok", role: admin.role === "super" ? "super" : "mod" };
  } catch (error) {
    return {
      kind: "error",
      detail: error instanceof Error ? error.message : "Unknown database error.",
    };
  }
}

const isLocalHost = (host: string) =>
  host.startsWith("localhost") ||
  host.startsWith("127.0.0.1") ||
  host.startsWith("[::1]");

const buildCookieOptions = () => {
  const headerStore = headers();
  const host = headerStore.get("host") ?? "";
  const forwardedProto = headerStore.get("x-forwarded-proto");
  const secure =
    forwardedProto === "https" ||
    (process.env.NODE_ENV === "production" && !isLocalHost(host));

  return {
    httpOnly: true,
    secure,
    sameSite: "lax" as const,
    maxAge: SESSION_MAX_AGE,
    path: "/",
  };
};

export async function createSession(idToken: string): Promise<CreateSessionResult> {
  try {
    if (!process.env.NEXT_PUBLIC_SESSION_SECRET && process.env.NODE_ENV === "production") {
      console.error(
        "[auth] NEXT_PUBLIC_SESSION_SECRET is missing. Set it in the deployment environment."
      );
      return { ok: false, error: "config" };
    }

    const account = await verifyToken(idToken);
    if (!account?.email) return { ok: false, error: "invalid_token" };

    const roleResult = await resolveRole(account.email, idToken);

    if (roleResult.kind === "denied") {
      return { ok: false, error: "not_allowed" };
    }

    if (roleResult.kind === "error") {
      console.error("[auth] Could not resolve the admin role:", roleResult.detail);
      return { ok: false, error: "unavailable" };
    }

    const token = await signSession({
      uid: account.localId,
      email: account.email,
      role: roleResult.role,
      exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE,
    });

    const cookieStore = cookies();
    const options = buildCookieOptions();
    cookieStore.set("admin_token", token, options);
    cookieStore.set("admin_role", roleResult.role, options);

    return { ok: true, role: roleResult.role };
  } catch (error) {
    console.error("[auth] createSession failed", error);
    return { ok: false, error: "unavailable" };
  }
}

export async function deleteSession() {
  const cookieStore = cookies();
  cookieStore.delete("admin_token");
  cookieStore.delete("admin_role");
}
