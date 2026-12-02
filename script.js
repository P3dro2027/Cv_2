(() => {
  const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ===== 1. Fondo de partículas ===== */
  function fondo() {
    const lienzo = document.getElementById('fondo');
    if (!lienzo) return;
    const ctx = lienzo.getContext('2d');
    const raton = { x: -999, y: -999 };
    let w, h, puntos = [];

    function medir() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      lienzo.width = w * dpr;
      lienzo.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(80, Math.max(28, (w * h) / 22000)));
      puntos = Array.from({ length: n }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.6 + 0.6,
        verde: Math.random() < 0.7,
      }));
    }

    const color = (verde, a) => (verde ? `rgba(28,255,96,${a})` : `rgba(160,90,255,${a})`);

    function dibujar() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < puntos.length; i++) {
        const p = puntos[i];
        if (!sinMovimiento) {
          const dx = p.x - raton.x, dy = p.y - raton.y;
          const d = Math.hypot(dx, dy);
          if (d < 120 && d > 0) { p.x += (dx / d) * 0.8; p.y += (dy / d) * 0.8; }
          p.x += p.vx; p.y += p.vy;
          if (p.x < -10) p.x = w + 10; else if (p.x > w + 10) p.x = -10;
          if (p.y < -10) p.y = h + 10; else if (p.y > h + 10) p.y = -10;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = color(p.verde, 0.9);
        ctx.fill();
        for (let j = i + 1; j < puntos.length; j++) {
          const q = puntos[j];
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 130) {
            ctx.strokeStyle = color(p.verde, (1 - d / 130) * 0.35);
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
        const dm = Math.hypot(p.x - raton.x, p.y - raton.y);
        if (dm < 160) {
          ctx.strokeStyle = `rgba(200,255,220,${(1 - dm / 160) * 0.5})`;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(raton.x, raton.y); ctx.stroke();
        }
      }
      if (!sinMovimiento) requestAnimationFrame(dibujar);
    }

    window.addEventListener('pointermove', (e) => { raton.x = e.clientX; raton.y = e.clientY; });
    document.addEventListener('pointerleave', () => { raton.x = raton.y = -999; });
    window.addEventListener('resize', medir);
    medir();
    dibujar();
  }

  /* ===== 2. Título que se escribe solo ===== */
  function escribirTitulo() {
    const h1 = document.querySelector('.principal h1');
    if (!h1 || sinMovimiento) return;
    const texto = h1.textContent.trim();
    h1.setAttribute('aria-label', texto);
    h1.innerHTML = '';
    const fantasma = Object.assign(document.createElement('span'), { className: 'fantasma', textContent: texto });
    const tipeo = Object.assign(document.createElement('span'), { className: 'tipeo escribiendo' });
    fantasma.setAttribute('aria-hidden', 'true');
    tipeo.setAttribute('aria-hidden', 'true');
    h1.append(fantasma, tipeo);
    let i = 0;
    setTimeout(function paso() {
      tipeo.textContent = texto.slice(0, ++i);
      if (i < texto.length) setTimeout(paso, 55);
      else setTimeout(() => tipeo.classList.remove('escribiendo'), 1800);
    }, 500);
  }

  /* ===== 3. Barra deslizante en la navegación ===== */
  function navegacion() {
    const nav = document.querySelector('nav');
    if (!nav) return;
    const ind = document.createElement('span');
    ind.className = 'nav-ind';
    nav.appendChild(ind);
    const enlaces = [...nav.querySelectorAll('a')];
    const actual = enlaces.find((a) => a.getAttribute('aria-current') === 'page') || enlaces[0];
    const mover = (a) => {
      ind.style.width = a.offsetWidth + 'px';
      ind.style.transform = `translateX(${a.offsetLeft}px)`;
    };
    enlaces.forEach((a) => {
      a.addEventListener('mouseenter', () => mover(a));
      a.addEventListener('focus', () => mover(a));
      a.addEventListener('mouseleave', () => mover(actual));
      a.addEventListener('blur', () => mover(actual));
    });
    window.addEventListener('resize', () => mover(actual));
    mover(actual);
    requestAnimationFrame(() => requestAnimationFrame(() => ind.classList.add('listo')));
  }

  /* ===== 4. Inclinación 3D de las tarjetas ===== */
  function inclinar() {
    if (sinMovimiento || !matchMedia('(hover: hover)').matches) return;
    document.querySelectorAll('[data-tilt]').forEach((tarjeta) => {
      tarjeta.addEventListener('pointermove', (e) => {
        const r = tarjeta.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        tarjeta.style.setProperty('--ry', (x - 0.5) * 10 + 'deg');
        tarjeta.style.setProperty('--rx', (0.5 - y) * 8 + 'deg');
        tarjeta.style.setProperty('--mx', x * 100 + '%');
        tarjeta.style.setProperty('--my', y * 100 + '%');
      });
      tarjeta.addEventListener('pointerleave', () => {
        tarjeta.style.setProperty('--rx', '0deg');
        tarjeta.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* ===== 5. Botones de lenguajes y herramientas ===== */
  function lenguajes() {
    const botones = [...document.querySelectorAll('.lang')];
    if (!botones.length) return;

    const panelDe = (b) => document.getElementById(b.getAttribute('aria-controls'));

    function cerrar(b) {
      b.setAttribute('aria-expanded', 'false');
      const p = panelDe(b);
      p.classList.remove('abierto');
      p.setAttribute('inert', '');
    }

    function abrir(b) {
      b.setAttribute('aria-expanded', 'true');
      const p = panelDe(b);
      p.classList.add('abierto');
      p.removeAttribute('inert');
      setTimeout(() => {
        const r = p.getBoundingClientRect();
        if (r.bottom > window.innerHeight) p.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 520);
    }

    botones.forEach((b, i) => {
      const p = panelDe(b);
      const color = b.dataset.color;
      b.style.setProperty('--i', i);
      if (color) { b.style.setProperty('--c', color); p.style.setProperty('--c', color); }

      const items = p.querySelectorAll('.links li');
      items.forEach((li, n) => li.style.setProperty('--i', n));
      const cuenta = b.querySelector('.cuenta');
      if (items.length) {
        cuenta.textContent = items.length;
      } else {
        cuenta.remove();
        const aviso = document.createElement('p');
        aviso.className = 'vacio';
        aviso.textContent = 'Aún no hay proyectos aquí.';
        p.querySelector('.panel-caja').appendChild(aviso);
      }

      b.addEventListener('click', () => {
        const abierto = b.getAttribute('aria-expanded') === 'true';
        b.closest('.grupo').querySelectorAll('.lang').forEach((otro) => { if (otro !== b) cerrar(otro); });
        abierto ? cerrar(b) : abrir(b);
      });
    });
  }

  fondo();
  escribirTitulo();
  navegacion();
  inclinar();
  lenguajes();
})();
