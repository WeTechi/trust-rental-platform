/* 360° virtual tour: drag / swipe / pinch / arrow keys to look around, doors (hotspots) and the
   floor plan move between rooms. three.js is shared with the hero city (window.loadThree).
   Without WebGL the panorama still pans as a flat strip. Panoramas: CC0, Poly Haven. */
{
  let threeP = null;
  window.loadThree = () => threeP || (threeP = new Promise((ok, no) => {
    if (window.THREE) return ok(window.THREE);
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js';
    s.async = true;
    s.onload = () => ok(window.THREE);
    s.onerror = () => { threeP = null; no(new Error('three.js did not load')); };
    document.head.append(s);
  }));

  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  const webgl = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } };
  const src = n => (window.IMG && window.IMG[n]) || `img/${n}.jpg`;

  // u, v = position in the panorama image (0..1 from left / top). plan = room box on the floor plan.
  const ROOMS = {
    liv: { name: 'বসার ঘর', img: 'pano-liv', u: .62, v: .53, plan: [70, 10, 76, 64],
      doors: [{ to: 'bed', u: .40, v: .56 }, { to: 'din', u: .17, v: .56 }, { to: 'kit', u: .95, v: .58 }] },
    bed: { name: 'শোবার ঘর', img: 'pano-bed', u: .60, v: .53, plan: [70, 76, 62, 56],
      doors: [{ to: 'bath', u: .27, v: .55 }, { to: 'liv', u: .185, v: .57 }] },
    kit: { name: 'রান্নাঘর ও lounge', img: 'pano-kit', u: .80, v: .55, plan: [148, 10, 44, 64],
      doors: [{ to: 'liv', u: .31, v: .52 }, { to: 'din', u: .41, v: .55 }] },
    bath: { name: 'বাথরুম', img: 'pano-bath', u: .45, v: .55, plan: [134, 76, 40, 56],
      doors: [{ to: 'bed', u: .56, v: .52 }] },
    din: { name: 'ডাইনিং ও বারান্দা', img: 'pano-din', u: .50, v: .55, plan: [8, 10, 60, 64],
      doors: [{ to: 'liv', u: .07, v: .5 }, { to: 'kit', u: .985, v: .52 }] },
  };
  const ORDER = ['liv', 'bed', 'kit', 'din', 'bath'];

  // Same mapping three.js uses for an inside-out SphereGeometry (x mirrored).
  const dirOf = (u, v) => { const p = u * Math.PI * 2, t = v * Math.PI; return [Math.cos(p) * Math.sin(t), Math.cos(t), Math.sin(p) * Math.sin(t)]; };

  function plan(cur) {
    return `<svg viewBox="0 0 200 140" class="tplan" aria-label="Floor plan">
      <rect x="2" y="4" width="196" height="132" rx="8" fill="rgb(255 255 255 / .06)" stroke="rgb(255 255 255 / .25)"/>
      ${ORDER.map(k => { const [x, y, w, h] = ROOMS[k].plan; return `<g class="pr ${k === cur ? 'on' : ''}" data-room="${k}" tabindex="0" role="button" aria-label="${ROOMS[k].name}">
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/><text x="${x + w / 2}" y="${y + h - 7}" text-anchor="middle">${ROOMS[k].name.split(' ')[0]}</text></g>`; }).join('')}
      <g id="tcone"><path d="M0 0 L-16 -30 A34 34 0 0 1 16 -30 Z" fill="rgb(232 176 63 / .45)"/><circle r="4.5" fill="#e8b03f" stroke="#fff" stroke-width="1.5"/></g>
    </svg>`;
  }

  function open(opts = {}) {
    let cur = ROOMS[opts.start] ? opts.start : 'liv';
    const el = document.createElement('div');
    el.className = 'tour'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', '360° virtual tour');
    el.innerHTML = `<div class="tstage" tabindex="0" aria-label="টেনে বা arrow key দিয়ে চারদিক দেখুন"></div>
      <div class="ttop"><div><b>360° Virtual Tour</b><span>${opts.title || ''}</span></div>
        <div class="tbtns"><button type="button" data-t="auto" aria-pressed="true" title="নিজে নিজে ঘুরবে">⟳ Auto</button><button type="button" data-t="gyro" hidden>📱 Phone ঘুরিয়ে দেখুন</button><button type="button" data-t="fs" title="পুরো screen">⛶</button><button type="button" data-t="x" aria-label="বন্ধ করুন">✕</button></div></div>
      <div class="troom"><span class="tdot"></span><b id="tname"></b></div>
      <div class="thint">☝ টেনে চারদিক ঘুরিয়ে দেখুন · দরজায় চাপ দিয়ে পাশের ঘরে যান</div>
      <div class="tmap">${plan(cur)}</div>
      <div class="tchips">${ORDER.map(k => `<button type="button" data-room="${k}">${ROOMS[k].name}</button>`).join('')}</div>
      <div class="tnote">নমুনা 360° ছবি (CC0, Poly Haven) · আসল listing-এ field team 360° camera দিয়ে তুলবে</div>`;
    document.body.append(el);
    document.documentElement.classList.add('touring');
    const stage = el.querySelector('.tstage');
    requestAnimationFrame(() => el.classList.add('in'));

    let u = ROOMS[cur].u, v = ROOMS[cur].v, fov = 82, vu = 0, vv = 0, auto = !RM.matches, lastTouch = 0, raf = 0, alive = true;
    let gyro = null, view = null;
    const hint = el.querySelector('.thint');
    const touched = () => { lastTouch = performance.now(); hint.classList.add('gone'); };

    // ---- input: drag, inertia, wheel / pinch zoom, keys ----
    const ptrs = new Map(); let pinch0 = 0, fov0 = fov;
    stage.addEventListener('pointerdown', e => { stage.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); touched(); vu = vv = 0; if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); fov0 = fov; } });
    stage.addEventListener('pointermove', e => {
      if (!ptrs.has(e.pointerId)) return;
      const [px, py] = ptrs.get(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]);
      if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch0) fov = Math.min(95, Math.max(35, fov0 * pinch0 / d)); return; }
      const k = fov / 75 / stage.clientWidth;
      vu = -(e.clientX - px) * k * 0.32; vv = -(e.clientY - py) * k * 0.32;
      u += vu; v = Math.min(.92, Math.max(.08, v + vv)); touched();
    });
    const up = e => { ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch0 = 0; };
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
    stage.addEventListener('wheel', e => { e.preventDefault(); fov = Math.min(95, Math.max(35, fov + e.deltaY * 0.04)); touched(); }, { passive: false });
    const key = e => {
      if (e.key === 'Escape') return close();
      const step = { ArrowLeft: [-.02, 0], ArrowRight: [.02, 0], ArrowUp: [0, -.03], ArrowDown: [0, .03] }[e.key];
      if (step) { e.preventDefault(); u += step[0]; v = Math.min(.92, Math.max(.08, v + step[1])); touched(); }
      if (e.key === '+' || e.key === '=') fov = Math.max(35, fov - 5);
      if (e.key === '-') fov = Math.min(95, fov + 5);
      const n = +e.key; if (n >= 1 && n <= ORDER.length) go(ORDER[n - 1]);
    };
    document.addEventListener('keydown', key);

    // ---- buttons ----
    const autoB = el.querySelector('[data-t=auto]');
    const setAuto = on => { auto = on; autoB.setAttribute('aria-pressed', on); autoB.classList.toggle('on', on); };
    setAuto(auto);
    autoB.onclick = () => setAuto(!auto);
    el.querySelector('[data-t=x]').onclick = () => close();
    el.querySelector('[data-t=fs]').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen().catch(() => {}); };
    const gB = el.querySelector('[data-t=gyro]');
    if (window.DeviceOrientationEvent && matchMedia('(pointer: coarse)').matches) {
      gB.hidden = false;
      const onOri = e => { if (e.alpha == null) return; gyro = { a: e.alpha, b: e.beta }; };
      gB.onclick = async () => {
        if (gyro !== null || gB.classList.contains('on')) { removeEventListener('deviceorientation', onOri); gyro = null; gB.classList.remove('on'); return; }
        try { if (DeviceOrientationEvent.requestPermission && await DeviceOrientationEvent.requestPermission() !== 'granted') return; } catch (err) { return; }
        addEventListener('deviceorientation', onOri); gB.classList.add('on'); setAuto(false); touched();
      };
      el._gyroOff = () => removeEventListener('deviceorientation', onOri);
    }
    el.querySelectorAll('[data-room]').forEach(b => {
      b.addEventListener('click', () => go(b.dataset.room));
      b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(b.dataset.room); } });
    });

    function paintUi() {
      el.querySelector('#tname').textContent = ROOMS[cur].name;
      el.querySelectorAll('[data-room]').forEach(b => b.classList.toggle('on', b.dataset.room === cur));
      const [x, y, w, h] = ROOMS[cur].plan;
      el.querySelector('#tcone').dataset.c = `${x + w / 2},${y + h / 2}`;
    }
    paintUi();

    function go(k) {
      if (k === cur || !ROOMS[k]) return;
      cur = k; paintUi(); touched();
      if (view) view.swap(k);
      else { u = ROOMS[k].u; v = ROOMS[k].v; }
    }

    // ---- frame loop shared by both renderers ----
    function frame(now) {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      if (!ptrs.size) { u += vu; v = Math.min(.92, Math.max(.08, v + vv)); vu *= .92; vv *= .92; if (Math.abs(vu) < 1e-5) vu = 0; if (Math.abs(vv) < 1e-5) vv = 0; }
      if (gyro) { u = (360 - gyro.a) / 360 + ROOMS[cur].u; v = Math.min(.92, Math.max(.08, 1 - gyro.b / 180)); }
      else if (auto && now - lastTouch > 2500 && !ptrs.size) { u += 0.00012; v += (ROOMS[cur].v - v) * 0.01; }
      u = ((u % 1) + 1) % 1;
      const c = el.querySelector('#tcone');
      c.setAttribute('transform', `translate(${c.dataset.c}) rotate(${((u - ROOMS[cur].u) * 360).toFixed(1)})`);
      if (view) view.draw(now);
    }

    // ---- WebGL sphere, with a flat strip fallback ----
    const flat = () => {
      stage.classList.add('flat');
      stage.style.backgroundImage = `url("${src(ROOMS[cur].img)}")`;
      view = {
        swap(k) { stage.classList.add('fade'); setTimeout(() => { stage.style.backgroundImage = `url("${src(ROOMS[k].img)}")`; u = ROOMS[k].u; v = ROOMS[k].v; stage.classList.remove('fade'); }, 250); },
        draw() { const H = stage.clientHeight * 1.6, W = H * 2; stage.style.backgroundSize = `${W}px ${H}px`; stage.style.backgroundPosition = `${(-u * W + stage.clientWidth / 2).toFixed(0)}px ${(-(v * H) + stage.clientHeight / 2).toFixed(0)}px`; },
      };
    };
    const sphere = THREE => {
      const renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      renderer.outputEncoding = THREE.sRGBEncoding;
      stage.append(renderer.domElement);
      const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(fov, 1, 1, 1100);
      const geo = new THREE.SphereGeometry(500, 64, 40); geo.scale(-1, 1, 1);
      const loader = new THREE.TextureLoader(), cache = {};
      const tex = k => cache[k] || (cache[k] = new Promise(ok => loader.load(src(ROOMS[k].img), t => { t.encoding = THREE.sRGBEncoding; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); ok(t); })));
      const mk = () => new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
      let a = mk(), b = mk(); scene.add(a, b);
      let fade = null, zoomKick = 0;
      const dots = el.querySelector('.tdots') || Object.assign(document.createElement('div'), { className: 'tdots' });
      el.append(dots);
      const paintDoors = () => {
        dots.innerHTML = ROOMS[cur].doors.map((d, i) => `<button type="button" class="tdoor" data-i="${i}" style="opacity:0"><i></i><span>${ROOMS[d.to].name} →</span></button>`).join('');
        dots.querySelectorAll(".tdoor").forEach(x => x.onclick = () => go(ROOMS[cur].doors[+x.dataset.i].to));
      };
      tex(cur).then(t => { a.material.map = t; a.material.needsUpdate = true; fade = { from: null, to: a, t0: performance.now() }; el.classList.add('ready'); paintDoors(); });
      ORDER.forEach(k => k !== cur && setTimeout(() => tex(k), 600));
      view = {
        swap(k) {
          zoomKick = 1;
          tex(k).then(t => {
            if (cur !== k) return;
            [a, b] = [b, a];
            a.material.map = t; a.material.needsUpdate = true; a.renderOrder = 1; b.renderOrder = 0;
            fade = { from: b, to: a, t0: performance.now() };
            u = ROOMS[k].u; v = ROOMS[k].v; paintDoors();
          });
        },
        draw(now) {
          const w = stage.clientWidth, h = stage.clientHeight;
          if (renderer.domElement.width !== Math.round(w * renderer.getPixelRatio())) { renderer.setSize(w, h, false); }
          cam.aspect = w / h;
          if (fade) {
            const p = Math.min(1, (now - fade.t0) / (RM.matches ? 1 : 650)), e = p * p * (3 - 2 * p);
            fade.to.material.opacity = e; if (fade.from) fade.from.material.opacity = 1 - e;
            if (p === 1) fade = null;
          }
          zoomKick *= .9;
          cam.fov = fov - zoomKick * 14; cam.updateProjectionMatrix();
          const [x, y, z] = dirOf(u, v); cam.lookAt(x, y, z);
          renderer.render(scene, cam);
          // doors follow the picture
          const v3 = new THREE.Vector3();
          dots.querySelectorAll(".tdoor").forEach(btn => {
            const d = ROOMS[cur].doors[+btn.dataset.i], p = dirOf(d.u, d.v);
            v3.set(p[0] * 100, p[1] * 100, p[2] * 100).project(cam);
            const on = v3.z < 1 && Math.abs(v3.x) < 1.1 && Math.abs(v3.y) < 1.1 && !fade;
            btn.style.opacity = on ? 1 : 0; btn.style.pointerEvents = on ? 'auto' : 'none';
            btn.style.transform = `translate(${((v3.x + 1) / 2 * w).toFixed(1)}px, ${((1 - v3.y) / 2 * h).toFixed(1)}px)`;
          });
        },
        dispose() { renderer.dispose(); geo.dispose(); Object.values(cache).forEach(p => p.then(t => t.dispose())); },
      };
    };
    if (webgl()) window.loadThree().then(T => { if (alive) sphere(T); }).catch(flat); else flat();
    raf = requestAnimationFrame(frame);
    setTimeout(() => stage.focus(), 50);

    function close() {
      alive = false; cancelAnimationFrame(raf);
      document.removeEventListener('keydown', key);
      if (el._gyroOff) el._gyroOff();
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      if (view && view.dispose) view.dispose();
      el.classList.remove('in'); document.documentElement.classList.remove('touring');
      setTimeout(() => el.remove(), 250);
      if (opts.onClose) opts.onClose();
    }
    return { close };
  }

  window.AsthaTour = { open, rooms: ROOMS, order: ORDER, plan };
}
