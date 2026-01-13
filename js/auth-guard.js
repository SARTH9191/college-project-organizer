// Simple client-side auth guard and role-based visibility controller
// Rules:
// - Pages under /students/ require student
// - Pages under /faculty/ require faculty
// - Login pages redirect to respective dashboard if already logged-in
// - Public pages are accessible to all

(function () {
  const LS = window.localStorage;

  function getToken() {
    return LS.getItem('token');
  }

  function getUserType() {
    const stored = LS.getItem('userType');
    if (stored) return stored;
    // If not in LS, try to parse role from JWT payload (base64url)
    const t = getToken();
    if (!t) return null;
    try {
      const parts = t.split('.');
      if (parts.length < 2) return null;
      const payload = JSON.parse(decodeURIComponent(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')).split('').map(function(c){return '%'+('00'+c.charCodeAt(0).toString(16)).slice(-2)}).join('')));
      const role = payload.role || payload.type || null;
      if (role) {
        try { LS.setItem('userType', role); } catch(e) {}
      }
      return role;
    } catch (e) {
      return null;
    }
  }

  function redirect(url) {
    if (window.location.href !== url) window.location.href = url;
  }

  function isLoggedIn() {
    return !!getToken();
  }

  function enforceByPath() {
    const path = window.location.pathname;
    const userType = getUserType();
    const loggedIn = isLoggedIn();

    // If already logged in, keep them away from the wrong login pages
    if (path.startsWith('/login/')) {
      if (loggedIn && userType === 'student') return redirect('/students/my_projects.html');
      if (loggedIn && userType === 'faculty') return redirect('/faculty/review_projects.html');
      if (loggedIn && userType === 'admin') return redirect('/public/view_projects.html');
      return; // allow login pages
    }

    // Students area
    if (path.startsWith('/students/')) {
      if (!loggedIn) return redirect('/login/student.html');
      if (userType !== 'student') return redirect('/login/student.html');
      return;
    }

    // Faculty area
    if (path.startsWith('/faculty/')) {
      if (!loggedIn) return redirect('/login/faculty.html');
      if (userType !== 'faculty') return redirect('/login/faculty.html');
      return;
    }

    // Admin area (if added later)
    if (path.startsWith('/admin/')) {
      if (!loggedIn) return redirect('/login/admin.html');
      if (userType !== 'admin') return redirect('/login/admin.html');
      return;
    }
  }

  function applyRoleVisibility() {
    const userType = getUserType();
    // Hide/show elements with data-visible-for="role1,role2"
    document.querySelectorAll('[data-visible-for]')?.forEach(el => {
      const roles = (el.getAttribute('data-visible-for') || '').split(',').map(s => s.trim());
      if (!roles.length) return;
      if (!userType || !roles.includes(userType)) {
        el.style.display = 'none';
      }
    });
  }

  // Expose a small API if needed by pages
  window.AuthGuard = {
    getToken,
    getUserType,
    isLoggedIn,
    enforceByPath,
    applyRoleVisibility,
    logout: function () {
      localStorage.removeItem('token');
      localStorage.removeItem('userType');
      localStorage.removeItem('userEmail');
      redirect('/index.html');
    }
  };

  // Run immediately
  try {
    enforceByPath();
    applyRoleVisibility();
  } catch (e) {
    // Non-fatal; don't block page load
    console.warn('AuthGuard warning:', e);
  }
})();
