const root = document.documentElement;
const toggle = document.getElementById('theme');

function setTheme(theme) {
  root.dataset.theme = theme;
  toggle.textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
  try { localStorage.setItem('theme', theme); } catch {}
}
let saved;
try { saved = localStorage.getItem('theme'); } catch {}
setTheme(saved || 'dark');
toggle.addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));

const layers = {
  bronze: 'Bronze: raw data lands as-is from sources such as SQL Server and SAP, ingested with ADF and Auto Loader.',
  silver: 'Silver: data is cleansed, validated and deduplicated, with incremental Delta MERGE (SCD1/SCD2).',
  gold: 'Gold: business-ready fact and dimension tables that serve Power BI reports and DAX measures.'
};
const buttons = document.querySelectorAll('.layer');
const detail = document.getElementById('detail');

function show(key) {
  detail.textContent = layers[key];
  buttons.forEach(b => b.setAttribute('aria-pressed', b.dataset.k === key));
}
buttons.forEach(b => b.addEventListener('click', () => show(b.dataset.k)));
show('bronze');

// Futuristic effects
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const add = (tag, id) => document.body.appendChild(Object.assign(document.createElement(tag), { id }));

  // Skill chips
  document.querySelectorAll('dd').forEach(dd => {
    dd.innerHTML = dd.textContent.split(', ').map(s => `<span>${s}</span>`).join('');
  });

  // Scroll progress
  const bar = add('div', 'progress');
  addEventListener('scroll', () => {
    bar.style.transform = `scaleX(${scrollY / (root.scrollHeight - innerHeight || 1)})`;
  }, { passive: true });

  // Auto-run the pipeline until a layer is clicked
  if (!calm) {
    let i = 0;
    detail.setAttribute('aria-live', 'off');
    const auto = setInterval(() => show(Object.keys(layers)[++i % 3]), 3000);
    buttons.forEach(b => b.addEventListener('click', () => {
      clearInterval(auto);
      detail.setAttribute('aria-live', 'polite');
    }));
  }

  // Count-up stats
  if (!calm) document.querySelectorAll('.stats b').forEach(el => {
    const final = el.textContent;
    let start;
    const step = t => {
      start ??= t;
      const p = Math.min((t - start) / 1500, 1);
      el.textContent = final.replace(/\d+/g, n => Math.round(n * p));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });

  // Data network background, reacts to the mouse
  const canvas = add('canvas', 'net');
  const ctx = canvas.getContext('2d');
  const mouse = { x: -999, y: -999 };
  let dots = [];
  function resize() {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    dots = Array.from({ length: Math.min(90, innerWidth / 16) }, () => ({
      x: Math.random() * innerWidth, y: Math.random() * innerHeight,
      vx: (Math.random() - .5) * .5, vy: (Math.random() - .5) * .5
    }));
  }
  function line(a, b, max) {
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    if (d > max) return;
    ctx.globalAlpha = (1 - d / max) * .5;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = ctx.strokeStyle = getComputedStyle(root).getPropertyValue('--net').trim();
    dots.forEach((d, i) => {
      if (!calm) { d.x += d.vx; d.y += d.vy; }
      if (d.x < 0 || d.x > canvas.width) d.vx *= -1;
      if (d.y < 0 || d.y > canvas.height) d.vy *= -1;
      ctx.globalAlpha = .7;
      ctx.fillRect(d.x - 1, d.y - 1, 2.5, 2.5);
      dots.slice(i + 1).forEach(e => line(d, e, 120));
      line(d, mouse, 180);
    });
    if (!calm) requestAnimationFrame(draw);
  }
  addEventListener('resize', () => { resize(); if (calm) draw(); });
  addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
  toggle.addEventListener('click', () => { if (calm) draw(); });
  resize();
  draw();
})();


// Showpiece effects
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const make = (tag, props) => Object.assign(document.createElement(tag), props);

  // Animated pipeline terminal (illustration only)
  const term = make('div', { className: 'term' });
  term.setAttribute('aria-hidden', 'true');
  const out = make('pre', {});
  term.append(make('div', { textContent: '● ● ●  pipeline_demo.py' }), out);
  document.querySelector('header').append(term);
  const lines = ['$ run medallion_pipeline', '[bronze] ingesting raw files ...... ok',
    '[silver] validating and deduplicating ok', '[gold]   building facts and dims .. ok',
    '[ai]     refreshing RAG index ..... ok', '✔ data ready for analytics and AI'];
  const all = lines.join('\n');
  if (still) out.textContent = all;
  else {
    let i = 0;
    (function type() {
      out.textContent = all.slice(0, ++i) + '▍';
      if (i < all.length) setTimeout(type, all[i - 1] === '\n' ? 450 : 28);
      else setTimeout(() => { i = 0; type(); }, 4000);
    })();
  }

  // Spotlight and 3D tilt on cards
  document.querySelectorAll('article').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      card.style.setProperty('--mx', `${x}px`);
      card.style.setProperty('--my', `${y}px`);
      if (!still) card.style.transform = `perspective(800px) rotateY(${(x / r.width - .5) * 8}deg) rotateX(${(.5 - y / r.height) * 8}deg)`;
    });
    card.addEventListener('mouseleave', () => card.style.transform = '');
  });
  if (still) return;

  // Name decodes on load and on hover
  const name = document.querySelector('h1');
  const real = name.textContent;
  let timer;
  function decode() {
    clearInterval(timer);
    let n = 0;
    timer = setInterval(() => {
      name.textContent = [...real].map((c, i) => i < n || c === ' ' ? c : '01<>/{}#'[Math.random() * 8 | 0]).join('');
      if (n >= real.length) clearInterval(timer);
      n += .5;
    }, 40);
  }
  name.addEventListener('mouseenter', decode);
  decode();

  // Sections slide in
  const io = new IntersectionObserver(list => list.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .1 });
  document.querySelectorAll('section h2, section h3, article, dt, dd').forEach(el => {
    el.classList.add('rv');
    io.observe(el);
  });

  // Click bursts
  addEventListener('click', e => {
    if (!e.detail) return;
    for (let i = 0; i < 12; i++) {
      const s = document.body.appendChild(make('i', { className: 'spark' }));
      s.style.cssText = `left:${e.clientX}px;top:${e.clientY}px`;
      const a = i / 12 * Math.PI * 2;
      s.animate([{ opacity: 1 }, { translate: `${Math.cos(a) * 60}px ${Math.sin(a) * 60}px`, opacity: 0 }], 600).onfinish = () => s.remove();
    }
  });
})();