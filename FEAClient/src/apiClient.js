export default async function apiClient(path, options = {}) {
  const token = localStorage.getItem("jwt");

  const response = await fetch(path, {
    ...options,

    headers: {
      "Content-Type": "application/json",

      ...(token
        ? {
            Authorization: `Bearer ${token}`
          }
        : {}),

      ...(options.headers ?? {})
    }
  });

  if (response.status === 401) {
    localStorage.removeItem("jwt");
    throw new Error("Authentication expired");
  }

  if (!response.ok) {
    const responseText = await response.text();

    throw new Error(
      `HTTP ${response.status}: ${responseText}`
    );
  }

  if (response.status === 204) {
    return null;
  }

  const contentType =
    response.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    return response.json();
  }

  return response.text();
}
