const maxBodyBytes = 12000;

export function jsonResponse(statusCode, payload, headers = {}) {
  return {
    statusCode,
    headers: {
      "Cache-Control": "no-store",
      "Content-Type": "application/json; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      ...headers
    },
    body: JSON.stringify(payload)
  };
}

export function parseJsonBody(event) {
  const body = event.isBase64Encoded
    ? Buffer.from(event.body || "", "base64").toString("utf8")
    : event.body || "";
  if (Buffer.byteLength(body) > maxBodyBytes) {
    throw Object.assign(new Error("Request is too large."), { status: 413 });
  }
  try {
    return JSON.parse(body);
  } catch {
    throw Object.assign(new Error("Please submit a valid request."), { status: 400 });
  }
}

export function allowRequest(event, requestCounts, limit) {
  const address = event.headers?.["x-nf-client-connection-ip"] || "unknown";
  const now = Date.now();
  const current = requestCounts.get(address);
  if (!current || now - current.startedAt >= 60000) {
    requestCounts.set(address, { startedAt: now, count: 1 });
    return true;
  }
  if (current.count >= limit) return false;
  current.count += 1;
  return true;
}

export async function fetchJson(url, payload, headers, timeoutMs) {
  const response = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(timeoutMs)
  });
  let result;
  try {
    result = await response.json();
  } catch {
    result = {};
  }
  return { response, result };
}
