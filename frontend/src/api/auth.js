let csrf;
export async function authRequest(path, { method = 'GET', body, retry = true, extraHeaders = {} } = {}) {
  const headers = { ...extraHeaders };
  if (method !== 'GET') {
    csrf ??= fetch('/api/auth/csrf', { credentials: 'same-origin' }).then(async response => {
      if (!response.ok) throw new Error('Could not secure the request. Please retry.');
      return (await response.json()).csrfToken;
    }).catch(error => { csrf = undefined; throw error; });
    headers['X-CSRF-Token'] = await csrf;
    headers['Content-Type'] = 'application/json';
  }
  const response = await fetch(`/api${path}`, { method, headers, credentials: 'same-origin', ...(body ? { body: JSON.stringify(body) } : {}) });
  const data = response.status === 204 ? {} : await response.json();
  if (data.error?.code === 'CSRF_FAILED' && retry) {
    csrf = undefined;
    return authRequest(path, { method, body, retry: false, extraHeaders });
  }
  if (!response.ok) {
    const error = new Error(data.error?.message || 'Request failed. Please retry.');
    error.status = response.status;
    error.code = data.error?.code;
    throw error;
  }
  return data;
}
