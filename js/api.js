(function(){
  function getToken(){
    try { return localStorage.getItem('token'); } catch { return null; }
  }

  function defaultRedirectForRole(){
    try {
      const role = localStorage.getItem('userType');
      if (role === 'student') return '/login/student.html';
      if (role === 'faculty') return '/login/faculty.html';
      if (role === 'admin') return '/login/admin.html';
    } catch {}
    return '/index.html';
  }

  async function apiFetch(url, options = {}){
    const opts = { ...options };
    opts.headers = new Headers(opts.headers || {});

    // If body is a plain object, send as JSON
    if (opts.body && typeof opts.body === 'object' && !(opts.body instanceof FormData) && !(opts.body instanceof Blob)) {
      if (!opts.headers.has('Content-Type')) opts.headers.set('Content-Type', 'application/json');
      opts.body = JSON.stringify(opts.body);
    }

    // Attach Authorization if token present
    const token = getToken();
    if (token && !opts.headers.has('Authorization')) {
      opts.headers.set('Authorization', 'Bearer ' + token);
    }

    const res = await fetch(url, opts);

    if (res.status === 401) {
      // Auto logout and redirect on 401
      try {
        localStorage.removeItem('token');
        // Preserve knowledge of role for redirect
        const to = defaultRedirectForRole();
        if (window.AuthGuard) AuthGuard.logout(); else window.location.href = to;
      } catch {}
    }

    return res;
  }

  async function apiJSON(url, options = {}){
    const res = await apiFetch(url, options);
    const ct = res.headers.get('content-type') || '';
    const text = await res.text();
    if (!ct.includes('application/json')) {
      const snippet = text ? text.slice(0, 500) : '';
      const err = new Error('Expected JSON response but received different content-type');
      err.response = res; err.body = snippet; throw err;
    }
    const data = text ? JSON.parse(text) : null;
    if (!res.ok) {
      const err = new Error((data && (data.error || data.message)) || ('Request failed with ' + res.status));
      err.response = res; err.data = data; throw err;
    }
    return data;
  }

  window.apiFetch = apiFetch;
  window.apiJSON = apiJSON;
})();
