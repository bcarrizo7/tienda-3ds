/* =====================================================================
   3DS · "Impresora en vivo"
   Los trofeos REALES de 3DS (STL de producción → GLB) se imprimen capa a
   capa en el navegador y, al llegar al 100 %, se funden en su render
   fotorrealista de Blender/Cycles con exactamente el mismo encuadre.
   Uso:  <div class="viewport" data-impresora="padel-oro,tenis-plata,squash-bronce"> ... </div>
   Modelos: trofeos (img/3d/*.glb) o piezas procedurales: jarron, medalla, trofeo.
   ===================================================================== */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
// GLTFLoader y DRACOLoader se cargan solo si se pide un trofeo real (img/3d/*.glb, que hoy NO se publica)

const BASE = document.documentElement.dataset.base || "";

/* Cámara de los trofeos: DEBE coincidir con herramientas/trofeos_raqueta.py
   (CAM_FOV, CAM_Y, CAM_D, CAM_T y ROT_VIVO) para que el render calce perfecto. */
const CAM = { fov: 28, y: 1.45, d: 5.3, t: 0.99, rot: -0.55 };

/* Línea Raqueta (los mismos archivos que se venden) */
const TROFEOS = {
  "padel-oro": { nombre: "Copa Pádel · 1.er lugar", material: "PLA Silk Oro · base PLA Negro", metal: "oro", ghost: 0xe9b949 },
  "tenis-plata": { nombre: "Copa Tenis · 2.º lugar", material: "PLA Silk Plata · base PLA Negro", metal: "plata", ghost: 0xcfd6e0 },
  "squash-bronce": { nombre: "Copa Squash · 3.er lugar", material: "PLA Silk Bronce · base PLA Negro", metal: "bronce", ghost: 0xff9a5c },
  "padel-plata": { nombre: "Copa Pádel · 2.º lugar", material: "PLA Silk Plata · base PLA Negro", metal: "plata", ghost: 0xcfd6e0 },
  "tenis-oro": { nombre: "Copa Tenis · 1.er lugar", material: "PLA Silk Oro · base PLA Negro", metal: "oro", ghost: 0xe9b949 },
};

const host = document.querySelector("[data-impresora]");
if (host) init(host).catch(err => console.warn("Visor 3D no disponible:", err));

