(function(){
  const nav = document.querySelector('nav .nav-links');
  if (!nav) return;

  const getToken = () => {
    try { return localStorage.getItem('token'); } catch { return null; }
  };
  const getLSRole = () => {
    try { return localStorage.getItem('userType'); } catch { return null; }
  };
  const getLSEmail = () => {
    try { return localStorage.getItem('userEmail'); } catch { return null; }
  };
  const getLSName = () => {
    try { const u = localStorage.getItem('user'); return u ? (JSON.parse(u).name || '') : ''; } catch { return ''; }
  };
  const li = document.createElement('li');
  li.className = 'profile-menu';
  li.style.marginLeft = 'auto';
  li.style.position = 'relative';

  function dropdown(itemsHtml) {
    return `
      <button class="profile-trigger btn btn-sm" aria-haspopup="true" aria-expanded="false"></button>
      <div class="profile-dropdown" role="menu">
        ${itemsHtml}
      </div>
    `;
  }

  async function loadProfile(){
    const t = getToken();
    if (!t) return null;
    try {
      const res = await fetch('/api/auth/profile', { headers: { Authorization: 'Bearer ' + t }});
      if (!res.ok) return null;
      return await res.json();
    } catch { return null; }
  }

  function setTriggerText(text){
    const btn = li.querySelector('.profile-trigger');
    if (btn) btn.textContent = text;
  }

  function closeOnOutsideClick(){
    document.addEventListener('click', (e)=>{
      if (!li.contains(e.target)) li.classList.remove('open');
    });
  }

  function wireInteractions(){
    const btn = li.querySelector('.profile-trigger');
    if (!btn) return;
    btn.addEventListener('click', ()=>{
      li.classList.toggle('open');
    });
  }

  function renderGuest(){
    li.innerHTML = dropdown(`
      <div class="profile-info">
        <div class="profile-name">Guest / Public</div>
        <div class="profile-email muted">Not signed in</div>
      </div>
      <div class="divider"></div>
      <a class="dropdown-item" href="/login/student.html">Student Login</a>
      <a class="dropdown-item" href="/login/faculty.html">Faculty Login</a>
      <a class="dropdown-item" href="/login/admin.html">Admin Login</a>
      <div class="divider"></div>
      <a class="dropdown-item" href="/login/student-register.html">Student Register</a>
    `);
    setTriggerText('Guest');
    wireInteractions();
    closeOnOutsideClick();
  }

  function dashFor(role){
    if (role === 'student') return '/students/my_projects.html';
    if (role === 'faculty') return '/faculty/review_projects.html';
    if (role === 'admin') return '/admin/manage_faculty.html';
    return '/';
  }

  function renderUser(user){
    const role = getLSRole() || user?.role || user?.type || 'user';
    const name = user?.name || user?.username || getLSName() || '';
    const email = user?.email || getLSEmail() || '';
    li.innerHTML = dropdown(`
      <div class="profile-info">
        <div class="profile-name">${name || email || 'User'}</div>
        <div class="profile-email muted">${role}</div>
      </div>
      <div class="divider"></div>
      <a class="dropdown-item" href="${dashFor(role)}">Dashboard</a>
      <button class="dropdown-item" id="logoutBtn" type="button">Logout</button>
    `);
    setTriggerText(name || email || 'User');
    wireInteractions();
    closeOnOutsideClick();
    const logoutBtn = li.querySelector('#logoutBtn');
    if (logoutBtn) logoutBtn.addEventListener('click', ()=>{
      if (window.AuthGuard) return AuthGuard.logout();
      localStorage.removeItem('token');
      localStorage.removeItem('userType');
      localStorage.removeItem('userEmail');
      window.location.href = '/index.html';
    });
  }

  // Initial render placeholder while fetching
  li.innerHTML = '<button class="profile-trigger btn btn-sm">...</button>';
  nav.appendChild(li);

  loadProfile().then(user => {
    if (user) return renderUser(user);
    // Fallback: if token exists but profile fetch failed, try to render from LS
    if (getToken() && (getLSRole() || getLSEmail() || getLSName())) {
      return renderUser({ name: getLSName(), email: getLSEmail(), type: getLSRole() });
    }
    return renderGuest();
  });
})();
