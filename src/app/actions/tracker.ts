"use server";

/**
 * Public "view" counter for the portfolio project itself.
 *
 * This runs on the server through the Realtime Database REST API instead of
 * the client SDK. Importing `firebase/app` in a server action booted the whole
 * browser-oriented SDK in Node (IndexedDB heartbeat logs, analytics shims and
 * a per-request app instance) for a single counter write.
 */

const TARGET_PROJECT_TITLE = "DRYPZZ DEV (v5)";

interface ProjectRecord {
  title?: string;
}

async function incrementViews(baseUrl: string, projectId: string): Promise<boolean> {
  const viewUrl = `${baseUrl}/projects/${projectId}/views.json`;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const currentResponse = await fetch(viewUrl, {
      headers: { "X-Firebase-ETag": "true" },
      cache: "no-store",
    });

    if (!currentResponse.ok) return false;

    const current = (await currentResponse.json()) as number | null;
    const etag = currentResponse.headers.get("etag");
    const next = (typeof current === "number" ? current : 0) + 1;

    const writeResponse = await fetch(viewUrl, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        ...(etag ? { "if-match": etag } : {}),
      },
      body: JSON.stringify(next),
      cache: "no-store",
    });

    if (writeResponse.ok) return true;

    // 412 = somebody else incremented in the meantime; read again and retry.
    if (writeResponse.status !== 412) return false;
  }

  return false;
}

export async function incrementViewAction() {
  const databaseUrl = process.env.NEXT_PUBLIC_DATABASE_URL;

  if (!databaseUrl) {
    return { success: false, reason: "not-configured" } as const;
  }

  try {
    const baseUrl = databaseUrl.replace(/\/$/, "");
    const response = await fetch(`${baseUrl}/projects.json`, { cache: "no-store" });

    if (!response.ok) {
      return { success: false, reason: "unavailable" } as const;
    }

    const data = (await response.json()) as Record<string, ProjectRecord> | null;

    const entry = Object.entries(data ?? {}).find(
      ([, project]) => project?.title === TARGET_PROJECT_TITLE
    );

    if (!entry) {
      return { success: false, reason: "not-found" } as const;
    }

    const success = await incrementViews(baseUrl, entry[0]);

    return success
      ? ({ success: true } as const)
      : ({ success: false, reason: "write-failed" } as const);
  } catch {
    // Analytics must never surface an error to the visitor.
    return { success: false, reason: "unavailable" } as const;
  }
}
