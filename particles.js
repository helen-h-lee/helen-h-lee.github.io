// 배경 파티클: 점들이 "HELEN" 글자를 이루고, 커서에 닿으면 흩어졌다가 천천히 제자리로 돌아옵니다.
// 위치 계산은 GPU(three.js 렌더 타깃)에서 합니다. three.js(0.150.1, 전역 THREE)가 먼저 로드되어야 하며,
// WebGL2를 못 쓰면 테마 배경색만 남습니다. 점 색은 style.css의 --particle-a/-b/-alpha와 --bg를 따릅니다.
(() => {
  if (!window.THREE) return;

  const canvas = document.getElementById('bg');
  const WORD = canvas.dataset.word || 'HELEN'; // <canvas data-word="...">로 글자 변경
  const mobile = matchMedia('(max-width: 760px), (pointer: coarse)').matches;
  const SIZE = mobile ? 128 : 224; // 16,384 / 50,176 particles
  const COUNT = SIZE * SIZE;
  const DUST = 0.06; // 글자 밖을 떠다니는 먼지 입자 비율

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  } catch {
    return;
  }
  if (!renderer.capabilities.isWebGL2) return;
  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(DPR);
  renderer.setSize(innerWidth, innerHeight, false);
  const POS_TYPE = renderer.extensions.has('EXT_color_buffer_float') ? THREE.FloatType : THREE.HalfFloatType;

  // ---------- helpers ----------
  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quadScene = new THREE.Scene();
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  quad.frustumCulled = false;
  quadScene.add(quad);
  function pass(material, target) {
    quad.material = material;
    renderer.setRenderTarget(target);
    renderer.render(quadScene, quadCam);
  }
  function makeRT() {
    return new THREE.WebGLRenderTarget(SIZE, SIZE, {
      type: POS_TYPE, format: THREE.RGBAFormat,
      minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter,
      depthBuffer: false, stencilBuffer: false,
    });
  }
  let rtA = makeRT();
  let rtB = makeRT();
  const QUAD_VERT = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  const quadShader = (fragmentShader, uniforms) => new THREE.ShaderMaterial({
    vertexShader: QUAD_VERT, fragmentShader, uniforms,
    depthTest: false, depthWrite: false, blending: THREE.NoBlending,
  });

  // ---------- 글자 모양에서 목표 위치 뽑기 ----------
  const rand = new Float32Array(COUNT * 4);
  for (let i = 0; i < rand.length; i += 1) rand[i] = Math.random();

  const targetData = new Float32Array(COUNT * 4);
  const targetTex = new THREE.DataTexture(targetData, SIZE, SIZE, THREE.RGBAFormat, THREE.FloatType);
  targetTex.minFilter = targetTex.magFilter = THREE.NearestFilter;

  // 글자가 들어갈 영역: 소개 칼럼을 피해서 배치
  function textRegion(w, h) {
    const about = document.querySelector('#home-hero:not([hidden]) .about');
    const r = about ? about.getBoundingClientRect() : null;
    if (r && r.width && r.left > w * 0.4) return { x: 24, y: 90, w: r.left - 64, h: h - 150 };
    if (r && r.width && r.top > h * 0.3) return { x: 24, y: 130, w: w - 48, h: Math.max(r.top - 150, 120) };
    return { x: 24, y: 90, w: w - 48, h: h - 150 };
  }

  let layoutKey = '';
  function buildTargets() {
    const w = innerWidth;
    const h = innerHeight;
    const region = textRegion(w, h);
    const key = [w, h, Math.round(region.x), Math.round(region.w), Math.round(region.h)].join(':');
    if (key === layoutKey) return;
    layoutKey = key;

    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true });
    const family = '"Arial Black", "Segoe UI Black", "Helvetica Neue", Arial, sans-serif';
    g.font = `900 100px ${family}`;
    const spacing = 0.06;
    const measure = [...WORD].reduce((sum, ch) => sum + g.measureText(ch).width, 0) + spacing * 100 * (WORD.length - 1);
    const size = Math.min((region.w * 0.94) / measure * 100, region.h * 0.6, 420);
    g.font = `900 ${size}px ${family}`;
    g.textBaseline = 'middle';
    g.fillStyle = '#fff';
    let x = region.x + (region.w - (measure * size) / 100) / 2;
    const y = region.y + region.h / 2;
    for (const ch of WORD) {
      g.fillText(ch, x, y);
      x += g.measureText(ch).width + spacing * size;
    }

    // 가로 줄무늬(스캔라인)처럼 줄을 건너뛰며 샘플링
    const img = g.getImageData(0, 0, w, h).data;
    const step = Math.max(2, Math.round(size / 110));
    const pts = [];
    for (let py = 0; py < h; py += step) {
      if (Math.floor(py / step) % 4 === 3) continue;
      for (let px = 0; px < w; px += step) {
        if (img[(py * w + px) * 4 + 3] > 140) pts.push(px, py);
      }
    }
    if (!pts.length) return;
    const n = pts.length / 2;
    for (let i = 0; i < COUNT; i += 1) {
      const o = i * 4;
      if (rand[o + 3] < DUST) {
        targetData[o] = rand[o] * w;
        targetData[o + 1] = rand[o + 1] * h;
        targetData[o + 2] = 1; // dust
      } else {
        const k = Math.floor(rand[o + 2] * n) * 2;
        targetData[o] = pts[k] + (rand[o] - 0.5) * step * 0.9;
        targetData[o + 1] = pts[k + 1] + (rand[o + 1] - 0.5) * step * 0.4;
        targetData[o + 2] = 0;
      }
      targetData[o + 3] = 1;
    }
    targetTex.needsUpdate = true;
  }
  buildTargets();

  // 시작 위치: 화면 전체에 흩뿌린 뒤 글자로 모이도록
  const startData = new Float32Array(COUNT * 4);
  for (let i = 0; i < COUNT; i += 1) {
    startData[i * 4] = Math.random() * innerWidth;
    startData[i * 4 + 1] = Math.random() * innerHeight;
  }
  const startTex = new THREE.DataTexture(startData, SIZE, SIZE, THREE.RGBAFormat, THREE.FloatType);
  startTex.needsUpdate = true;
  const copyMat = quadShader('uniform sampler2D t; varying vec2 vUv; void main() { gl_FragColor = texture2D(t, vUv); }', { t: { value: startTex } });
  pass(copyMat, rtA);

  const randTex = new THREE.DataTexture(rand, SIZE, SIZE, THREE.RGBAFormat, THREE.FloatType);
  randTex.minFilter = randTex.magFilter = THREE.NearestFilter;
  randTex.needsUpdate = true;

  // ---------- simulation: xy = 위치(px), zw = 속도 ----------
  const simMat = quadShader(/* glsl */`
    precision highp float;
    uniform sampler2D uState, uTarget, uRand;
    uniform vec2 uMouse, uMouseVel;
    uniform float uRadius, uHZ, uTime;
    varying vec2 vUv;
    void main() {
      vec4 s = texture2D(uState, vUv);
      vec4 t = texture2D(uTarget, vUv);
      vec4 r = texture2D(uRand, vUv);
      vec2 pos = s.xy, vel = s.zw;
      vec2 target = t.xy;
      if (t.z > 0.5) target += vec2(sin(uTime * 0.3 + r.x * 40.0), cos(uTime * 0.25 + r.y * 40.0)) * 30.0;
      else target += vec2(sin(uTime * 2.0 + r.y * 60.0), 0.0) * 0.6;

      float k = mix(0.004, 0.011, r.z);
      vel += (target - pos) * k * uHZ;

      vec2 d = pos - uMouse;
      float dist = length(d);
      if (dist < uRadius) {
        float f = 1.0 - dist / uRadius;
        vec2 dir = dist > 0.001 ? d / dist : vec2(r.x - 0.5, r.y - 0.5);
        vel += dir * f * f * 1.5 * uHZ;
        vel += vec2(-dir.y, dir.x) * f * 0.35 * uHZ * (r.w - 0.5);
        vel += clamp(uMouseVel, vec2(-40.0), vec2(40.0)) * f * 0.06;
      }
      vel *= pow(0.9, uHZ);
      float sp = length(vel);
      if (sp > 6.0) vel *= 6.0 / sp;
      pos += vel * uHZ;
      gl_FragColor = vec4(pos, vel);
    }`, {
    uState: { value: null }, uTarget: { value: targetTex }, uRand: { value: randTex },
    uMouse: { value: new THREE.Vector2(-9999, -9999) }, uMouseVel: { value: new THREE.Vector2() },
    uRadius: { value: mobile ? 55 : 75 }, uHZ: { value: 1 }, uTime: { value: 0 },
  });

  // ---------- rendering ----------
  const lookup = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i += 1) {
    lookup[i * 3] = ((i % SIZE) + 0.5) / SIZE;
    lookup[i * 3 + 1] = (Math.floor(i / SIZE) + 0.5) / SIZE;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(lookup, 3));

  const pointsMat = new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: {
      uState: { value: null }, uTarget: { value: targetTex }, uRand: { value: randTex },
      uView: { value: new THREE.Vector2(innerWidth, innerHeight) },
      uDPR: { value: DPR }, uTime: { value: 0 },
      uGlitch: { value: new THREE.Vector4(0, 0, 0, 0) }, // strength, bandY, bandH, shift
      uColA: { value: new THREE.Color() }, uColB: { value: new THREE.Color() },
      uGlowCol: { value: new THREE.Color() }, uAlpha: { value: 1 },
    },
    vertexShader: /* glsl */`
      uniform sampler2D uState, uTarget, uRand;
      uniform vec2 uView;
      uniform float uDPR, uTime;
      uniform vec4 uGlitch;
      uniform vec3 uColA, uColB, uGlowCol;
      uniform float uAlpha;
      varying vec4 vColor;
      void main() {
        vec4 s = texture2D(uState, position.xy);
        vec4 r = texture2D(uRand, position.xy);
        float dust = texture2D(uTarget, position.xy).z;
        vec2 pos = s.xy;
        float speed = length(s.zw);

        // 글리치: 가로 띠 하나를 잠깐 옆으로 밀기
        float inBand = step(abs(pos.y - uGlitch.y), uGlitch.z);
        pos.x += inBand * uGlitch.w * uGlitch.x;

        vec3 col = mix(uColA, uColB, step(0.965, r.x));
        col = mix(col, uColB, inBand * uGlitch.x * 0.5);
        float glow = clamp(speed / 10.0, 0.0, 1.0);
        col = mix(col, uGlowCol, glow * 0.35);
        // 깜빡임은 작게: 눈이 덜 피로하도록 밝기 변화 폭을 줄임
        float flicker = 0.9 + 0.1 * sin(uTime * (2.0 + r.y * 3.0) + r.w * 30.0);
        float bright = mix(0.38, 0.66, r.z) * flicker + glow * 0.25;
        vColor = vec4(col, clamp(bright * mix(1.0, 0.35, dust) * uAlpha, 0.0, 1.0));

        gl_PointSize = (mix(1.4, 2.4, r.y) + glow * 0.6) * uDPR;
        gl_Position = vec4(pos.x / uView.x * 2.0 - 1.0, 1.0 - pos.y / uView.y * 2.0, 0.0, 1.0);
      }`,
    fragmentShader: /* glsl */`
      varying vec4 vColor;
      void main() { gl_FragColor = vColor; }`,
  });
  // 테마 색 적용: 다크는 더해지는 빛(Additive), 라이트는 밝은 종이 위의 잉크처럼 일반 합성
  function applyTheme() {
    const css = getComputedStyle(document.documentElement);
    const read = (name, fallback) => css.getPropertyValue(name).trim() || fallback;
    const light = document.documentElement.dataset.theme === 'light';
    const bg = read('--bg', '#121417');
    renderer.setClearColor(new THREE.Color(bg), 1);
    const u = pointsMat.uniforms;
    u.uColA.value.set(read('--particle-a', '#7cc0c4'));
    u.uColB.value.set(read('--particle-b', '#d395b2'));
    u.uGlowCol.value.set(light ? bg : '#e4e6e9');
    u.uAlpha.value = parseFloat(read('--particle-alpha', '1')) || 1;
    pointsMat.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
    pointsMat.needsUpdate = true;
  }
  applyTheme();
  document.addEventListener('portfolio-themechange', applyTheme);

  const scene = new THREE.Scene();
  const points = new THREE.Points(geometry, pointsMat);
  points.frustumCulled = false;
  scene.add(points);
  const camera = new THREE.Camera();

  // ---------- input ----------
  const mouse = { x: -9999, y: -9999, px: -9999, py: -9999, active: false };
  function setPointer(x, y) {
    if (!mouse.active) { mouse.px = x; mouse.py = y; }
    mouse.x = x; mouse.y = y; mouse.active = true;
  }
  addEventListener('pointermove', (e) => setPointer(e.clientX, e.clientY), { passive: true });
  const onTouch = (e) => { const t = e.touches[0]; if (t) setPointer(t.clientX, t.clientY); };
  addEventListener('touchstart', onTouch, { passive: true });
  addEventListener('touchmove', onTouch, { passive: true });
  const leave = () => { mouse.active = false; mouse.x = mouse.y = -9999; };
  addEventListener('touchend', leave, { passive: true });
  document.documentElement.addEventListener('pointerleave', leave);

  addEventListener('resize', () => {
    renderer.setSize(innerWidth, innerHeight, false);
    pointsMat.uniforms.uView.value.set(innerWidth, innerHeight);
    buildTargets();
  });
  // 언어 전환·화면 이동으로 소개 칼럼 크기가 바뀌면 글자 위치를 다시 계산
  setInterval(buildTargets, 700);

  // ---------- HUD ----------
  const hudCursor = document.getElementById('hud-cursor');
  const hudState = document.getElementById('hud-state');
  let hudTick = 0;
  let disturbed = 0;
  const pad = (v) => String(Math.max(0, Math.round(v))).padStart(4, '0');

  // ---------- loop ----------
  const glitch = pointsMat.uniforms.uGlitch.value;
  let nextGlitch = 2.5;
  let glitchEnd = 0;
  let last = performance.now();
  let time = 0;

  function frame(now) {
    const dt = Math.min((now - last) / 1000, 1 / 20);
    last = now;
    time += dt;
    const HZ = dt * 60;

    const mv = simMat.uniforms.uMouseVel.value;
    if (mouse.active) {
      mv.set((mouse.x - mouse.px) / Math.max(HZ, 0.01), (mouse.y - mouse.py) / Math.max(HZ, 0.01));
      if (mv.length() > 1.5) disturbed = time;
    } else {
      mv.set(0, 0);
    }
    mouse.px = mouse.x;
    mouse.py = mouse.y;

    if (time > nextGlitch) {
      glitchEnd = time + 0.08 + Math.random() * 0.14;
      nextGlitch = time + 4 + Math.random() * 5;
      glitch.set(1, innerHeight * (0.2 + Math.random() * 0.6), 6 + Math.random() * 20, (Math.random() - 0.5) * 40);
    }
    if (time > glitchEnd) glitch.x = 0;

    const u = simMat.uniforms;
    u.uState.value = rtA.texture;
    u.uMouse.value.set(mouse.x, mouse.y);
    u.uHZ.value = HZ;
    u.uTime.value = time;
    pass(simMat, rtB);
    [rtA, rtB] = [rtB, rtA];

    pointsMat.uniforms.uState.value = rtA.texture;
    pointsMat.uniforms.uTime.value = time;
    renderer.setRenderTarget(null);
    renderer.render(scene, camera);

    if (hudCursor && (hudTick += 1) % 4 === 0) {
      if (mouse.active) hudCursor.textContent = `X ${pad(mouse.x)} · Y ${pad(mouse.y)}`;
      const active = time - disturbed < 1.2;
      hudState.textContent = active ? 'FIELD · DISRUPTED' : 'FIELD · STABLE';
      hudState.classList.toggle('is-active', active);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
