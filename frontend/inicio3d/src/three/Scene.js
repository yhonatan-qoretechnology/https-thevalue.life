import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { tileGeometry, SPHERE_R } from './markGeometry.js';
import { LEVELS } from '../config/states.js';

/* Escena 3D persistente: el logo de The Value pasa de piedra cerrada a arcilla y cristal,
   se desarma en «El problema», crece con el programa elegido y acumula capas en «300 días».
   La escena solo lee el estado (S) que mueve la línea de tiempo; no decide nada por su cuenta. */

const BRAND = ['#F07A2A', '#DC6070', '#B95C86', '#6D4399'];   // naranja → rosa → violeta
const STONE = '#B9A9B8';
const RINGS = ['#F39A6B', '#E06E92', '#8E63D2'];               // cimientos, potencial, transformar

function lerp(a, b, t) { return a + (b - a) * t; }
function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
/* Alto de la banda donde viven partículas y piedras: al salir por arriba vuelven por abajo, fuera de cámara */
const WRAP = 9;
function wrap(v, h) { const s = h * 2; return ((((v + h) % s) + s) % s) - h; }

export function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch (e) { return false; }
}

export default class StageScene {
  constructor(canvas, opts) {
    this.small = !!opts.small;
    this.reduce = !!opts.reduce;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: !this.small, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.small ? 1.5 : 1.75));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.setClearColor(0x000000, 0);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    this.camera.position.set(0, 0, 11);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = this.env;
    pmrem.dispose();

    this.buildLights();
    this.buildMark();
    this.buildRings();
    this.buildAtmosphere();

    this.pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    this.level = { cur: 1, target: 1 };
    this.cur = null;
    this.t = 0;
    this.spin = 0;
  }

  buildLights() {
    this.hemi = new THREE.HemisphereLight('#FFF1F6', '#6D4399', 0.7);
    this.key = new THREE.DirectionalLight('#FFD9BE', 2.2); this.key.position.set(4, 6, 6);
    this.rim = new THREE.DirectionalLight('#C99BEA', 1.6); this.rim.position.set(-6, 2, -4);
    this.core = new THREE.PointLight('#FFB27A', 0, 6, 1.6);
    this.scene.add(this.hemi, this.key, this.rim);
  }

  buildMark() {
    this.root = new THREE.Group();          // posición, escala, giro del capítulo
    this.mark = new THREE.Group();          // el logo (inclinado −12° como la marca)
    this.mark.rotation.z = THREE.MathUtils.degToRad(-12);
    this.root.add(this.mark);
    this.scene.add(this.root);

    const dirs = [[1, 1], [-1, 1], [1, -1], [-1, -1]];
    this.tiles = dirs.map(([sx, sy], i) => {
      const { geometry, center } = tileGeometry(sx, sy);
      const mat = new THREE.MeshPhysicalMaterial({ color: STONE, roughness: 0.85, metalness: 0, clearcoat: 0.2, clearcoatRoughness: 0.4, sheen: 0.6, sheenColor: new THREE.Color('#FFE3EC'), sheenRoughness: 0.6 });
      const mesh = new THREE.Mesh(geometry, mat);
      const out = new THREE.Vector3(center.x, center.y, 0).normalize();
      /* Dirección de las piezas sueltas en «El problema» (fija, no aleatoria) */
      const wander = new THREE.Vector3([1.4, -1.1, 0.9, -1.3][i], [0.9, 1.2, -1.1, -0.8][i], [0.6, -0.8, -0.5, 0.9][i]);
      const spinAxis = new THREE.Vector3([0.4, -0.7, 0.8, -0.3][i], [0.9, 0.3, -0.5, 0.8][i], [0.2, 0.6, 0.3, -0.5][i]).normalize();
      this.mark.add(mesh);
      return { mesh, mat, out, wander, spinAxis, brand: new THREE.Color(BRAND[i]), stone: new THREE.Color(STONE) };
    });

    /* Esfera de cristal con un núcleo que brilla */
    const glass = this.small
      ? new THREE.MeshPhysicalMaterial({ color: '#FFE4EF', roughness: 0.1, metalness: 0, transparent: true, opacity: 0.55, clearcoat: 1, envMapIntensity: 1.4 })
      : new THREE.MeshPhysicalMaterial({ color: '#FFF1F6', roughness: 0.06, metalness: 0, transmission: 1, thickness: 0.9, ior: 1.45, attenuationColor: new THREE.Color('#E2687A'), attenuationDistance: 2.2, clearcoat: 1, envMapIntensity: 1.3 });
    this.sphere = new THREE.Mesh(new THREE.SphereGeometry(SPHERE_R, 48, 32), glass);
    this.coreMat = new THREE.MeshStandardMaterial({ color: '#FFC79E', emissive: new THREE.Color('#FF9A62'), emissiveIntensity: 0 });
    this.coreMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(SPHERE_R * 0.42, 2), this.coreMat);
    this.sphere.add(this.coreMesh, this.core);
    this.mark.add(this.sphere);
  }

  buildRings() {
    this.rings = RINGS.map((col, i) => {
      const m = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.25, transparent: true, opacity: 0, clearcoat: 1, sheen: 0.4, sheenColor: new THREE.Color('#FFFFFF') });
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(2.45 + i * 0.22, 2.55 + i * 0.22, 0.2, 64, 1), m);
      mesh.position.y = -1.85 - i * 0.34;
      this.root.add(mesh);
      return { mesh, mat: m };
    });
  }

  buildAtmosphere() {
    /* Destellos de luz (capa de partículas) */
    const n = this.small ? 120 : 240, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    const palette = ['#FFFFFF', '#F7C6D6', '#D9C2F3', '#FFD8BF'].map(c => new THREE.Color(c));
    let seed = 11; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (rnd() - 0.5) * 22; pos[i * 3 + 1] = (rnd() - 0.5) * WRAP * 2; pos[i * 3 + 2] = -rnd() * 14 + 2;
      const c = palette[i % palette.length]; col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    this.sparkBase = pos.slice();
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const dot = document.createElement('canvas'); dot.width = dot.height = 64;
    const cx = dot.getContext('2d'), grd = cx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.4, 'rgba(255,255,255,.5)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
    cx.fillStyle = grd; cx.fillRect(0, 0, 64, 64);
    this.dotTex = new THREE.CanvasTexture(dot);
    this.sparks = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.12, map: this.dotTex, vertexColors: true, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.scene.add(this.sparks);

    /* Piedras de arcilla flotando alrededor */
    this.pebbles = [];
    const pg = new THREE.IcosahedronGeometry(1, 3);
    const pcols = ['#E9D9EA', '#F3CDBF', '#D8C7EE', '#F0D3DD'];
    for (let i = 0; i < (this.small ? 6 : 11); i++) {
      const m = new THREE.Mesh(pg, new THREE.MeshStandardMaterial({ color: pcols[i % 4], roughness: 0.9 }));
      const s = 0.08 + rnd() * 0.2;
      m.scale.set(s * (1 + rnd() * 0.4), s, s * (1 + rnd() * 0.3));
      m.position.set((rnd() - 0.5) * 18, (rnd() - 0.5) * WRAP * 2, -3.5 - rnd() * 7);
      m.userData = { base: m.position.clone(), ph: rnd() * 6.28, sp: 0.2 + rnd() * 0.4, ry: 0 };
      this.scene.add(m); this.pebbles.push(m);
    }

    /* Sombra suave bajo el objeto */
    const sh = document.createElement('canvas'); sh.width = sh.height = 128;
    const sx = sh.getContext('2d'), sg = sx.createRadialGradient(64, 64, 0, 64, 64, 64);
    sg.addColorStop(0, 'rgba(70,30,100,.35)'); sg.addColorStop(1, 'rgba(70,30,100,0)');
    sx.fillStyle = sg; sx.fillRect(0, 0, 128, 128);
    this.shadowTex = new THREE.CanvasTexture(sh);
    this.shadow = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ map: this.shadowTex, transparent: true, depthWrite: false }));
    this.shadow.rotation.x = -Math.PI / 2;
    this.scene.add(this.shadow);
  }

  setPointer(x, y) { this.pointer.tx = x; this.pointer.ty = y; }
  setLevel(i) { this.level.target = i; }
  /* Avance de la historia (0–1): el fondo 3D se desplaza con el scroll */
  setScroll(q) { this.scroll = q; }

  resize(w, h) {
    this.small = w < 901;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.fov = this.small ? 40 : 32;
    this.camera.updateProjectionMatrix();
  }

  /* S: estado del capítulo (lo mueve el scroll). live: el capítulo «Tu programa» está activo. dt en segundos */
  update(S, dt, live) {
    this.t += dt;
    const p = this.pointer, k = 1 - Math.pow(0.001, dt);
    p.x += (p.tx - p.x) * k * 0.6; p.y += (p.ty - p.y) * k * 0.6;
    const L = this.level; L.cur += (L.target - L.cur) * k * 0.5;
    const li = clamp(L.cur, 0, 2), a = LEVELS[Math.floor(li)], b = LEVELS[Math.min(2, Math.floor(li) + 1)], lf = li - Math.floor(li);
    const lvl = { scale: lerp(a.scale, b.scale, lf), spin: lerp(a.spin, b.spin, lf), gloss: lerp(a.gloss, b.gloss, lf), warm: lerp(a.warm, b.warm, lf) };
    const inLevel = live ? 1 : 0;

    /* Móvil: el objeto vive en la mitad de arriba y más pequeño */
    /* En móvil, con las capas de «300 días» el conjunto es más alto: sube y se encoge para no pisar el texto */
    const lay = this.small ? clamp(S.layers, 0, 3) / 3 : 0;
    const mx = this.small ? 0.22 : 1, my = this.small ? 0.5 : 1, oy = this.small ? 1.62 + lay * 0.8 : 0, ms = this.small ? 0.55 * (1 - lay * 0.15) : 1;
    const idle = this.reduce ? 0 : 1;
    const bob = Math.sin(this.t * 0.8) * 0.08 * idle;

    this.spin += dt * (0.12 + inLevel * lvl.spin * 0.35) * idle;
    const scale = S.s * ms * lerp(1, lvl.scale, inLevel);
    this.root.position.set(S.x * mx, S.y * my + oy + bob, S.z);
    this.root.scale.setScalar(scale * (S.show != null ? S.show : 1));
    this.root.rotation.set(S.rx + p.y * 0.12 * idle, S.ry + this.spin * (1 - S.open * 0.6) + p.x * 0.18 * idle, S.rz);

    /* Losetas: piedra cerrada → logo abierto; sueltas en «El problema» */
    const open = clamp(S.open, 0, 1), sc = clamp(S.scatter, 0, 1);
    const gloss = lerp(0.35, lerp(0.35, lvl.gloss, inLevel) + 0.2, open);
    this.tiles.forEach((tl, i) => {
      const gap = lerp(-0.1, 0.06, open) + sc * 0.2;
      tl.mesh.position.set(tl.out.x * gap + tl.wander.x * sc * 1.1, tl.out.y * gap + tl.wander.y * sc * 0.9, tl.wander.z * sc * 1.2);
      const r = sc * (1.2 + Math.sin(this.t * 0.6 + i) * 0.15 * idle);
      tl.mesh.quaternion.setFromAxisAngle(tl.spinAxis, r);
      tl.mat.color.copy(tl.stone).lerp(tl.brand, open);
      tl.mat.roughness = lerp(0.88, 0.3 - gloss * 0.18, open);
      tl.mat.clearcoat = lerp(0.15, 0.4 + gloss * 0.6, open);
      tl.mat.sheen = lerp(0.6, 0.25, open);
    });
    const coreOn = clamp(S.glow, 0, 1) * open;
    this.sphere.scale.setScalar(lerp(0.35, 1, open) * (1 - sc * 0.35));
    this.coreMat.emissiveIntensity = coreOn * 2.4 * (1 + Math.sin(this.t * 1.6) * 0.08 * idle);
    this.core.intensity = coreOn * 6;

    /* Capas de los 300 días */
    this.rings.forEach((r, i) => {
      const v = clamp(S.layers - i, 0, 1);
      r.mat.opacity = v * 0.94;
      r.mesh.scale.set(lerp(0.6, 1, v), lerp(0.2, 1, v), lerp(0.6, 1, v));
      r.mesh.visible = v > 0.01;
    });

    /* Luz: fría o cálida según el capítulo y el programa */
    const warm = clamp(lerp(S.warm, lvl.warm, inLevel), 0, 1);
    this.key.color.setRGB(1, lerp(0.88, 0.8, warm), lerp(0.96, 0.68, warm));
    this.key.intensity = lerp(1.7, 2.6, warm);
    this.rim.intensity = lerp(2.0, 1.2, warm);

    /* Sombra bajo el objeto */
    this.shadow.position.set(this.root.position.x, this.root.position.y - 2.6 * scale - 0.3, this.root.position.z);
    this.shadow.scale.setScalar(scale * (1 - sc * 0.3));
    this.shadow.material.opacity = 0.7 * open;

    /* Partículas y piedras: suben con el scroll, cada capa a su velocidad (más cerca, más rápido) */
    const q = this.reduce ? 0 : (this.scroll || 0);
    if (q !== this.lastQ) {
      this.lastQ = q;
      const pa = this.sparks.geometry.attributes.position, b = this.sparkBase;
      for (let i = 0; i < b.length; i += 3) {
        const depth = 0.45 + (b[i + 2] + 12) / 14;
        pa.array[i + 1] = wrap(b[i + 1] + q * 30 * depth, WRAP);
        pa.array[i] = b[i] + Math.sin(q * 9.42 + b[i + 2]) * 0.35 * depth;
      }
      pa.needsUpdate = true;
    }
    this.sparks.rotation.y = this.t * 0.01 * idle + p.x * 0.05 + Math.sin(q * 6.283) * 0.18;
    this.sparks.rotation.z = q * 0.25;
    this.sparks.position.y = Math.sin(this.t * 0.2) * 0.2 * idle;
    this.pebbles.forEach(m => {
      const u = m.userData, depth = 0.5 + (u.base.z + 10) / 8;
      m.position.set(u.base.x + p.x * 0.3 * (1 + u.base.z * -0.08) + Math.sin(q * 6.283 + u.ph) * 0.6,
        wrap(u.base.y + q * 34 * depth, WRAP) + Math.sin(this.t * u.sp + u.ph) * 0.25 * idle, u.base.z);
      u.ry += dt * u.sp * 0.3 * idle;
      m.rotation.set(q * 6 * u.sp + u.ph, u.ry + q * 4, q * 3 * u.sp);
    });

    this.camera.position.set(p.x * 0.35 * idle, p.y * 0.2 * idle, S.cam || 11);
    this.camera.lookAt(0, this.small ? 0.6 : 0, 0);
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.scene.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.dispose());
    });
    this.env.dispose(); this.dotTex.dispose(); this.shadowTex.dispose();
    this.renderer.dispose();
  }
}