async function init(host) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  host.prepend(renderer.domElement);

  // capa del render final (encima del canvas, debajo del HUD)
  const foto = document.createElement("img");
  foto.className = "viewport__render"; foto.alt = ""; foto.decoding = "async";
  renderer.domElement.after(foto);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
  const key = new THREE.DirectionalLight(0xfff1dc, 2.2); key.position.set(3, 5, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffb35c, 2.4); rim.position.set(-4, 2.5, -3); scene.add(rim);
  scene.add(new THREE.AmbientLight(0x404050, 0.4));

  /* ---------- uniforms compartidos ---------- */
  const U = { uCut: { value: -10 }, uGlow: { value: 1 }, uTime: { value: 0 }, uLay: { value: 520 } };

  function printMat(opts) {
    const m = new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, ...opts });
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", "#include <common>\nvarying float vWY;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvWY = (modelMatrix * vec4(transformed, 1.0)).y;");
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform float uCut; uniform float uGlow; uniform float uTime; uniform float uLay; varying float vWY;")
        .replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\nif (vWY > uCut) discard;\nfloat lay = 0.5 + 0.5 * sin(vWY * uLay);")
        .replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb *= 0.84 + 0.16 * lay;")
        .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + 0.14 * (lay - 0.5), 0.03, 1.0);")
        .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
          float edge = smoothstep(0.045, 0.0, uCut - vWY) * uGlow;
          totalEmissiveRadiance += vec3(1.0, 0.52, 0.16) * edge * (2.4 + 0.6 * sin(uTime * 30.0));
          if (!gl_FrontFacing) {
            diffuseColor.rgb *= 0.18;
            totalEmissiveRadiance += vec3(1.0, 0.45, 0.12) * (smoothstep(0.25, 0.0, uCut - vWY) * 1.6) * uGlow;
          }`);
    };
    return m;
  }
  function ghostMat(color) {
    const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.07, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", "#include <common>\nvarying float vWY;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvWY = (modelMatrix * vec4(transformed, 1.0)).y;");
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform float uCut; uniform float uTime; varying float vWY;")
        .replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\nif (vWY < uCut) discard;")
        .replace("#include <opaque_fragment>", "#include <opaque_fragment>\ngl_FragColor.a *= 0.6 + 0.4 * step(0.5, fract(vWY * 60.0 - uTime * 2.0));");
    };
    return m;
  }

  /* ---------- materiales ---------- */
  const MATS = {
    oro: () => printMat({ color: 0xf0b83c, metalness: 0.86, roughness: 0.3, envMapIntensity: 1.5, clearcoat: 0.5, clearcoatRoughness: 0.25 }),
    cobre: () => printMat({ color: 0xd9824c, metalness: 0.86, roughness: 0.3, envMapIntensity: 1.5, clearcoat: 0.5 }),
    bronce: () => printMat({ color: 0xc8764a, metalness: 0.86, roughness: 0.3, envMapIntensity: 1.5, clearcoat: 0.5 }),
    plata: () => printMat({ color: 0xe6e9ee, metalness: 0.88, roughness: 0.22, envMapIntensity: 1.6, clearcoat: 0.6 }),
    negro: () => printMat({ color: 0x1a1a1d, metalness: 0.1, roughness: 0.55, sheen: 0.3 }),
  };

  /* ---------- trofeos reales (GLB + Draco) ---------- */
  let gltfP = null;
  const loader = () => gltfP || (gltfP = Promise.all([import("three/addons/loaders/GLTFLoader.js"), import("three/addons/loaders/DRACOLoader.js")])
    .then(([{ GLTFLoader }, { DRACOLoader }]) => new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath("https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/libs/draco/gltf/"))));
  const cache = {};
  function cargarTrofeo(k) {
    if (!cache[k]) {
      const T = TROFEOS[k];
      new Image().src = `${BASE}img/trofeos/vivo-${k}.webp`; // precarga del render final
      cache[k] = loader().then(gltf => gltf.loadAsync(`${BASE}img/3d/${k}.glb`)).then(g => {
        const metal = MATS[T.metal](), negro = MATS.negro();
        g.scene.traverse(o => {
          if (!o.isMesh) return;
          const n = (o.name + " " + (o.parent?.name || "")).toLowerCase();
          o.material = /copa|medallon/.test(n) ? metal : negro;
        });
        return g.scene;
      });
    }
    return cache[k];
  }

  /* ---------- piezas procedurales ---------- */
  function lathe(pts, seg = 128) { return new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg); }
  const PROCEDURALES = {
    trofeo: {
      nombre: "Copa Campeonato", material: "PLA Silk Oro · base PLA Negro", ghost: 0xe9b949,
      // al terminar de imprimirse se funde en la foto real de un trofeo 3DS (una distinta en cada vuelta)
      fotos: ["padel-oro", "tenis-plata", "squash-bronce"],
      build() {
        const g = new THREE.Group();
        const cup = lathe([[0, 0.25], [0.5, 0.25], [0.5, 0.34], [0.44, 0.37], [0.42, 0.46], [0.3, 0.5], [0.16, 0.56], [0.11, 0.7], [0.1, 0.84], [0.13, 0.92], [0.22, 0.98], [0.34, 1.04], [0.48, 1.16], [0.58, 1.36], [0.63, 1.6], [0.65, 1.78], [0.69, 1.84], [0.66, 1.88], [0.6, 1.84], [0.57, 1.6], [0.5, 1.36], [0.36, 1.18], [0, 1.1]], 160);
        const hR = new THREE.TorusGeometry(0.28, 0.045, 20, 64, Math.PI); hR.rotateZ(-Math.PI / 2); hR.translate(0.52, 1.44, 0);
        const hL = hR.clone(); hL.rotateY(Math.PI);
        g.add(new THREE.Mesh(mergeGeometries([cup, hR, hL]), MATS.oro()));
        const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.25, 1.24, 1, 8, 1), MATS.negro()); plinth.position.y = 0.125; g.add(plinth);
        const plate = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.1, 0.02), MATS.oro()); plate.position.set(0, 0.125, 0.625); g.add(plate);
        return g;
      },
    },
    jarron: {
      nombre: "Jarrón Paramétrico", material: "PLA Silk Cobre · modo vaso", ghost: 0xff9a5c,
      build() {
        const pts = []; const H = 1.9, N = 90;
        for (let i = 0; i <= N; i++) { const y = (i / N) * H; pts.push([0.36 + 0.16 * Math.sin(y * 2.1 + 0.4) + 0.05 * Math.sin(y * 5.2), y]); }
        pts.unshift([0, 0]);
        const geo = lathe(pts, 220); const p = geo.attributes.position, v = new THREE.Vector3();
        for (let i = 0; i < p.count; i++) {
          v.fromBufferAttribute(p, i); const r = Math.hypot(v.x, v.z); if (r < 1e-4) continue;
          let th = Math.atan2(v.z, v.x); const k = 1 + 0.07 * Math.cos(th * 10) * Math.min(1, v.y * 3);
          th += v.y * 0.85; p.setXYZ(i, Math.cos(th) * r * k, v.y, Math.sin(th) * r * k);
        }
        geo.computeVertexNormals();
        const g = new THREE.Group(); g.add(new THREE.Mesh(geo, MATS.cobre())); return g;
      },
    },
    medalla: {
      nombre: "Medalla Torneo", material: "PLA Silk Plata · relieve 2 mm", ghost: 0xcfd6e0,
      build() {
        const g = new THREE.Group(); const silver = MATS.plata();
        const disc = new THREE.CylinderGeometry(0.66, 0.66, 0.12, 96, 1); disc.rotateX(Math.PI / 2); disc.translate(0, 1.05, 0);
        const ring = new THREE.TorusGeometry(0.66, 0.05, 20, 120); ring.translate(0, 1.05, 0);
        const s = new THREE.Shape(); const R = 0.42, r = 0.18;
        for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r : R; i ? s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
        const star = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.02, bevelSegments: 3 }); star.translate(0, 1.05, 0.06);
        const star2 = star.clone(); star2.rotateY(Math.PI);
        const loop = new THREE.TorusGeometry(0.1, 0.035, 14, 40); loop.translate(0, 1.78, 0);
        g.add(new THREE.Mesh(mergeGeometries([disc.toNonIndexed(), ring.toNonIndexed(), star.toNonIndexed(), star2.toNonIndexed(), loop.toNonIndexed()]), silver));
        const stand = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.3, 0.5, 1, 8, 1), MATS.negro()); stand.position.y = 0.15; g.add(stand);
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.18, 0.1), MATS.negro()); post.position.y = 0.38; g.add(post);
        return g;
      },
    },
  };

  const lista = (host.dataset.impresora || "trofeo,jarron,medalla").split(",").map(s => s.trim()).filter(k => TROFEOS[k] || PROCEDURALES[k]);
  if (!lista.length) return;

  /* ---------- cama de impresión ---------- */
  const bedTex = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 512; const x = c.getContext("2d");
    const g = x.createRadialGradient(256, 256, 0, 256, 256, 256);
    g.addColorStop(0, "rgba(233,185,73,.10)"); g.addColorStop(.55, "rgba(233,185,73,.04)"); g.addColorStop(1, "rgba(233,185,73,0)");
    x.fillStyle = g; x.fillRect(0, 0, 512, 512);
    x.strokeStyle = "rgba(236,231,222,.10)"; x.lineWidth = 1;
    for (let i = 0; i <= 512; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 512); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(512, i); x.stroke(); }
    x.globalCompositeOperation = "destination-in";
    const m = x.createRadialGradient(256, 256, 60, 256, 256, 256); m.addColorStop(0, "#000"); m.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = m; x.fillRect(0, 0, 512, 512);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const bed = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2), new THREE.MeshBasicMaterial({ map: bedTex, transparent: true, depthWrite: false }));
  bed.rotation.x = -Math.PI / 2; scene.add(bed);
  const shadowTex = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d");
    const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, "rgba(0,0,0,.7)"); g.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = g; x.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c);
  })();
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.002; scene.add(shadow);

  /* ---------- boquilla ---------- */
  const nozzle = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.16, 6), new THREE.MeshStandardMaterial({ color: 0xc9a24a, metalness: 1, roughness: 0.35 }));
  body.position.y = 0.17;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.09, 24), new THREE.MeshStandardMaterial({ color: 0xd8b25a, metalness: 1, roughness: 0.25 }));
  tip.rotation.x = Math.PI; tip.position.y = 0.045;
  const hot = new THREE.Mesh(new THREE.SphereGeometry(0.018, 16, 16), new THREE.MeshBasicMaterial({ color: 0xffb060 }));
  const glow = new THREE.PointLight(0xff7a2e, 1.6, 1.4, 2);
  nozzle.add(body, tip, hot, glow); scene.add(nozzle);

  /* ---------- estado ---------- */
  const root = new THREE.Group(); scene.add(root);
  let actual = null, ghost = null, M = null, idx = 0, minY = 0, maxY = 2, radios = [], t0 = performance.now(), cargando = false, vueltaFoto = 0;
  const PRINT = reduce ? 0.001 : 4.6, SETTLE = reduce ? 0.001 : 0.9, SHOW = 5.2, HOLD = 4.2, OUT = 0.9;

  // el HUD puede vivir dentro del visor o en cualquier parte de su sección (ficha técnica del hero)
  const scope = host.closest("section") || host;
  const $ = s => host.querySelector(s) || scope.querySelector(s);
  const hud = { name: $("[data-vp=name]"), mat: $("[data-vp=mat]"), z: $("[data-vp=z]"), capa: $("[data-vp=capa]"), pct: $("[data-vp=pct]"), bar: $(".progress i"), est: $("[data-vp=estado]") };

  async function cargar(k) {
    cargando = true;
    host.classList.remove("is-render", "is-out"); // nunca dejar el render (ni la pieza oculta) de la anterior
    const esTrofeo = !!TROFEOS[k];
    const plantilla = esTrofeo ? await cargarTrofeo(k) : null;
    if (actual) root.remove(actual);
    if (ghost) root.remove(ghost);
    M = esTrofeo ? { ...TROFEOS[k], render: `${BASE}img/trofeos/vivo-${k}.webp`, mm: 100, capa: 0.16, lay: 340 } : { ...PROCEDURALES[k], mm: 50, capa: 0.12, lay: 520 };
    if (!esTrofeo && M.fotos) { // pieza libre que termina en la foto real de un trofeo
      const f = M.fotos[vueltaFoto++ % M.fotos.length];
      M.foto = { src: `${BASE}img/trofeos/vivo-${f}.webp`, ...TROFEOS[f] };
      foto.src = M.foto.src;
    }
    actual = esTrofeo ? plantilla.clone() : PROCEDURALES[k].build();
    root.add(actual);
    U.uLay.value = M.lay;
    actual.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(actual); minY = box.min.y; maxY = box.max.y;
    // fantasma (trayectoria pendiente): misma geometría, material aditivo
    const gm = ghostMat(M.ghost);
    ghost = actual.clone(); ghost.traverse(o => { if (o.isMesh) o.material = gm; });
    root.add(ghost);
    // radio por altura (para mover la boquilla por el contorno)
    radios = new Array(64).fill(0.05);
    const v = new THREE.Vector3();
    actual.traverse(o => {
      if (!o.isMesh) return; const p = o.geometry.attributes.position;
      for (let i = 0; i < p.count; i += 3) {
        v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld);
        const b = Math.min(63, Math.max(0, Math.floor(((v.y - minY) / (maxY - minY)) * 64)));
        radios[b] = Math.max(radios[b], Math.hypot(v.x, v.z));
      }
    });
    const size = box.getSize(new THREE.Vector3()), r = Math.max(size.x, size.y, size.z);
    shadow.scale.setScalar(Math.max(size.x, size.z) * (esTrofeo ? 1.6 : 0.9));
    if (esTrofeo) { camera.userData.target = new THREE.Vector3(0, CAM.t, 0); camera.userData.dist = CAM.d; camera.userData.alto = CAM.y - CAM.t; }
    else { camera.userData.target = new THREE.Vector3(0, minY + size.y * 0.47, 0); camera.userData.dist = r * 2.75 + 1.2; camera.userData.alto = 0.75; }
    if (M.render) foto.src = M.render;
    if (hud.name) hud.name.textContent = M.nombre;
    if (hud.mat) hud.mat.textContent = M.material;
    t0 = performance.now();
    cargando = false;
  }
  function siguiente() {
    idx = (idx + 1) % lista.length;
    return cargar(lista[idx]);
  }

  /* ---------- interacción ---------- */
  let rotY = -0.5, vel = 0, drag = null, tiltX = 0, tx = 0, fijo = false, rot0 = 0, rotDest = 0;
  const cv = renderer.domElement;
  cv.addEventListener("pointerdown", e => { if (fijo) return; drag = { x: e.clientX, r: rotY }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener("pointermove", e => {
    if (drag && !fijo) { const d = (e.clientX - drag.x) / 160; vel = d - (rotY - drag.r); rotY = drag.r + d; }
    const r = cv.getBoundingClientRect(); tx = ((e.clientY - r.top) / r.height - 0.5) * 0.25;
  });
  const end = () => (drag = null); cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
  cv.addEventListener("pointerleave", () => (tx = 0));

  function resize() {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(host); resize();

  let visible = true;
  new IntersectionObserver(es => (visible = es[0].isIntersecting)).observe(host);

  await cargar(lista[0]);
  host.classList.add("ready");

  const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const setRender = on => host.classList.toggle("is-render", on);
  let last = performance.now(), fase = "", ocultoDesde = 0;
  // pestaña oculta: la línea de tiempo se congela y retoma donde iba (sin saltarse la fase que quita el render)
  document.addEventListener("visibilitychange", () => {
    const n = performance.now();
    if (document.hidden) ocultoDesde = n;
    else if (ocultoDesde) { t0 += n - ocultoDesde; last = n; ocultoDesde = 0; }
  });
  function frame(now) {
    requestAnimationFrame(frame);
    // pausas (pestaña oculta, fuera de pantalla, frames retenidos): la línea de tiempo se congela en vez de saltarse fases
    const gap = now - last;
    if (!visible || document.hidden || cargando) { if (cargando) t0 = now; else t0 += gap; last = now; return; }
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const t = (now - t0) / 1000;
    U.uTime.value = now / 1000;

    let f, est;
    if (M.render) {
      /* trofeo real: imprime → se acomoda al ángulo del render → se funde en el render → siguiente */
      if (t < PRINT) { f = ease(t / PRINT); U.uGlow.value = 1; est = "Imprimiendo"; fase = "print"; }
      else if (t < PRINT + SETTLE) {
        f = 1; U.uGlow.value = Math.max(0, 1 - (t - PRINT) * 1.5); est = "Terminado";
        if (fase !== "settle") { fase = "settle"; fijo = true; drag = null; vel = 0; rot0 = rotY; rotDest = CAM.rot + Math.round((rotY - CAM.rot) / (2 * Math.PI)) * 2 * Math.PI; }
        rotY = rot0 + (rotDest - rot0) * ease(Math.min(1, (t - PRINT) / SETTLE));
      }
      else if (t < PRINT + SETTLE + SHOW) {
        f = 1; U.uGlow.value = 0; est = "Render final"; rotY = rotDest;
        if (fase !== "show") {
          fase = "show"; setRender(true);
          // celular: el primer render convierte "a capa." en el botón "Ver productos" (y se queda así)
          if (!scope.classList.contains("is-cta")) {
            scope.classList.add("is-cta");
            const cta = scope.querySelector(".hero__morph"); if (cta) cta.removeAttribute("tabindex");
          }
          const k = lista[(idx + 1) % lista.length]; if (TROFEOS[k]) cargarTrofeo(k); // precarga el siguiente
        }
      }
      else if (t < PRINT + SETTLE + SHOW + 0.9) { f = 1; U.uGlow.value = 0; est = "Terminado"; rotY = rotDest; if (fase !== "back") { fase = "back"; setRender(false); } }
      else if (lista.length > 1 && t < PRINT + SETTLE + SHOW + 0.9 + OUT) { f = 1 - ease((t - PRINT - SETTLE - SHOW - 0.9) / OUT); U.uGlow.value = 0.6; est = "Retirando"; fijo = false; if (fase !== "out") { fase = "out"; setRender(false); } }
      else { fase = ""; fijo = false; siguiente(); return; }
    } else if (M.foto) {
      // pieza libre: imprime → se desvanece → entra la foto real (barrido) → la foto se va → pieza siguiente (la pieza no vuelve)
      const T1 = PRINT + 0.5, T2 = T1 + 0.5, T3 = T2 + SHOW, T4 = T3 + 0.8;
      if (t < PRINT) { f = ease(t / PRINT); U.uGlow.value = 1; est = "Imprimiendo"; fase = "print"; }
      else if (t < T1) { f = 1; U.uGlow.value = Math.max(0, 1 - (t - PRINT) * 2); est = "Terminado"; fase = "done"; }
      else if (t < T2) { f = 1; U.uGlow.value = 0; est = "Terminado"; if (fase !== "out") { fase = "out"; host.classList.add("is-out"); } }
      else if (t < T3) {
        f = 1; U.uGlow.value = 0; est = "Pieza real";
        if (fase !== "show") {
          fase = "show"; host.classList.add("is-out"); setRender(true); // is-out también aquí: si un cuadro lento se saltó la fase anterior, la pieza igual se oculta
          if (hud.name) hud.name.textContent = M.foto.nombre;
          if (hud.mat) hud.mat.textContent = M.foto.material;
          if (!scope.classList.contains("is-cta")) {
            scope.classList.add("is-cta");
            const cta = scope.querySelector(".hero__morph"); if (cta) cta.removeAttribute("tabindex");
          }
        }
      }
      else if (t < T4) { f = 1; U.uGlow.value = 0; est = "Pieza real"; if (fase !== "leave") { fase = "leave"; setRender(false); } }
      else { fase = ""; if (lista.length > 1) { siguiente(); return; } host.classList.remove("is-out"); t0 = now; }
    } else {
      if (t < PRINT) { f = ease(t / PRINT); U.uGlow.value = 1; est = "Imprimiendo"; }
      else if (t < PRINT + HOLD) {
        f = 1; U.uGlow.value = Math.max(0, 1 - (t - PRINT) * 1.5); est = "Terminado";
        // celular: la primera pieza terminada convierte "a capa." en el botón "Ver productos" (igual que con los trofeos)
        if (!scope.classList.contains("is-cta")) {
          scope.classList.add("is-cta");
          const cta = scope.querySelector(".hero__morph"); if (cta) cta.removeAttribute("tabindex");
        }
      }
      else if (lista.length > 1 && t < PRINT + HOLD + OUT) { f = 1 - ease((t - PRINT - HOLD) / OUT); U.uGlow.value = 0.6; est = "Retirando"; }
      else if (lista.length > 1) { siguiente(); return; }
      else { f = 1; U.uGlow.value = 0; est = "Terminado"; }
    }

    const h = minY + (maxY - minY) * f;
    U.uCut.value = f >= 1 ? maxY + 1 : h;
    ghost.visible = f < 1;

    // boquilla
    const printing = t < PRINT;
    nozzle.visible = printing || (t < PRINT + 0.6);
    const b = Math.min(63, Math.max(0, Math.floor(((h - minY) / (maxY - minY)) * 64)));
    const ang = now / 1000 * 7.5, rr = radios[b] + 0.015;
    nozzle.position.set(Math.cos(ang) * rr, (printing ? h : maxY + (t - PRINT) * 0.6) + 0.01, Math.sin(ang) * rr);
    glow.intensity = printing ? 1.4 + Math.random() * 0.6 : 0;
    hot.visible = printing;

    // rotación y leve inclinación con el mouse (se anulan al pasar al render)
    if (!drag && !fijo) { vel *= 0.94; rotY += vel + dt * (reduce ? 0 : 0.28); }
    root.rotation.y = rotY;
    tiltX += ((fijo ? 0 : tx) - tiltX) * (fijo ? 0.12 : 0.05);

    const tg = camera.userData.target, d = camera.userData.dist;
    camera.position.set(0, tg.y + camera.userData.alto + tiltX * 3, d);
    camera.lookAt(tg);

    // HUD
    const verFoto = M.foto && (fase === "show" || fase === "leave"); // con la foto real, la ficha muestra la Línea Raqueta: 200 mm a 0,16 mm
    const zmm = verFoto ? 200 : (h - minY) * M.mm;
    if (hud.z) hud.z.textContent = zmm.toFixed(2).padStart(6, "0");
    if (hud.capa) hud.capa.textContent = String(Math.round(zmm / (verFoto ? 0.16 : M.capa))).padStart(4, "0");
    if (hud.pct) hud.pct.textContent = Math.round(f * 100) + "%";
    if (hud.bar) hud.bar.style.width = f * 100 + "%";
    if (hud.est) hud.est.textContent = est;

    if (fase !== "show" || t < PRINT + SETTLE + 1 || t > PRINT + SETTLE + SHOW - 0.3) renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
}
