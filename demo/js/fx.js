/* Motion and depth layer: a 3D hero city (three.js, loaded lazily), reveal on scroll,
   card tilt, count-up numbers. Everything here is optional: without WebGL or three.js the
   SVG skyline stays, and under prefers-reduced-motion nothing moves. */
{
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  const FINE = matchMedia('(hover: hover) and (pointer: fine)');
  const app = document.getElementById('app');
  const BN = '০১২৩৪৫৬৭৮৯';
  const toL = s => s.replace(/[০-৯]/g, d => BN.indexOf(d));
  const toB = s => s.replace(/[0-9]/g, d => BN[d]);
  const ease = k => 1 - (1 - k) ** 3;

  /* ---------- count-up ---------- */
  function countUp(el) {
    const txt = el.textContent, m = toL(txt).match(/\d[\d,]*(?:\.(\d+))?/);
    if (!m) return;
    const raw = m[0], val = parseFloat(raw.replace(/,/g, '')), dec = m[1] ? m[1].length : 0;
    if (!(val > 0) || (!dec && !raw.includes(',') && val >= 1900 && val <= 2100)) return; // years stay put
    const pre = txt.slice(0, m.index), post = txt.slice(m.index + raw.length);
    const bng = /[০-৯]/.test(txt), comma = raw.includes(',');
    const fmt = v => { const s = comma ? v.toLocaleString('en-IN', { minimumFractionDigits: dec, maximumFractionDigits: dec }) : v.toFixed(dec); return bng ? toB(s) : s; };
    const t0 = performance.now(), dur = 1100;
    const step = now => {
      if (!el.isConnected) return;
      const k = Math.min(1, (now - t0) / dur), v = val * ease(k);
      el.textContent = k < 1 ? pre + fmt(dec ? v : Math.round(v)) + post : txt;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ---------- reveal on scroll ---------- */
  const seen = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, d = parseInt(el.style.getPropertyValue('--d')) || 0;
    el.classList.add('in'); seen.unobserve(el);
    setTimeout(() => { el.classList.remove('rv', 'in'); el.style.removeProperty('--d'); }, 750 + d);
  }), { rootMargin: '0px 0px -6% 0px' });
  function reveal(list) {
    let i = 0;
    list.forEach(el => {
      if (el.classList.contains('rv')) return;
      el.classList.add('rv'); el.style.setProperty('--d', Math.min(i++, 8) * 60 + 'ms'); seen.observe(el);
    });
  }

  /* ---------- tilt + glare on cards ---------- */
  const TILT = '.lst, .kpi, .gallery';
  let tEl = null;
  const untilt = () => { if (tEl) { tEl.classList.remove('tilting'); tEl.style.transform = ''; tEl = null; } };
  let px = 0, py = 0;
  document.addEventListener('pointermove', e => {
    px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1;
    if (RM.matches || !FINE.matches) return;
    const hero = app.querySelector('.hero');
    if (hero) { hero.style.setProperty('--px', px.toFixed(3)); hero.style.setProperty('--py', py.toFixed(3)); }
    const el = e.target.closest ? e.target.closest(TILT) : null;
    if (el !== tEl) untilt();
    if (!el) return;
    tEl = el;
    const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    el.classList.add('tilting');
    el.style.transform = `perspective(900px) rotateX(${((0.5 - y) * 7).toFixed(2)}deg) rotateY(${((x - 0.5) * 9).toFixed(2)}deg) translateY(-4px)`;
    el.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
  }, { passive: true });
  document.addEventListener('pointerout', e => { if (!e.relatedTarget) untilt(); });

  /* ---------- glass top bar once scrolled ---------- */
  const bar = document.querySelector('.top');
  const onScroll = () => bar.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- 3D city ---------- */
  let city = null, cityState = 'idle';
  const webgl = () => { try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; } };
  function mountCity() {
    const host = app.querySelector('.hero-art');
    if (!host) return;
    if (city) {
      if (city.canvas.parentNode !== host) { host.prepend(city.canvas); host.classList.add('is3d'); city.resize(); city.wake(); }
      return;
    }
    if (cityState !== 'idle' || !webgl()) return;
    cityState = 'loading';
    window.loadThree().then(T => {
      try { city = makeCity(T); cityState = 'ready'; mountCity(); }
      catch (err) { cityState = 'failed'; console.warn('3D hero off:', err); }
    }, () => { cityState = 'failed'; });
  }

  function makeCity(THREE) {
    const canvas = document.createElement('canvas');
    canvas.className = 'city'; canvas.setAttribute('aria-hidden', 'true');
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, innerWidth < 600 ? 1.5 : 1.75));
    renderer.outputEncoding = THREE.sRGBEncoding;
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x0d1a33, 20, 46);
    const cam = new THREE.PerspectiveCamera(34, 1, 0.1, 120);
    scene.add(new THREE.HemisphereLight(0xbfe6ff, 0x0b1830, 0.75));
    const sun = new THREE.DirectionalLight(0xffe0a6, 1.05); sun.position.set(-8, 14, 6); scene.add(sun);
    const rim = new THREE.DirectionalLight(0x3cc2ae, 0.6); rim.position.set(9, 5, -8); scene.add(rim);

    let seed = 11;
    const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;

    // island, roads
    const ground = new THREE.Mesh(new THREE.CylinderGeometry(9.6, 10.2, 0.6, 72), new THREE.MeshStandardMaterial({ color: 0x0f2340, roughness: 0.95 }));
    ground.position.y = -0.3; scene.add(ground);
    const roadMat = new THREE.MeshBasicMaterial({ color: 0xe8b03f, transparent: true, opacity: 0.4 });
    [-1.95, 1.95].forEach(p => {
      const a = new THREE.Mesh(new THREE.PlaneGeometry(18.4, 0.07), roadMat);
      a.rotation.x = -Math.PI / 2; a.position.set(0, 0.012, p); scene.add(a);
      const b = a.clone(); b.rotation.z = Math.PI / 2; b.position.set(p, 0.013, 0); scene.add(b);
    });

    // window textures: colour map + glow map
    const facade = (lit, glow) => {
      const W = 64, H = 256, c = document.createElement('canvas'), e = document.createElement('canvas');
      c.width = e.width = W; c.height = e.height = H;
      const g = c.getContext('2d'), ge = e.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); ge.fillStyle = '#000'; ge.fillRect(0, 0, W, H);
      for (let y = 8; y < H - 6; y += 16) for (let x = 6; x < W - 6; x += 15) {
        const on = rnd() < lit;
        g.fillStyle = on ? '#fff1c2' : '#2a3a55'; g.fillRect(x, y, 9, 9);
        if (on) { ge.fillStyle = glow; ge.fillRect(x, y, 9, 9); }
      }
      return [c, e].map(cv => { const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding; return t; });
    };
    const variants = [facade(0.35, '#ffd27a'), facade(0.22, '#ffcf70'), facade(0.5, '#ffe0a0')];
    const roof = new THREE.MeshStandardMaterial({ color: 0x223a5e, roughness: 0.8 });
    const hues = [0x2c4a74, 0x34557f, 0x3d5f86, 0x2a4366, 0x46678c];
    const blds = [];
    const building = (x, z, w, d, h, color, tex, glowI) => {
      const map = tex[0].clone(), em = tex[1].clone();
      map.needsUpdate = em.needsUpdate = true;
      map.repeat.set(w, h * 0.2); em.repeat.copy(map.repeat);
      const side = new THREE.MeshStandardMaterial({ color, map, emissive: 0xffffff, emissiveMap: em, emissiveIntensity: glowI, roughness: 0.7, metalness: 0.1 });
      const geo = new THREE.BoxGeometry(w, h, d); geo.translate(0, h / 2, 0);
      const mesh = new THREE.Mesh(geo, [side, side, roof, roof, side, side]);
      mesh.position.set(x, 0, z); mesh.scale.y = 0.001; scene.add(mesh);
      const b = { mesh, side, h, base: glowI, delay: Math.hypot(x, z) * 0.09, hover: 0 };
      blds.push(b); return b;
    };
    const P = [-4.6, -3.3, -0.65, 0.65, 3.3, 4.6];
    P.forEach(x => P.forEach(z => {
      if (Math.abs(x) < 1 && Math.abs(z) < 1) return;
      const dist = Math.hypot(x, z);
      if (dist > 8.2) return;
      const h = 0.9 + rnd() * 2.6 + Math.max(0, 6 - dist) * 0.35;
      building(x, z, 0.95 + rnd() * 0.15, 0.95 + rnd() * 0.15, h, hues[Math.floor(rnd() * hues.length)], variants[Math.floor(rnd() * 3)], 0.85);
    }));
    building(0, 0, 1.55, 1.55, 6.2, 0x1b8f80, facade(0.6, '#7ff3df'), 1);

    // the verified seal over the middle tower
    const sc = document.createElement('canvas'); sc.width = sc.height = 256;
    const g = sc.getContext('2d');
    g.fillStyle = '#167a6e'; g.beginPath(); g.arc(128, 128, 108, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#e8b03f'; g.lineWidth = 8; g.setLineDash([14, 12]); g.beginPath(); g.arc(128, 128, 118, 0, Math.PI * 2); g.stroke();
    g.setLineDash([]); g.strokeStyle = '#fff'; g.lineWidth = 26; g.lineCap = g.lineJoin = 'round';
    g.beginPath(); g.moveTo(78, 130); g.lineTo(112, 164); g.lineTo(180, 94); g.stroke();
    const sealTex = new THREE.CanvasTexture(sc); sealTex.encoding = THREE.sRGBEncoding;
    const seal = new THREE.Sprite(new THREE.SpriteMaterial({ map: sealTex, transparent: true, depthWrite: false }));
    seal.position.set(0, 7.7, 0); scene.add(seal);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.045, 12, 80), new THREE.MeshBasicMaterial({ color: 0x3cc2ae, transparent: true, opacity: 0.9 }));
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.02, 8, 80), new THREE.MeshBasicMaterial({ color: 0xe8b03f, transparent: true, opacity: 0.7 }));
    ring.position.copy(seal.position); ring2.position.copy(seal.position); scene.add(ring, ring2);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.75, 1.3, 32, 1, true),
      new THREE.MeshBasicMaterial({ color: 0x3cc2ae, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    beam.position.set(0, 6.85, 0); scene.add(beam);
    const glow = new THREE.PointLight(0x3cc2ae, 1.4, 9); glow.position.set(0, 6.8, 0); scene.add(glow);

    // amber pins: flats free right now
    const pinMat = new THREE.MeshStandardMaterial({ color: 0xe8b03f, emissive: 0xe8b03f, emissiveIntensity: 0.6, roughness: 0.4 });
    const pins = [3, 9, 14, 20, 26].filter(i => blds[i]).map((i, k) => {
      const b = blds[i], grp = new THREE.Group();
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 14), pinMat); head.position.y = 0.32;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.34, 16), pinMat); tip.rotation.x = Math.PI; tip.position.y = 0.08;
      grp.add(head, tip); grp.position.set(b.mesh.position.x, b.h + 0.35, b.mesh.position.z);
      grp.userData = { y: b.h + 0.35, k }; grp.visible = false; scene.add(grp); return grp;
    });

    // drifting light motes
    const N = 170, pos = new Float32Array(N * 3), spd = [];
    for (let i = 0; i < N; i++) { pos[i * 3] = (rnd() - 0.5) * 18; pos[i * 3 + 1] = rnd() * 9; pos[i * 3 + 2] = (rnd() - 0.5) * 18; spd.push(0.15 + rnd() * 0.35); }
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    scene.add(new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xffd98a, size: 0.07, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false })));

    // pointer: hover a building to light it
    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(9, 9), meshes = blds.map(b => b.mesh);
    canvas.addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); });
    canvas.addEventListener('pointerleave', () => ndc.set(9, 9));

    let raf = 0, visible = true, born = null, last = 0, ax = 0, ay = 0, far = 1;
    const t0 = performance.now();
    function frame(now) {
      raf = 0;
      if (!canvas.isConnected || document.hidden || !visible) return;
      const t = (now - t0) / 1000, dt = Math.min(0.05, t - last); last = t;
      if (born === null) born = RM.matches ? t - 10 : t;
      const age = t - born, still = RM.matches;
      ray.setFromCamera(ndc, cam);
      const hit = ray.intersectObjects(meshes, false)[0];
      blds.forEach(b => {
        b.hover += ((hit && hit.object === b.mesh ? 1 : 0) - b.hover) * 0.12;
        const k = Math.min(1, Math.max(0, (age - b.delay) / 0.9));
        b.mesh.scale.y = Math.max(0.001, ease(k)) * (1 + b.hover * 0.06);
        b.side.emissiveIntensity = b.base + b.hover * 0.9;
      });
      const k2 = Math.min(1, Math.max(0, (age - 1.1) / 0.6)), top = 7.7 + (still ? 0 : Math.sin(t * 1.6) * 0.12);
      seal.scale.setScalar(1.7 * ease(k2) + 0.001); seal.position.y = ring.position.y = ring2.position.y = top;
      ring.scale.setScalar(ease(k2) + 0.001); ring2.scale.setScalar(ease(k2) + 0.001); beam.scale.set(1, ease(k2) + 0.001, 1);
      ring.rotation.set(Math.PI / 2 + Math.sin(t * 0.8) * 0.35, t * 0.9, 0);
      ring2.rotation.set(Math.PI / 2 - Math.sin(t * 0.6) * 0.3, 0, -t * 0.6);
      glow.intensity = 1.2 + Math.sin(t * 2) * 0.4;
      pins.forEach(p => { const u = p.userData; p.visible = age > 1.5 + u.k * 0.15; p.position.y = u.y + (still ? 0 : Math.abs(Math.sin(t * 2 + u.k)) * 0.25); p.rotation.y = t; });
      if (!still) for (let i = 0; i < N; i++) { pos[i * 3 + 1] += spd[i] * dt; if (pos[i * 3 + 1] > 9) pos[i * 3 + 1] = 0; }
      pg.attributes.position.needsUpdate = true;
      ax += (px * 0.35 - ax) * 0.05; ay += (py - ay) * 0.05;
      const a = (still ? 0.6 : 0.6 + t * 0.07) + ax, R = 21.5 * far;
      cam.position.set(Math.sin(a) * R, 9.6 - ay * 1.4, Math.cos(a) * R);
      cam.lookAt(0, 2.4, 0);
      renderer.render(scene, cam);
      if (!still || age < 2.5) raf = requestAnimationFrame(frame);
    }
    const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const resize = () => {
      const h = canvas.parentNode; if (!h) return;
      const w = h.clientWidth, ht = h.clientHeight; if (!w || !ht) return;
      renderer.setSize(w, ht, false); cam.aspect = w / ht; cam.updateProjectionMatrix();
      far = Math.max(1, 1.15 / cam.aspect);
      wake();
    };
    const sizer = new ResizeObserver(resize); sizer.observe(canvas);
    const onScreen = new IntersectionObserver(es => { visible = es[0].isIntersecting; wake(); }); onScreen.observe(canvas);
    document.addEventListener('visibilitychange', wake);
    return { canvas, resize, wake };
  }

  /* ---------- touch feel: ripple on press, mouse-drag for side-scrolling rows ---------- */
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest('.btn, .toggle');
    if (!b || RM.matches || b.disabled) return;
    const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height), i = document.createElement('span');
    i.className = 'rip'; i.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
    b.append(i); setTimeout(() => i.remove(), 600);
  });
  let drag = null;
  document.addEventListener('pointerdown', e => {
    const h = e.pointerType === 'mouse' && e.button === 0 && e.target.closest('.hscroll');
    if (h) drag = { h, x: e.clientX, left: h.scrollLeft, moved: false };
  });
  addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) > 6) { drag.moved = true; drag.h.classList.add('dragging'); }
    if (drag.moved) drag.h.scrollLeft = drag.left - dx;
  });
  addEventListener('pointerup', () => {
    if (!drag) return;
    const d = drag; drag = null;
    if (d.moved) { const stop = ev => { ev.preventDefault(); ev.stopPropagation(); }; addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => { removeEventListener('click', stop, { capture: true }); d.h.classList.remove('dragging'); }, 0); }
  });

  /* ---------- wire up ---------- */
  function enhance(enter) {
    mountCity();
    if (RM.matches) return;
    if (enter) {
      app.querySelectorAll('.kpi b, .count').forEach(countUp);
      reveal(app.querySelectorAll('.card, .hero h1, .hero p, .hero .search, .hero .live, .trust3, .band h2'));
      const mc = app.querySelector('#mc');
      if (mc) { mc.classList.add('intro'); setTimeout(() => mc.classList.remove('intro'), 1800); }
    } else reveal(app.querySelectorAll('.cards > .card'));
  }
  addEventListener('hashchange', () => enhance(true));
  const rerender = new MutationObserver(() => enhance(false));
  rerender.observe(app, { childList: true });
  enhance(true);
}
