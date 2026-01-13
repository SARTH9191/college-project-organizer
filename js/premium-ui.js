// Premium UI micro-interactions for all pages
(function(){
  const doc = document;

  // Inject cursor glow
  const glow = doc.createElement('div');
  glow.style.position = 'fixed';
  glow.style.width = '36vmin';
  glow.style.height = '36vmin';
  glow.style.pointerEvents = 'none';
  glow.style.left = '-18vmin';
  glow.style.top = '-18vmin';
  glow.style.borderRadius = '50%';
  glow.style.background = 'radial-gradient(closest-side, rgba(37,177,255,0.20), rgba(0,0,0,0))';
  glow.style.mixBlendMode = 'screen';
  glow.style.filter = 'blur(26px)';
  glow.style.opacity = '0.35';
  glow.style.zIndex = '-1';
  doc.body.appendChild(glow);
  window.addEventListener('pointermove', (e) => {
    const x = e.clientX - glow.offsetWidth / 2;
    const y = e.clientY - glow.offsetHeight / 2;
    glow.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  });

  // Tilt on cards and tables containers
  const tiltables = Array.from(doc.querySelectorAll('.card, .form-section'));
  tiltables.forEach((el) => {
    let bounds = el.getBoundingClientRect();
    const onMove = (e) => {
      const x = e.clientX - bounds.left;
      const y = e.clientY - bounds.top;
      const rx = ((y / bounds.height) - 0.5) * -6;
      const ry = ((x / bounds.width) - 0.5) * 6;
      el.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
    };
    const onEnter = () => { bounds = el.getBoundingClientRect(); el.style.transition = 'transform .08s ease' };
    const onLeave = () => { el.style.transform = ''; el.style.transition = 'transform .18s ease' };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerenter', onEnter);
    el.addEventListener('pointerleave', onLeave);
  });

  // Neon underline activation on nav links
  const navLinks = Array.from(doc.querySelectorAll('.nav-links a'));
  navLinks.forEach((a) => {
    a.addEventListener('focus', () => a.classList.add('active'));
    a.addEventListener('blur', () => a.classList.remove('active'));
  });

  // Button ripple effect
  doc.body.addEventListener('click', (e) => {
    const target = e.target.closest('.btn');
    if (!target) return;
    const rect = target.getBoundingClientRect();
    const circle = document.createElement('span');
    const size = Math.max(rect.width, rect.height);
    circle.style.position = 'absolute';
    circle.style.left = `${e.clientX - rect.left - size/2}px`;
    circle.style.top = `${e.clientY - rect.top - size/2}px`;
    circle.style.width = circle.style.height = `${size}px`;
    circle.style.borderRadius = '50%';
    circle.style.pointerEvents = 'none';
    circle.style.background = 'radial-gradient(circle, rgba(255,255,255,0.25), rgba(0,0,0,0))';
    circle.style.transform = 'scale(0)';
    circle.style.transition = 'transform .5s ease, opacity .5s ease';
    circle.style.opacity = '1';
    circle.className = 'btn__ripple';
    target.style.position = 'relative';
    target.style.overflow = 'hidden';
    target.appendChild(circle);
    requestAnimationFrame(() => circle.style.transform = 'scale(2.2)');
    setTimeout(() => { circle.style.opacity = '0'; setTimeout(()=>circle.remove(), 250); }, 250);
  });
})();
