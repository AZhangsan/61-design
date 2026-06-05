const Dialog = (() => {
  let overlay, box, icon, text, closeBtn;
  let onClose = null;

  function init() {
    overlay = document.getElementById('dialog-overlay');
    box = document.getElementById('dialog-box');
    icon = document.getElementById('dialog-icon');
    text = document.getElementById('dialog-text');
    closeBtn = document.getElementById('dialog-close');

    closeBtn.addEventListener('click', hide);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) hide();
    });
  }

  function show(hotspot, callback) {
    icon.textContent = hotspot.icon;
    text.textContent = hotspot.blessing;
    overlay.classList.remove('hidden');
    onClose = callback;
    spawnParticles();
  }

  function hide() {
    overlay.classList.add('hidden');
    if (onClose) {
      onClose();
      onClose = null;
    }
  }

  function spawnParticles() {
    const particles = ['⭐', '💖', '✨', '🌟', '💝', '🎉', '🎈'];
    for (let i = 0; i < 12; i++) {
      const p = document.createElement('div');
      p.className = 'particle';
      p.textContent = particles[Math.floor(Math.random() * particles.length)];
      p.style.left = (30 + Math.random() * 40) + '%';
      p.style.top = (30 + Math.random() * 30) + '%';
      p.style.animationDelay = (Math.random() * 0.5) + 's';
      box.appendChild(p);
      setTimeout(() => p.remove(), 2000);
    }
  }

  return { init, show };
})();
