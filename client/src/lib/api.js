const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api";

export async function apiRequest(path, options = {}) {
  const { headers: optionHeaders = {}, ...restOptions } = options;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...restOptions,
    headers: {
      "Content-Type": "application/json",
      ...optionHeaders,
    },
  });

  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const payload = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    if (isJson) {
      throw new Error(payload.error || "Request failed");
    }

    const fallbackMessage =
      typeof payload === "string" && payload.trim().length > 0
        ? payload.slice(0, 180)
        : response.statusText || "Request failed";

    throw new Error(`HTTP ${response.status}: ${fallbackMessage}`);
  }

  return payload;
}

export { API_BASE_URL };
