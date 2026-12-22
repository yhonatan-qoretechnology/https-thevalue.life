import * as THREE from 'three';

/* El logo de The Value en 3D: cuatro losetas redondeadas con un corte circular
   hacia el centro y una esfera en medio. Se construye a partir del SVG de la marca
   (lienzo 64×64, losetas de 27,6 con radio 4,6, corte de radio 10,8, esfera 8,6). */
export const K = 0.075;                     // 64 px de la marca → 4,8 unidades
const R_TILE = 4.6, CUT = 10.8, C = 32;

function mapPt(x, y) { return new THREE.Vector2((x - C) * K, (C - y) * K); }

/* Contorno de la loseta de arriba a la izquierda, en coordenadas del SVG */
function tileOutline() {
  const a = 3.4, b = 31, r = R_TILE, pts = [];
  const corner = (cx, cy, a0, a1) => { for (let i = 0; i <= 8; i++) { const t = a0 + (a1 - a0) * i / 8; pts.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); } };
  const yc = C - Math.sqrt(CUT * CUT - (C - b) * (C - b));        // donde el corte toca los bordes
  corner(a + r, a + r, Math.PI, Math.PI * 1.5);                    // esquina superior izquierda
  corner(b - r, a + r, Math.PI * 1.5, Math.PI * 2);                // esquina superior derecha
  const a1 = Math.atan2(yc - C, b - C), a2 = Math.atan2(b - C, yc - C);
  pts.push([b, yc]);
  for (let i = 1; i < 16; i++) { const t = a1 + (a2 - a1) * i / 16; pts.push([C + CUT * Math.cos(t), C + CUT * Math.sin(t)]); }
  pts.push([yc, b]);
  corner(a + r, b - r, Math.PI * 0.5, Math.PI);                    // esquina inferior izquierda
  return pts;
}

/* Geometría de una loseta; sx, sy = 1 o -1 para reflejarla en los otros cuadrantes */
export function tileGeometry(sx, sy) {
  let v = tileOutline().map(([x, y]) => mapPt(C + (x - C) * sx, C + (y - C) * sy));
  if (THREE.ShapeUtils.isClockWise(v)) v = v.reverse();
  const shape = new THREE.Shape(v);
  const depth = 0.5;
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.16, bevelSize: 0.12, bevelSegments: 6, curveSegments: 10 });
  g.translate(0, 0, -depth / 2);
  g.computeVertexNormals();
  /* Centro de la loseta: hacia dónde se separa al abrirse */
  const c = new THREE.Vector2(); v.forEach(p => c.add(p)); c.divideScalar(v.length);
  return { geometry: g, center: c };
}

export const SPHERE_R = 8.6 * K;
