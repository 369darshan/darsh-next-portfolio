import { NextResponse } from "next/server";

const ALLOWED_LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);
const ALLOWED_LOCAL_IPS = new Set(["127.0.0.1", "::1", "::ffff:127.0.0.1"]);

export function isDevEnvironment(): boolean {
  return process.env.NODE_ENV === "development";
}

function extractHostname(hostHeader: string | null): string | null {
  if (!hostHeader) return null;
  const trimmed = hostHeader.trim().toLowerCase();
  if (trimmed.startsWith("[")) {
    const closeIdx = trimmed.indexOf("]");
    return closeIdx >= 0 ? trimmed.slice(0, closeIdx + 1) : null;
  }
  return trimmed.split(":")[0] || null;
}

export function isLocalRequestHost(hostHeader: string | null): boolean {
  const hostname = extractHostname(hostHeader);
  if (!hostname) return false;
  return ALLOWED_LOCAL_HOSTS.has(hostname);
}

export function areRequestHeadersLocal(headers: {
  get(name: string): string | null;
}): boolean {
  const host = headers.get("host");
  if (!isLocalRequestHost(host)) {
    return false;
  }

  const forwardedHost = headers.get("x-forwarded-host");
  if (forwardedHost && !isLocalRequestHost(forwardedHost)) {
    return false;
  }

  const forwardedFor = headers.get("x-forwarded-for");
  if (forwardedFor) {
    const clientIp = forwardedFor.split(",")[0]?.trim().toLowerCase();
    if (!clientIp || !ALLOWED_LOCAL_IPS.has(clientIp)) {
      return false;
    }
  }

  return true;
}

export function isSameOriginLocalRequest(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (origin) {
    try {
      const parsed = new URL(origin);
      return ALLOWED_LOCAL_HOSTS.has(parsed.hostname.toLowerCase());
    } catch {
      return false;
    }
  }

  const referer = req.headers.get("referer");
  if (referer) {
    try {
      const parsed = new URL(referer);
      return ALLOWED_LOCAL_HOSTS.has(parsed.hostname.toLowerCase());
    } catch {
      return false;
    }
  }

  // Non-browser local callers (e.g. curl in dev) without Origin/Referer
  return true;
}

export function guardAdminApi(req: Request): NextResponse | null {
  if (!isDevEnvironment()) {
    return NextResponse.json({ error: "Not Found" }, { status: 404 });
  }

  if (!areRequestHeadersLocal(req.headers)) {
    return NextResponse.json({ error: "Not Found" }, { status: 404 });
  }

  const method = req.method.toUpperCase();
  if (method !== "GET" && method !== "HEAD" && !isSameOriginLocalRequest(req)) {
    return NextResponse.json(
      { error: "Cross-origin mutation blocked" },
      { status: 403 }
    );
  }

  return null;
}
