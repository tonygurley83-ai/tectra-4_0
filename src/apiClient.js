/**
 * apiClient — thin fetch wrapper that attaches the stored JWT as a
 * Bearer token on every request and throws on non-2xx responses.
 *
 * Usage:
 *   const data = await apiClient('/auth/projects');
 *   const project = await apiClient('/auth/projects', {
 *     method: 'POST',
 *     body: JSON.stringify({ name: 'My Project' }),
 *   });
 */

async function apiClient(path, options = {}) {
  const token = localStorage.getItem('jwt');

  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers['Authorization'] = 'Bearer ' + token;
  }

  const response = await fetch(path, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let message = response.statusText;
    try {
      const body = await response.json();
      message = body.error || body.message || message;
    } catch (_) {
      // ignore parse errors — keep the statusText message
    }
    const err = new Error(message);
    err.status = response.status;
    throw err;
  }

  // 204 No Content — return null instead of trying to parse an empty body
  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export default apiClient;
