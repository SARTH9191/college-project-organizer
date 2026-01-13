(function(){
  const containerId = 'toast-container-root';
  function ensureContainer(){
    let el = document.getElementById(containerId);
    if (!el) {
      el = document.createElement('div');
      el.id = containerId;
      el.className = 'toast-container';
      document.body.appendChild(el);
    }
    return el;
  }

  function toast(message, type = 'info', timeout = 3000){
    const root = ensureContainer();
    const t = document.createElement('div');
    t.className = `toast toast-${type}`;
    t.textContent = message;
    root.appendChild(t);
    // Force reflow to trigger transition
    requestAnimationFrame(()=>{
      t.classList.add('show');
    });
    const remove = ()=>{
      t.classList.remove('show');
      t.addEventListener('transitionend', ()=> t.remove(), { once: true });
    };
    setTimeout(remove, timeout);
    return { close: remove };
  }

  window.toast = toast;
})();
