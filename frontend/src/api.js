const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export async function apiRequest(path, options = {}) {
    const token = sessionStorage.getItem("billSnapAccessToken");
    const headers = {
        ...options.headers,
    };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  // JSON requests need this header.
  // FormData requests set their own content type.
  if (options.body && !(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  // DELETE requests may return 204 with no response body.
  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.detail || "Something went wrong. Please try again."
    );
  }

  return data;
}