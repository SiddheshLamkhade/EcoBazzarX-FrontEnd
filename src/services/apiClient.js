import { authService } from './authService';

const DEFAULT_TIMEOUT = 30000; // 30s

async function apiFetch(input, init = {}) {
  // Ensure headers object exists
  init.headers = init.headers ? { ...init.headers } : {};

  // Attach Authorization header when token available
  const token = authService.getToken();
  if (token) {
    init.headers['Authorization'] = `Bearer ${token}`;
  }

  // Default to JSON when body provided and no content-type
  if (init.body && !init.headers['Content-Type'] && !(init.body instanceof FormData)) {
    init.headers['Content-Type'] = 'application/json';
  }

  // Use fetch with timeout
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT);
  init.signal = controller.signal;

  let resp;
  try {
    resp = await fetch(input, init);
  } finally {
    clearTimeout(id);
  }

  // Try to parse JSON if present
  const contentType = resp.headers.get('content-type') || '';
  let body = null;
  if (contentType.includes('application/json')) {
    try {
      body = await resp.json();
    } catch (e) {
      // ignore JSON parse errors and keep body null
      body = null;
    }
  } else {
    // Not JSON: attempt text for useful error messages
    try {
      body = await resp.text();
    } catch (e) {
      body = null;
    }
  }

  if (!resp.ok) {
    const message = (body && body.message) || body || resp.statusText || 'Request failed';
    const err = new Error(message);
    err.status = resp.status;
    err.body = body;
    throw err;
  }

  return body;
}

export { apiFetch };
