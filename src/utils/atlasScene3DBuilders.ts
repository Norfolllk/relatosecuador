import * as THREE from 'three';
import { BaseAtlasEntry } from '../data/timelineAtlasBaseData';
import { Scene3DBiome, Scene3DImagePalette } from './atlasScene3DStore';

const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

export function seededNoise(x: number, z: number): number {
  const n = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453;
  return n - Math.floor(n);
}

export function disposeObjectTree(root: THREE.Object3D): void {
  const disposedGeos = new Set<THREE.BufferGeometry>();
  const disposedMats = new Set<THREE.Material>();
  const disposedTex = new Set<THREE.Texture>();

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry && !disposedGeos.has(mesh.geometry)) {
      disposedGeos.add(mesh.geometry);
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const mat of mats) {
        if (disposedMats.has(mat)) continue;
        disposedMats.add(mat);
        const std = mat as THREE.MeshStandardMaterial;
        if (std.map && !disposedTex.has(std.map)) {
          disposedTex.add(std.map);
          std.map.dispose();
        }
        mat.dispose();
      }
    }
  });
}

export function createSurfaceTexture(
  baseHex: string,
  accentHex: string,
  grainAlpha = 0.14,
  repeat = 4,
  maxAniso = 4
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 1600; i++) {
      const rx = seededNoise(i, 1.7) * size;
      const ry = seededNoise(2.3, i) * size;
      const rw = 2 + seededNoise(i, 4.1) * 9;
      const rh = 2 + seededNoise(i, 8.9) * 8;
      ctx.globalAlpha = grainAlpha * (0.4 + seededNoise(i, 3.3) * 0.6);
      ctx.fillStyle = i % 2 === 0 ? accentHex : '#292218';
      ctx.fillRect(rx, ry, rw, rh);
    }
    ctx.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = maxAniso;
  return tex;
}

export function createStrataTexture(
  strataHexes: [string, string, string] = ['#b39068', '#866547', '#5a4330'],
  includeCobbles = true,
  maxAniso = 4
): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0.0, strataHexes[0]);
    grad.addColorStop(0.32, strataHexes[0]);
    grad.addColorStop(0.36, strataHexes[1]);
    grad.addColorStop(0.68, strataHexes[1]);
    grad.addColorStop(0.72, strataHexes[2]);
    grad.addColorStop(1.0, strataHexes[2]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    for (let layer = 0; layer < 8; layer++) {
      const yBase = (layer / 8) * h + 14;
      ctx.beginPath();
      ctx.strokeStyle = layer % 2 === 0 ? 'rgba(42,30,18,0.38)' : 'rgba(235,215,185,0.22)';
      ctx.lineWidth = layer % 3 === 0 ? 3.5 : 1.8;
      for (let x = 0; x <= w; x += 10) {
        const y = yBase + Math.sin(x * 0.025 + layer * 1.3) * 6 + Math.cos(x * 0.06 + layer) * 2.5;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    if (includeCobbles) {
      for (let i = 0; i < 200; i++) {
        const rx = seededNoise(i, 13.7) * w;
        const ry = 22 + seededNoise(i, 29.1) * (h - 36);
        const rw = 6 + seededNoise(i, 41.3) * 18;
        const rh = 3 + seededNoise(i, 53.9) * 9;
        ctx.fillStyle =
          i % 3 === 0
            ? 'rgba(215,198,172,0.26)'
            : i % 3 === 1
            ? 'rgba(58,44,32,0.32)'
            : 'rgba(130,112,92,0.24)';
        ctx.beginPath();
        ctx.ellipse(rx, ry, rw * 0.5, rh * 0.5, seededNoise(i, 7) * 0.4 - 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(3, 1);
  tex.anisotropy = maxAniso;
  return tex;
}

/**
 * Signature circular museum island pedestal with brushed gold/brass rim ring
 * matching the "Visitar lugar 3D" dioramas (Real Alto / Valdivia, Machalilla–Chorrera).
 */
export function addMuseumPedestal(
  group: THREE.Group,
  topHex: string,
  edgeHex: string,
  radius = 19.2,
  height = 2.5,
  strataHexes?: [string, string, string],
  maxAniso = 4
): void {
  const topTex = createSurfaceTexture(topHex, '#eae4d2', 0.08, 6, maxAniso);
  const topMat = new THREE.MeshStandardMaterial({
    map: topTex,
    roughness: 0.94,
    metalness: 0.02,
  });

  const sideMat = strataHexes
    ? new THREE.MeshStandardMaterial({
        map: createStrataTexture(strataHexes, true, maxAniso),
        roughness: 0.94,
        metalness: 0.02,
      })
    : new THREE.MeshStandardMaterial({
        color: edgeHex,
        roughness: 0.95,
        metalness: 0.02,
      });

  const discGeo = new THREE.CylinderGeometry(radius, radius * 1.03, height, 64);
  const disc = new THREE.Mesh(discGeo, [sideMat, topMat, sideMat]);
  disc.position.y = -height * 0.5;
  disc.receiveShadow = true;
  group.add(disc);

  // Polished brushed brass/gold rim ring (matching historia-ecuador-3d a2())
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(radius + 0.1, 0.16, 10, 72),
    new THREE.MeshStandardMaterial({
      color: '#c99f45',
      roughness: 0.3,
      metalness: 0.85,
    })
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = -0.1;
  group.add(rim);

  // Subtle lower brass trim line for crisp museum plinth finish
  const lowerRim = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 1.03 + 0.06, 0.08, 8, 72),
    new THREE.MeshStandardMaterial({
      color: '#8f6f2b',
      roughness: 0.42,
      metalness: 0.78,
    })
  );
  lowerRim.rotation.x = Math.PI / 2;
  lowerRim.position.y = -height + 0.12;
  group.add(lowerRim);
}

function createMistTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, 6, size / 2, size / 2, size / 2);
    g.addColorStop(0, 'rgba(246,250,252,0.52)');
    g.addColorStop(0.5, 'rgba(232,242,248,0.22)');
    g.addColorStop(1, 'rgba(232,242,248,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLabelTexture(title: string, subtitle: string, accentHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 560;
  canvas.height = 176;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#faf7f0';
    ctx.fillRect(0, 0, 560, 176);
    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 0, 16, 176);
    ctx.strokeStyle = '#c99f45';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, 554, 170);
    ctx.fillStyle = '#292218';
    ctx.font = 'bold 27px system-ui, sans-serif';
    const clipped = title.length > 32 ? `${title.slice(0, 31)}…` : title;
    ctx.fillText(clipped, 34, 76);
    ctx.fillStyle = '#5c5244';
    ctx.font = '19px system-ui, sans-serif';
    const clippedSub = subtitle.length > 46 ? `${subtitle.slice(0, 45)}…` : subtitle;
    ctx.fillText(clippedSub, 34, 120);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function addMuseumPlaque(
  group: THREE.Group,
  title: string,
  subtitle: string,
  accentHex: string,
  zPos: number,
  maxAniso: number
): void {
  const tex = createLabelTexture(title, subtitle, accentHex);
  tex.anisotropy = maxAniso;
  const frameMat = new THREE.MeshStandardMaterial({ color: '#3b3024', roughness: 0.72, metalness: 0.2 });
  const faceMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.52 });
  const legGeo = new THREE.CylinderGeometry(0.08, 0.1, 1.3, 8);
  const legL = new THREE.Mesh(legGeo, frameMat);
  legL.position.set(-1.55, 0.4, 0);
  const legR = legL.clone();
  legR.position.x = 1.55;
  const back = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.65, 0.12), frameMat);
  back.position.set(0, 1.25, -0.04);
  back.castShadow = true;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(4.94, 1.44), faceMat);
  face.position.set(0, 1.25, 0.04);
  const plaque = new THREE.Group();
  plaque.add(legL, legR, back, face);
  plaque.position.set(0, 0, zPos);
  plaque.rotation.x = -0.26;
  group.add(plaque);
}

function createPotteryJar(mat: THREE.Material, scale = 1): THREE.Group {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.14, 0.0),
    new THREE.Vector2(0.24, 0.18),
    new THREE.Vector2(0.26, 0.36),
    new THREE.Vector2(0.15, 0.52),
    new THREE.Vector2(0.11, 0.62),
    new THREE.Vector2(0.16, 0.69),
  ];
  const g = new THREE.Group();
  const jar = new THREE.Mesh(new THREE.LatheGeometry(pts, 14), mat);
  jar.castShadow = true;
  g.add(jar);
  g.scale.setScalar(scale);
  return g;
}

function createRoundHut(
  adobeMat: THREE.Material,
  thatchMat: THREE.Material,
  woodMat: THREE.Material,
  darkMat: THREE.Material,
  scale = 1
): THREE.Group {
  const g = new THREE.Group();
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.28, 0.2, 16), darkMat);
  plinth.position.y = 0.1;
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.08, 1.12, 16), adobeMat);
  wall.position.y = 0.72;
  wall.castShadow = true;
  wall.receiveShadow = true;
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.74, 0.18), darkMat);
  door.position.set(0, 0.54, 0.98);
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.1, 0.24), woodMat);
  lintel.position.set(0, 0.94, 0.98);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.52, 1.28, 16), thatchMat);
  roof.position.y = 1.88;
  roof.castShadow = true;
  const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.2, 0.18, 8), woodMat);
  finial.position.y = 2.52;
  g.add(plinth, wall, door, lintel, roof, finial);
  g.scale.setScalar(scale);
  return g;
}

function createStiltHouse(
  woodMat: THREE.Material,
  plankMat: THREE.Material,
  thatchMat: THREE.Material,
  darkMat: THREE.Material,
  scale = 1
): THREE.Group {
  const g = new THREE.Group();
  const postGeo = new THREE.CylinderGeometry(0.08, 0.09, 1.15, 6);
  for (const px of [-1.25, 0, 1.25]) {
    for (const pz of [-0.78, 0.78]) {
      const p = new THREE.Mesh(postGeo, woodMat);
      p.position.set(px, 0.57, pz);
      p.castShadow = true;
      g.add(p);
    }
  }
  const deck = new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.14, 1.98), plankMat);
  deck.position.y = 1.14;
  deck.castShadow = true;
  deck.receiveShadow = true;
  g.add(deck);

  const railF = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.08, 0.08), woodMat);
  railF.position.set(0, 1.62, 0.92);
  const railL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.86), woodMat);
  railL.position.set(-1.38, 1.62, 0);
  const railR = railL.clone();
  railR.position.x = 1.38;
  g.add(railF, railL, railR);

  const room = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.95, 1.35), plankMat);
  room.position.set(0, 1.66, -0.22);
  room.castShadow = true;
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.76, 0.12), darkMat);
  door.position.set(0, 1.56, 0.45);
  g.add(room, door);

  const roofPostGeo = new THREE.CylinderGeometry(0.06, 0.06, 1.18, 6);
  for (const px of [-1.32, 1.32]) {
    for (const pz of [-0.88, 0.88]) {
      const rp = new THREE.Mesh(roofPostGeo, woodMat);
      rp.position.set(px, 1.8, pz);
      g.add(rp);
    }
  }

  const roofShape = new THREE.Shape();
  roofShape.moveTo(-1.32, 0);
  roofShape.lineTo(0, 1.48);
  roofShape.lineTo(1.32, 0);
  roofShape.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(roofShape, { depth: 3.45, bevelEnabled: false });
  roofGeo.rotateY(Math.PI / 2);
  roofGeo.translate(-1.725, 2.28, 0);
  const roof = new THREE.Mesh(roofGeo, thatchMat);
  roof.castShadow = true;
  g.add(roof);

  for (let s = 0; s < 5; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.09, 0.24), plankMat);
    step.position.set(0.45, 0.2 + s * 0.22, 1.62 - s * 0.22);
    g.add(step);
  }
  g.scale.setScalar(scale);
  return g;
}

function createRectHouse(
  adobeMat: THREE.Material,
  thatchMat: THREE.Material,
  woodMat: THREE.Material,
  darkMat: THREE.Material,
  scale = 1
): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.22, 1.65), darkMat);
  base.position.y = 0.11;
  const wall = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.15, 1.45), adobeMat);
  wall.position.y = 0.78;
  wall.castShadow = true;
  wall.receiveShadow = true;
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.74, 0.14), darkMat);
  door.position.set(0, 0.56, 0.7);
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.1, 0.2), woodMat);
  lintel.position.set(0, 0.96, 0.7);
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-0.98, 0);
  roofShape.lineTo(0, 1.05);
  roofShape.lineTo(0.98, 0);
  roofShape.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(roofShape, { depth: 2.86, bevelEnabled: false });
  roofGeo.rotateY(Math.PI / 2);
  roofGeo.translate(-1.43, 1.32, 0);
  const roof = new THREE.Mesh(roofGeo, thatchMat);
  roof.castShadow = true;
  g.add(base, wall, door, lintel, roof);
  g.scale.setScalar(scale);
  return g;
}

/** Articulated villager matching Q() in historia-ecuador-3d */
function createVillagerRich(
  tunicHex: string,
  pantsHex = '#5c4632',
  tool: 'none' | 'staff' | 'basket' = 'none',
  scale = 1
): THREE.Group {
  const g = new THREE.Group();
  const tunicMat = new THREE.MeshStandardMaterial({ color: tunicHex, roughness: 0.85 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsHex, roughness: 0.88 });
  const skinMat = new THREE.MeshStandardMaterial({ color: '#b57b52', roughness: 0.78 });
  const hairMat = new THREE.MeshStandardMaterial({ color: '#261d17', roughness: 0.9 });

  const legGeo = new THREE.CylinderGeometry(0.065, 0.055, 0.44, 7);
  const legL = new THREE.Mesh(legGeo, pantsMat);
  legL.position.set(-0.08, 0.22, 0);
  const legR = legL.clone();
  legR.position.x = 0.08;

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.56, 8), tunicMat);
  torso.position.y = 0.68;
  torso.castShadow = true;

  const shoulders = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.2), tunicMat);
  shoulders.position.y = 0.9;

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), skinMat);
  head.position.y = 1.12;
  head.castShadow = true;

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.138, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.62),
    hairMat
  );
  hair.position.set(0, 1.15, -0.02);

  g.add(legL, legR, torso, shoulders, head, hair);

  if (tool === 'staff') {
    const staff = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.026, 1.38, 6),
      new THREE.MeshStandardMaterial({ color: '#6b4728', roughness: 0.88 })
    );
    staff.position.set(0.26, 0.68, 0.08);
    staff.rotation.z = -0.08;
    g.add(staff);
  } else if (tool === 'basket') {
    const basket = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.12, 0.2, 9),
      new THREE.MeshStandardMaterial({ color: '#c4a466', roughness: 0.92 })
    );
    basket.position.set(0.24, 0.56, 0.18);
    g.add(basket);
  }

  g.scale.setScalar(scale);
  return g;
}

function createLlama(coatMat: THREE.Material, legMat: THREE.Material, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.4, 0.86), coatMat);
  body.position.y = 0.68;
  body.castShadow = true;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.62, 8), coatMat);
  neck.position.set(0, 1.08, 0.36);
  neck.rotation.x = 0.18;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.34), coatMat);
  head.position.set(0, 1.38, 0.48);
  const earL = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.14, 6), coatMat);
  earL.position.set(-0.07, 1.52, 0.4);
  const earR = earL.clone();
  earR.position.x = 0.07;
  g.add(body, neck, head, earL, earR);
  for (const [lx, lz] of [
    [-0.14, 0.28],
    [0.14, 0.28],
    [-0.14, -0.28],
    [0.14, -0.28],
  ] as [number, number][]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.036, 0.52, 6), legMat);
    leg.position.set(lx, 0.26, lz);
    g.add(leg);
  }
  g.scale.setScalar(scale);
  return g;
}

/** Curved palm tree matching s2() in historia-ecuador-3d */
function createCurvedPalm(trunkMat: THREE.Material, frondMat: THREE.Material, height = 3.6): THREE.Group {
  const g = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.28, height * 0.45, 0.1),
    new THREE.Vector3(0.16, height, 0),
  ]);
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(curve, 8, 0.12, 6, false), trunkMat);
  trunk.castShadow = true;
  g.add(trunk);

  const frondGeo = new THREE.BoxGeometry(1.65, 0.07, 0.34);
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const frond = new THREE.Mesh(frondGeo, frondMat);
    frond.position.set(0.16 + Math.cos(ang) * 0.68, height - 0.05, Math.sin(ang) * 0.68);
    frond.rotation.y = -ang;
    frond.rotation.z = -0.34;
    frond.castShadow = true;
    g.add(frond);
  }
  return g;
}

/** Rounded canopy tree matching o2() in historia-ecuador-3d */
function createCanopyTree(trunkMat: THREE.Material, leafMat: THREE.Material, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11 * scale, 0.18 * scale, 1.5 * scale, 6), trunkMat);
  trunk.position.y = 0.75 * scale;
  trunk.castShadow = true;
  const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(0.86 * scale, 1), leafMat);
  crown.position.y = 1.65 * scale;
  crown.scale.set(1.18, 0.82, 1.06);
  crown.castShadow = true;
  crown.receiveShadow = true;
  g.add(trunk, crown);
  return g;
}

/** Animated campfire pit matching c2() in historia-ecuador-3d */
function createCampfire(x: number, y: number, z: number): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  const stoneMat = new THREE.MeshStandardMaterial({ color: '#5f5b55', roughness: 0.92 });
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.19, 0), stoneMat);
    st.position.set(Math.cos(a) * 0.48, 0.08, Math.sin(a) * 0.48);
    g.add(st);
  }
  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(0.28, 0.78, 7),
    new THREE.MeshBasicMaterial({ color: '#ffa733', transparent: true, opacity: 0.92 })
  );
  flame.position.y = 0.4;
  flame.userData.isFlame = true;
  g.add(flame);

  const glow = new THREE.PointLight('#ff8c22', 4.2, 11);
  glow.position.y = 0.85;
  g.add(glow);
  return g;
}

function createBird(colorHex: string, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.55 });
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.65, 6), mat);
  body.rotation.x = Math.PI / 2;
  const wingGeo = new THREE.BoxGeometry(1.1, 0.04, 0.22);
  const wL = new THREE.Mesh(wingGeo, mat);
  wL.position.set(-0.52, 0.08, 0.02);
  wL.rotation.set(0.05, 0.26, 0.2);
  const wR = new THREE.Mesh(wingGeo, mat);
  wR.position.set(0.52, 0.08, 0.02);
  wR.rotation.set(0.05, -0.26, -0.2);
  const tailGeo = new THREE.BoxGeometry(0.05, 0.03, 0.36);
  const tL = new THREE.Mesh(tailGeo, mat);
  tL.position.set(-0.08, 0, -0.44);
  tL.rotation.y = -0.25;
  const tR = new THREE.Mesh(tailGeo, mat);
  tR.position.set(0.08, 0, -0.44);
  tR.rotation.y = 0.25;
  g.add(body, wL, wR, tL, tR);
  g.scale.setScalar(scale);
  return g;
}

function createDugoutCanoe(hullMat: THREE.Material, innerMat: THREE.Material, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.26, 0.56), hullMat);
  hull.position.y = 0.14;
  hull.castShadow = true;
  const prowL = new THREE.Mesh(new THREE.ConeGeometry(0.29, 0.68, 6), hullMat);
  prowL.rotation.z = Math.PI / 2;
  prowL.position.set(-1.42, 0.19, 0);
  const prowR = new THREE.Mesh(new THREE.ConeGeometry(0.29, 0.68, 6), hullMat);
  prowR.rotation.z = -Math.PI / 2;
  prowR.position.set(1.42, 0.19, 0);
  const hollow = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.08, 0.42), innerMat);
  hollow.position.y = 0.25;
  for (const sx of [-0.52, 0.48]) {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.44), hullMat);
    seat.position.set(sx, 0.29, 0);
    g.add(seat);
  }
  g.add(hull, prowL, prowR, hollow);
  g.scale.setScalar(scale);
  return g;
}

function createToucan(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const blackMat = new THREE.MeshStandardMaterial({ color: '#1b1d1f', roughness: 0.55 });
  const yellowMat = new THREE.MeshStandardMaterial({ color: '#f3cb2f', roughness: 0.5 });
  const billMat = new THREE.MeshStandardMaterial({ color: '#eb8d1f', roughness: 0.42 });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), blackMat);
  body.scale.set(0.9, 1.15, 0.9);
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), yellowMat);
  chest.position.set(0, 0.03, 0.07);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), blackMat);
  head.position.set(0, 0.18, 0.03);
  const bill = new THREE.Mesh(new THREE.ConeGeometry(0.056, 0.34, 6), billMat);
  bill.rotation.x = Math.PI / 2 + 0.14;
  bill.position.set(0, 0.18, 0.24);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 0.04), blackMat);
  tail.position.set(0, -0.2, -0.07);
  tail.rotation.x = 0.24;
  g.add(body, chest, head, bill, tail);
  g.scale.setScalar(scale);
  return g;
}

/**
 * Adds distant rolling mountain/hill domes along the rear arc (matching Real Alto / Machalilla).
 */
function addBackdropHills(
  group: THREE.Group,
  radius: number,
  colors: [string, string],
  count = 9,
  maxHeight = 5.4
): void {
  const m1 = new THREE.MeshStandardMaterial({ color: colors[0], roughness: 0.94 });
  const m2 = new THREE.MeshStandardMaterial({ color: colors[1], roughness: 0.94 });
  for (let i = 0; i < count; i++) {
    const a = Math.PI * 1.04 + (i / Math.max(1, count - 1)) * Math.PI * 0.92;
    const dist = radius - 1.2 + (i % 2) * 1.2;
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(4.6 + (i % 3) * 1.3, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
      i % 2 === 0 ? m1 : m2
    );
    dome.scale.set(1.4, (0.42 + (i % 3) * 0.16) * (maxHeight / 4.2), 0.95);
    dome.position.set(Math.cos(a) * dist * 0.92, -0.1, Math.sin(a) * dist * 0.85 - 1.5);
    group.add(dome);
  }
}

/**
 * 1) Cultura Cerro Narrío — Circular Brass-Rimmed Museum Island (like Real Alto & Machalilla)
 */
export function buildCerroNarrioDiorama(
  elevScale: number,
  entry: BaseAtlasEntry,
  maxAniso: number
): THREE.Group {
  const group = new THREE.Group();
  const R = 19.6;
  const es = Math.max(0.75, elevScale);

  addMuseumPedestal(group, '#cbb887', '#755b3e', R, 2.5, ['#b99b6d', '#866547', '#5a4330'], maxAniso);
  addBackdropHills(group, R, ['#8d9868', '#a0a672'], 9, 5.2 * es);

  const stoneMat = new THREE.MeshStandardMaterial({ color: '#7e715d', roughness: 0.9 });
  const adobeMat = new THREE.MeshStandardMaterial({ color: '#d8c298', roughness: 0.88 });
  const thatchMat = new THREE.MeshStandardMaterial({ color: '#c49d4c', roughness: 0.94 });
  const woodMat = new THREE.MeshStandardMaterial({ color: '#6b4728', roughness: 0.86 });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#45382a', roughness: 0.92 });
  const potMat = new THREE.MeshStandardMaterial({ color: '#b84c2a', roughness: 0.56 });
  const matReed = new THREE.MeshStandardMaterial({ color: '#d4bb82', roughness: 0.95 });
  const llamaCoat = new THREE.MeshStandardMaterial({ color: '#ede3ce', roughness: 0.92 });
  const llamaLeg = new THREE.MeshStandardMaterial({ color: '#8f7960', roughness: 0.9 });
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#63472d', roughness: 0.9 });
  const leafA = new THREE.MeshStandardMaterial({ color: '#648341', roughness: 0.9 });
  const leafB = new THREE.MeshStandardMaterial({ color: '#4f7337', roughness: 0.9 });

  // Twin flanking curved turquoise rivers wrapping around the base of the hill
  const riverMat = new THREE.MeshPhysicalMaterial({
    color: '#3f9bb0',
    roughness: 0.14,
    metalness: 0.06,
    clearcoat: 0.85,
  });
  for (const side of [-1, 1]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 16.5, 0.08, -7.2),
      new THREE.Vector3(side * 12.8, 0.08, -1.2),
      new THREE.Vector3(side * 11.4, 0.08, 6.2),
      new THREE.Vector3(side * 6.5, 0.08, 14.5),
    ]);
    const river = new THREE.Mesh(new THREE.TubeGeometry(curve, 26, 1.35, 6, false), riverMat);
    river.scale.set(1, 0.08, 1);
    group.add(river);
  }

  // Concentric oval stepped earthen terraces with stone retaining walls
  const tiers = [
    { rx: 10.6, rz: 8.6, y: 0.0, h: 1.45 * es, col: '#b89f72' },
    { rx: 8.1, rz: 6.6, y: 1.45 * es, h: 1.55 * es, col: '#c4ab7c' },
    { rx: 5.7, rz: 4.7, y: 3.0 * es, h: 1.5 * es, col: '#d2ba8a' },
  ];
  tiers.forEach((t, idx) => {
    const cyl = new THREE.Mesh(
      new THREE.CylinderGeometry(1, 1.06, t.h, 36),
      new THREE.MeshStandardMaterial({ color: t.col, roughness: 0.94 })
    );
    cyl.scale.set(t.rx, 1, t.rz);
    cyl.position.set(0, t.y + t.h * 0.5, -1.0);
    cyl.castShadow = true;
    cyl.receiveShadow = true;
    group.add(cyl);

    // Stone retaining band around each terrace lip
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.01, 0.026, 6, 48),
      stoneMat
    );
    ring.rotation.x = Math.PI / 2;
    ring.scale.set(t.rx, t.rz, 1.0);
    ring.position.set(0, t.y + t.h - 0.14, -1.0);
    group.add(ring);

    if (idx === 2) {
      // Summit ceremonial plaza reed mats & terracotta jars
      const topY = t.y + t.h;
      const mat1 = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.06, 1.7), matReed);
      mat1.position.set(-1.1, topY + 0.03, -0.6);
      const mat2 = mat1.clone();
      mat2.position.set(1.5, topY + 0.03, -1.2);
      group.add(mat1, mat2);

      for (const [jx, jz, sc] of [
        [-1.6, -0.7, 1.0],
        [-0.9, -0.3, 0.8],
        [-0.4, -0.9, 1.1],
        [1.2, -1.3, 0.95],
        [1.9, -1.0, 0.8],
      ] as [number, number, number][]) {
        const jar = createPotteryJar(potMat, sc);
        jar.position.set(jx, topY + 0.06, jz);
        group.add(jar);
      }

      // Summit ring of 6 round adobe/thatch huts + 1 rectangular council house
      for (let h = 0; h < 6; h++) {
        const a = Math.PI * 0.9 + (h / 5) * Math.PI * 1.2;
        const hx = Math.cos(a) * 4.25;
        const hz = Math.sin(a) * 3.35 - 1.0;
        const hut = createRoundHut(adobeMat, thatchMat, woodMat, darkMat, 0.72);
        hut.position.set(hx, topY - 0.04, hz);
        hut.rotation.y = Math.atan2(-hx, -hz - 1.0);
        group.add(hut);
      }
      const hall = createRectHouse(adobeMat, thatchMat, woodMat, darkMat, 0.72);
      hall.position.set(0.2, topY - 0.04, -3.5);
      group.add(hall);

      // Animated ceremonial fire pit in summit plaza center
      group.add(createCampfire(0.2, topY, 0.65));

      // Villagers at the summit plaza
      const v1 = createVillagerRich('#b85d38', '#5c4632', 'staff', 0.86);
      v1.position.set(0.9, topY, 0.3);
      v1.rotation.y = -0.6;
      const v2 = createVillagerRich('#c99552', '#4a3b2c', 'basket', 0.82);
      v2.position.set(-1.3, topY, 0.4);
      v2.rotation.y = 0.8;
      group.add(v1, v2);
    }
  });

  // Middle terrace adobe houses + wooden llama corral with composite llamas
  const midY = (1.45 + 1.55) * es;
  for (let i = 0; i < 6; i++) {
    const a = Math.PI * 0.12 + i * 0.56;
    if (i === 1) continue; // reserve east-front for llama corral
    const hx = Math.cos(a) * 6.95;
    const hz = Math.sin(a) * 5.65 - 1.0;
    const house = i % 2 === 0
      ? createRoundHut(adobeMat, thatchMat, woodMat, darkMat, 0.68)
      : createRectHouse(adobeMat, thatchMat, woodMat, darkMat, 0.64);
    house.position.set(hx, midY - 0.04, hz);
    house.rotation.y = Math.atan2(-hx, -hz - 1.0);
    group.add(house);
  }

  // Front stone stairway climbing from ground plaza up to summit
  for (let s = 0; s < 14; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.34 * es, 0.58), stoneMat);
    step.position.set(-0.2, s * 0.32 * es + 0.16, 8.9 - s * 0.48);
    step.castShadow = true;
    step.receiveShadow = true;
    group.add(step);
  }

  // Llama corral on lower eastern terrace
  const corralGroup = new THREE.Group();
  corralGroup.position.set(6.4, 1.45 * es, 3.3);
  for (let p = 0; p < 4; p++) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.1, 0.08), woodMat);
    f.position.set(0, 0.36 + (p % 2) * 0.32, p < 2 ? -1.4 : 1.4);
    corralGroup.add(f);
    const fs = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 2.8), woodMat);
    fs.position.set(p < 2 ? -1.6 : 1.6, 0.36 + (p % 2) * 0.32, 0);
    corralGroup.add(fs);
  }
  for (const [lx, lz, rot] of [
    [-0.75, -0.4, 0.4],
    [0.5, -0.2, -0.8],
    [-0.1, 0.6, 1.1],
    [0.9, 0.55, -2.0],
  ] as [number, number, number][]) {
    const ll = createLlama(llamaCoat, llamaLeg, 0.85);
    ll.position.set(lx, 0, lz);
    ll.rotation.y = rot;
    corralGroup.add(ll);
  }
  group.add(corralGroup);

  // Ground-level foreground Spondylus shell exchange terrace (matching user's view 3!)
  const exMat = new THREE.MeshStandardMaterial({ color: '#c43e48', roughness: 0.42 });
  const woven = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.06, 2.8), matReed);
  woven.position.set(-2.2, 0.03, 11.4);
  group.add(woven);

  // Basket of red Spondylus shells + ceramic bowls
  const basket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65, 0.5, 0.48, 12),
    new THREE.MeshStandardMaterial({ color: '#b89452', roughness: 0.92 })
  );
  basket.position.set(-3.3, 0.24, 11.4);
  group.add(basket);
  for (let i = 0; i < 6; i++) {
    const shell = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), exMat);
    shell.position.set(-3.3 + Math.cos(i) * 0.28, 0.5, 11.4 + Math.sin(i) * 0.25);
    group.add(shell);
  }
  for (let j = 0; j < 4; j++) {
    const jar = createPotteryJar(potMat, 0.9 + (j % 2) * 0.25);
    jar.position.set(-1.3 + j * 0.55, 0.06, 11.2 + (j % 2) * 0.45);
    group.add(jar);
  }

  // Coastal traders & Andean family exchanging Spondylus shells
  for (const [vx, vz, rot, hex, tool] of [
    [-4.3, 11.1, 1.35, '#ebe0c5', 'none'],
    [-3.7, 10.3, 0.95, '#e2d2b0', 'staff'],
    [-1.4, 12.1, -2.0, '#c07336', 'basket'],
    [-0.4, 11.4, -1.65, '#8f4722', 'none'],
    [1.8, 10.4, -0.4, '#b57b42', 'staff'],
    [2.9, 11.2, -0.8, '#a06035', 'none'],
  ] as [number, number, number, string, 'none' | 'staff' | 'basket'][]) {
    const p = createVillagerRich(hex, '#574330', tool, 1.0);
    p.position.set(vx, 0, vz);
    p.rotation.y = rot;
    group.add(p);
  }

  // Perimeter agricultural fields & trees framing the island
  for (let i = 0; i < 16; i++) {
    const a = Math.PI * 0.92 + (i / 15) * Math.PI * 1.16;
    const dist = 13.8 + (i % 3) * 1.4;
    const tree = createCanopyTree(trunkMat, i % 2 === 0 ? leafA : leafB, 1.0 + (i % 3) * 0.28);
    tree.position.set(Math.cos(a) * dist, 0, Math.sin(a) * dist * 0.92 - 0.8);
    group.add(tree);
  }

  // Soaring Andean bird circling overhead
  const condor = createBird('#2d2926', 1.15);
  condor.position.set(0, 7.6 * es, 0);
  condor.userData.orbitBird = { radius: 8.5, y: 7.4 * es, speed: 0.45, phase: 0.2, cx: 0, cz: -0.6 };
  group.add(condor);

  addMuseumPlaque(group, entry.name || 'Cerro Narrío', 'Terrazas, intercambio Spondylus y cerámica', '#b45309', R - 1.2, maxAniso);
  return group;
}

/**
 * 2) Volcán Wolf y laguna de agua dulce El Junco — Circular Brass-Rimmed Twin Galápagos Diorama
 */
export function buildWolfElJuncoDiorama(
  elevScale: number,
  entry: BaseAtlasEntry,
  maxAniso: number
): THREE.Group {
  const group = new THREE.Group();
  const R = 19.6;
  const es = Math.max(0.75, elevScale);

  // Ocean island pedestal matching Galápagos marine theme
  addMuseumPedestal(group, '#1d6f8a', '#2c3d46', R, 2.5, ['#395663', '#2e383d', '#1c2428'], maxAniso);

  const waterSurface = new THREE.Mesh(
    new THREE.CircleGeometry(R - 0.15, 64),
    new THREE.MeshPhysicalMaterial({
      color: '#207f9e',
      roughness: 0.12,
      metalness: 0.08,
      clearcoat: 0.92,
      transparent: true,
      opacity: 0.72,
    })
  );
  waterSurface.rotation.x = -Math.PI / 2;
  waterSurface.position.y = 0.06;
  group.add(waterSurface);

  // --- LEFT ISLAND: Volcán Wolf (Isabela) — Arid dark basalt shield volcano & glowing caldera ---
  const wolfGroup = new THREE.Group();
  wolfGroup.position.set(-6.8, 0, -0.6);

  const wolfBase = new THREE.Mesh(
    new THREE.CylinderGeometry(7.2, 8.6, 1.1 * es, 32),
    new THREE.MeshStandardMaterial({ color: '#6b655d', roughness: 0.94 })
  );
  wolfBase.position.y = 0.45 * es;
  wolfBase.receiveShadow = true;
  wolfGroup.add(wolfBase);

  const wolfCone = new THREE.Mesh(
    new THREE.CylinderGeometry(3.2, 6.8, 4.9 * es, 36, 1, true),
    new THREE.MeshStandardMaterial({ color: '#45413e', roughness: 0.92, side: THREE.DoubleSide })
  );
  wolfCone.position.y = 3.2 * es;
  wolfCone.castShadow = true;
  wolfCone.receiveShadow = true;
  wolfGroup.add(wolfCone);

  const wolfRim = new THREE.Mesh(
    new THREE.TorusGeometry(3.2, 0.48, 10, 36),
    new THREE.MeshStandardMaterial({ color: '#3b3733', roughness: 0.9 })
  );
  wolfRim.rotation.x = Math.PI / 2;
  wolfRim.position.y = 5.6 * es;
  wolfGroup.add(wolfRim);

  // Caldera floor + warm magma fissure glow
  const caldera = new THREE.Mesh(
    new THREE.CircleGeometry(2.8, 28),
    new THREE.MeshStandardMaterial({ color: '#2b2522', roughness: 0.95 })
  );
  caldera.rotation.x = -Math.PI / 2;
  caldera.position.y = 4.65 * es;
  wolfGroup.add(caldera);

  const magma = new THREE.Mesh(
    new THREE.CircleGeometry(1.15, 20),
    new THREE.MeshBasicMaterial({ color: '#ef6a24' })
  );
  magma.rotation.x = -Math.PI / 2;
  magma.position.set(0.3, 4.7 * es, 0.15);
  magma.userData.isFlame = true;
  wolfGroup.add(magma);

  const magmaLight = new THREE.PointLight('#ff6b22', 6, 12);
  magmaLight.position.set(0.3, 5.4 * es, 0.15);
  wolfGroup.add(magmaLight);

  // Dark radiating basalt lava flows
  const lavaMat = new THREE.MeshStandardMaterial({ color: '#292624', roughness: 0.88 });
  for (let i = 0; i < 6; i++) {
    const a = 0.2 + i * 0.92;
    const flow = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.35, 5.8), lavaMat);
    flow.position.set(Math.cos(a) * 4.4, 2.3 * es, Math.sin(a) * 4.4);
    flow.rotation.y = -a + Math.PI / 2;
    flow.rotation.x = 0.64;
    wolfGroup.add(flow);
  }
  group.add(wolfGroup);

  // --- RIGHT ISLAND: Laguna El Junco (San Cristóbal) — Emerald crater lagoon, ferns & frigatebirds ---
  const juncoGroup = new THREE.Group();
  juncoGroup.position.set(7.2, 0, -0.4);

  const juncoBase = new THREE.Mesh(
    new THREE.CylinderGeometry(7.0, 8.2, 1.3 * es, 32),
    new THREE.MeshStandardMaterial({ color: '#4d6f40', roughness: 0.93 })
  );
  juncoBase.position.y = 0.55 * es;
  juncoBase.receiveShadow = true;
  juncoGroup.add(juncoBase);

  const juncoSlope = new THREE.Mesh(
    new THREE.CylinderGeometry(4.4, 7.0, 2.5 * es, 36, 1, true),
    new THREE.MeshStandardMaterial({ color: '#588246', roughness: 0.92, side: THREE.DoubleSide })
  );
  juncoSlope.position.y = 2.3 * es;
  juncoSlope.castShadow = true;
  juncoSlope.receiveShadow = true;
  juncoGroup.add(juncoSlope);

  // Mossy crater rim ring
  const juncoRim = new THREE.Mesh(
    new THREE.TorusGeometry(4.4, 0.56, 12, 40),
    new THREE.MeshStandardMaterial({ color: '#618f4b', roughness: 0.9 })
  );
  juncoRim.rotation.x = Math.PI / 2;
  juncoRim.position.y = 3.55 * es;
  juncoGroup.add(juncoRim);

  // Crystal freshwater lagoon mirror inside the crater
  const lagoon = new THREE.Mesh(
    new THREE.CircleGeometry(3.9, 36),
    new THREE.MeshPhysicalMaterial({
      color: '#5fa4b8',
      roughness: 0.08,
      metalness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    })
  );
  lagoon.rotation.x = -Math.PI / 2;
  lagoon.position.y = 3.18 * es;
  juncoGroup.add(lagoon);

  // Lush tree ferns & mossy shrubs ringing El Junco rim
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#5b432b', roughness: 0.9 });
  const frondMat = new THREE.MeshStandardMaterial({ color: '#3f7634', roughness: 0.85 });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const rad = 4.5 + (i % 2) * 1.1;
    const px = Math.cos(a) * rad;
    const pz = Math.sin(a) * rad;
    const py = i % 2 === 0 ? 3.45 * es : 2.25 * es;
    const fern = i % 2 === 0
      ? createCurvedPalm(trunkMat, frondMat, 1.9 + (i % 3) * 0.4)
      : createCanopyTree(trunkMat, frondMat, 0.95);
    fern.position.set(px, py, pz);
    juncoGroup.add(fern);
  }

  // Atmospheric mist sprites drifting over the humid highland crater
  const mistTex = createMistTexture();
  for (let i = 0; i < 6; i++) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: mistTex, transparent: true, opacity: 0.48, depthWrite: false })
    );
    const a = (i / 6) * Math.PI * 2;
    sp.position.set(Math.cos(a) * 2.2, 4.3 * es + (i % 2) * 0.6, Math.sin(a) * 2.2);
    sp.scale.set(3.8, 2.2, 1);
    juncoGroup.add(sp);
  }
  group.add(juncoGroup);

  // 5 soaring swallow-tailed frigatebirds circling above El Junco
  for (let i = 0; i < 5; i++) {
    const b = createBird('#1e2428', 0.92 + (i % 2) * 0.18);
    const phase = i * 1.25;
    b.position.set(7.2 + Math.cos(phase) * 3.8, 6.2 * es + (i % 3) * 0.55, -0.4 + Math.sin(phase) * 3.8);
    b.userData.orbitBird = { radius: 4.2 + (i % 2) * 1.4, y: 6.1 * es + (i % 3) * 0.55, speed: 0.55 + i * 0.05, phase, cx: 7.2, cz: -0.4 };
    group.add(b);
  }

  addMuseumPlaque(group, entry.name || 'Volcán Wolf y El Junco', 'Galápagos · Caldera volcánica y laguna', '#0369a1', R - 1.2, maxAniso);
  return group;
}

/**
 * 3) Quijos y Cofanes (Amazonía y Upano) — Circular Brass-Rimmed Museum Island
 */
export function buildQuijosCofanesDiorama(
  elevScale: number,
  entry: BaseAtlasEntry,
  maxAniso: number
): THREE.Group {
  const group = new THREE.Group();
  const R = 19.6;
  const es = Math.max(0.75, elevScale);

  addMuseumPedestal(group, '#8ea958', '#52402d', R, 2.5, ['#6e8242', '#7d5a3b', '#493a2e'], maxAniso);
  addBackdropHills(group, R, ['#568242', '#446e38'], 10, 6.4 * es);

  const woodMat = new THREE.MeshStandardMaterial({ color: '#6b4728', roughness: 0.86 });
  const plankMat = new THREE.MeshStandardMaterial({ color: '#b48a57', roughness: 0.84 });
  const adobeMat = new THREE.MeshStandardMaterial({ color: '#cbb188', roughness: 0.88 });
  const thatchMat = new THREE.MeshStandardMaterial({ color: '#c8a65a', roughness: 0.94 });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#3c2e22', roughness: 0.92 });
  const rockMat = new THREE.MeshStandardMaterial({ color: '#8f8d84', roughness: 0.88 });
  const sandMat = new THREE.MeshStandardMaterial({ color: '#dccaa2', roughness: 0.96 });
  const canoeOuter = new THREE.MeshStandardMaterial({ color: '#7a512c', roughness: 0.78 });
  const canoeInner = new THREE.MeshStandardMaterial({ color: '#a07244', roughness: 0.84 });
  const plotSoil = new THREE.MeshStandardMaterial({ color: '#6e5034', roughness: 0.95 });
  const cropMat = new THREE.MeshStandardMaterial({ color: '#5c933c', roughness: 0.85 });
  const leafA = new THREE.MeshStandardMaterial({ color: '#457636', roughness: 0.88 });
  const leafB = new THREE.MeshStandardMaterial({ color: '#5e8e44', roughness: 0.88 });

  // Braided turquoise Amazonian rivers sweeping through the island
  const riverMat = new THREE.MeshPhysicalMaterial({
    color: '#3ca3b5',
    roughness: 0.12,
    metalness: 0.08,
    clearcoat: 0.92,
  });
  const mainRiverCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-17.8, 0.12, 3.6),
    new THREE.Vector3(-8.5, 0.12, 7.6),
    new THREE.Vector3(0.5, 0.12, 5.2),
    new THREE.Vector3(9.4, 0.12, 6.8),
    new THREE.Vector3(17.6, 0.12, 2.2),
  ]);
  const mainRiver = new THREE.Mesh(new THREE.TubeGeometry(mainRiverCurve, 34, 2.25, 6, false), riverMat);
  mainRiver.scale.set(1, 0.08, 1);
  group.add(mainRiver);

  const northRiverCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-16.2, 0.12, -5.8),
    new THREE.Vector3(-6.2, 0.12, -8.8),
    new THREE.Vector3(1.2, 0.12, -6.5),
    new THREE.Vector3(9.8, 0.12, -7.8),
    new THREE.Vector3(16.6, 0.12, -4.4),
  ]);
  const northRiver = new THREE.Mesh(new THREE.TubeGeometry(northRiverCurve, 28, 1.55, 6, false), riverMat);
  northRiver.scale.set(1, 0.08, 1);
  group.add(northRiver);

  // Sandy village clearings & gravel bars
  for (const [cx, cz, sx, sz] of [
    [-7.8, 0.4, 5.8, 4.2],
    [7.6, 0.2, 5.5, 4.0],
    [-2.4, 6.6, 2.2, 1.1],
    [4.4, 6.4, 2.4, 1.0],
  ] as [number, number, number, number][]) {
    const sand = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.05, 0.16, 24), sandMat);
    sand.scale.set(sx, 1, sz);
    sand.position.set(cx, 0.08, cz);
    sand.receiveShadow = true;
    group.add(sand);
  }

  // Ochre dirt trail linking the two villages
  const trailPts = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-8.5, 0.14, 0.6),
    new THREE.Vector3(-2.5, 0.14, -0.8),
    new THREE.Vector3(2.8, 0.14, 0.4),
    new THREE.Vector3(8.2, 0.14, 0.2),
  ]);
  const trail = new THREE.Mesh(
    new THREE.TubeGeometry(trailPts, 24, 0.48, 6, false),
    new THREE.MeshStandardMaterial({ color: '#c8a064', roughness: 0.96 })
  );
  trail.scale.set(1, 0.1, 1);
  group.add(trail);

  // Twin emerald foothill mounds + rear waterfall cliff
  for (const [hx, hz, sx, sy, sz] of [
    [-7.4, -3.6, 4.8, 2.8 * es, 3.8],
    [7.2, -3.8, 4.6, 2.6 * es, 3.7],
    [0.0, -10.8, 6.2, 4.6 * es, 3.6],
  ] as [number, number, number, number, number][]) {
    const hill = new THREE.Mesh(
      new THREE.SphereGeometry(1, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
      leafB
    );
    hill.scale.set(sx, sy, sz);
    hill.position.set(hx, 0, hz);
    hill.receiveShadow = true;
    group.add(hill);
  }

  // Cascading rear waterfall + mist
  const wf = new THREE.Mesh(
    new THREE.PlaneGeometry(2.1, 4.2 * es),
    new THREE.MeshPhysicalMaterial({
      color: '#dcf6fa',
      roughness: 0.22,
      transparent: true,
      opacity: 0.86,
      side: THREE.DoubleSide,
    })
  );
  wf.position.set(0.2, 2.1 * es, -7.6);
  wf.rotation.x = -0.2;
  group.add(wf);

  const mistTex = createMistTexture();
  for (let i = 0; i < 4; i++) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: mistTex, transparent: true, opacity: 0.55, depthWrite: false })
    );
    sp.position.set(-0.8 + i * 0.65, 0.9 + (i % 2) * 0.45, -6.9);
    sp.scale.set(2.4, 1.5, 1);
    group.add(sp);
  }

  // Two riverside village clearings with raised thatched stilt huts & conical huts
  const villageLayout: Array<[number, number, number, 'stilt' | 'round', number]> = [
    [-9.8, -0.6, 0.28, 'stilt', 0.82],
    [-6.2, -0.4, -0.22, 'stilt', 0.78],
    [-10.4, 1.8, 0.58, 'round', 0.78],
    [-6.6, 1.8, -0.4, 'round', 0.72],
    [5.8, -0.6, -0.2, 'stilt', 0.8],
    [9.4, -0.3, 0.3, 'stilt', 0.76],
    [5.6, 1.8, 0.4, 'round', 0.76],
    [9.2, 1.9, -0.5, 'round', 0.74],
  ];
  for (const [x, z, rot, kind, sc] of villageLayout) {
    const h =
      kind === 'stilt'
        ? createStiltHouse(woodMat, plankMat, thatchMat, darkMat, sc)
        : createRoundHut(adobeMat, thatchMat, woodMat, darkMat, sc);
    h.position.set(x, 0.14, z);
    h.rotation.y = rot;
    group.add(h);
  }

  // Raised rectangular yuca & medicinal-herb garden beds
  for (const [bx, bz, rot] of [
    [-8.3, 1.7, 0.15],
    [7.5, 1.85, -0.15],
  ] as [number, number, number][]) {
    const bed = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.2, 1.35), plotSoil);
    bed.position.set(bx, 0.22, bz);
    bed.rotation.y = rot;
    group.add(bed);
    for (let r = -1; r <= 1; r++) {
      const row = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.2, 0.24), cropMat);
      row.position.set(bx, 0.36, bz + r * 0.38);
      row.rotation.y = rot;
      group.add(row);
    }
  }

  // Beached carved wooden dugout canoes along sandy banks
  for (const [cx, cz, rot] of [
    [-8.4, 5.2, 0.55],
    [-7.1, 5.5, 0.4],
    [7.4, 4.9, -0.55],
    [8.8, 5.1, -0.4],
  ] as [number, number, number][]) {
    const canoe = createDugoutCanoe(canoeOuter, canoeInner, 0.85);
    canoe.position.set(cx, 0.1, cz);
    canoe.rotation.y = rot;
    group.add(canoe);
  }

  // Foreground ground-level vignette: woman preparing yuca/herbs + man launching dugout canoe
  const woman = createVillagerRich('#c48f5a', '#6b4728', 'basket', 1.0);
  woman.position.set(-2.5, 0.16, 6.8);
  woman.rotation.y = 0.55;
  const necklace = new THREE.Mesh(
    new THREE.TorusGeometry(0.12, 0.025, 6, 12),
    new THREE.MeshStandardMaterial({ color: '#c63d2f', roughness: 0.48 })
  );
  necklace.position.set(0, 0.84, 0.09);
  necklace.rotation.x = Math.PI / 2 - 0.2;
  woman.add(necklace);
  group.add(woman);

  const basket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.24, 0.28, 10),
    new THREE.MeshStandardMaterial({ color: '#bfa065', roughness: 0.9 })
  );
  basket.position.set(-1.9, 0.26, 7.0);
  const herb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), cropMat);
  herb.position.set(-1.9, 0.45, 7.0);
  group.add(basket, herb);

  const man = createVillagerRich('#a87d4e', '#523c28', 'none', 1.02);
  man.position.set(1.6, 0.12, 5.4);
  man.rotation.y = -1.35;
  group.add(man);

  const launchCanoe = createDugoutCanoe(canoeOuter, canoeInner, 0.95);
  launchCanoe.position.set(0.3, 0.12, 5.3);
  launchCanoe.rotation.y = 0.16;
  group.add(launchCanoe);

  // Smooth river boulders
  const bGeo = new THREE.DodecahedronGeometry(0.45, 1);
  for (let i = 0; i < 18; i++) {
    const a = seededNoise(i, 11) * 28 - 14;
    const z = (i % 2 === 0 ? 5.8 : -6.8) + (seededNoise(i, 23) - 0.5) * 3.8;
    const b = new THREE.Mesh(bGeo, rockMat);
    const sc = 0.55 + seededNoise(i, 31) * 0.9;
    b.scale.set(sc * 1.2, sc * 0.65, sc);
    b.position.set(a, 0.14, z);
    group.add(b);
  }

  // Rainforest canopy trees & curved Amazonian palms around perimeter
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2;
    const dist = 12.6 + (i % 3) * 1.9;
    const tx = Math.cos(a) * dist;
    const tz = Math.sin(a) * dist * 0.88;
    if (Math.abs(tz - 5.8) < 2.2) continue;
    const t = i % 3 === 0
      ? createCurvedPalm(woodMat, leafA, 3.6 + (i % 2) * 0.8)
      : createCanopyTree(woodMat, i % 2 === 0 ? leafA : leafB, 1.05 + (i % 3) * 0.35);
    t.position.set(tx, 0, tz);
    group.add(t);
  }

  // Foreground right overhanging branch with two perched toucans
  const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.18, 3.4, 7), woodMat);
  branch.position.set(8.2, 3.6, 8.6);
  branch.rotation.z = Math.PI / 2 - 0.24;
  branch.rotation.y = 0.3;
  group.add(branch);

  const t1 = createToucan(1.1);
  t1.position.set(7.6, 3.98, 8.7);
  t1.rotation.y = -0.8;
  const t2 = createToucan(1.0);
  t2.position.set(8.5, 4.15, 8.5);
  t2.rotation.y = -1.2;
  group.add(t1, t2);

  // Circling macaws over the valleys
  for (let i = 0; i < 5; i++) {
    const isRed = i % 2 === 0;
    const bird = createBird(isRed ? '#c83e30' : '#2c5da0', 0.88);
    const phase = i * 1.25;
    bird.position.set(Math.cos(phase) * 7.5, 6.2 * es, Math.sin(phase) * 4.5);
    bird.userData.orbitBird = { radius: 8.2, y: 6.2 * es + (i % 2) * 0.6, speed: 0.58 + i * 0.04, phase, cx: 0, cz: -0.5 };
    group.add(bird);
  }

  addMuseumPlaque(group, entry.name || 'Quijos y Cofanes', 'Ríos trenzados, palafitos y selva alta', '#15803d', R - 1.2, maxAniso);
  return group;
}

function loadImageForHeightmap(
  src: string,
  gridSize: number
): Promise<{ heights: Float32Array; waterMask: Uint8Array; image: HTMLImageElement } | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = gridSize;
        canvas.height = gridSize;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, gridSize, gridSize);
        const data = ctx.getImageData(0, 0, gridSize, gridSize).data;
        const rawH = new Float32Array(gridSize * gridSize);
        const water = new Uint8Array(gridSize * gridSize);

        for (let y = 0; y < gridSize; y++) {
          for (let x = 0; x < gridSize; x++) {
            const idx = y * gridSize + x;
            const i4 = idx * 4;
            const r = data[i4] / 255;
            const g = data[i4 + 1] / 255;
            const b = data[i4 + 2] / 255;
            const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
            const isWater = b > r * 1.1 && b > 0.36 && b - r > 0.08 ? 1 : 0;
            water[idx] = isWater;

            const nx = (x / (gridSize - 1)) * 2 - 1;
            const nz = (y / (gridSize - 1)) * 2 - 1;
            const radial = Math.max(0, 1 - Math.hypot(nx, nz) * 0.85);

            if (isWater) {
              rawH[idx] = -0.35;
            } else {
              const inkRelief = Math.max(0, 0.92 - lum);
              const landLift = r > 0.85 && g > 0.82 && b > 0.72 ? 0.08 : 0.32;
              rawH[idx] = landLift + inkRelief * 1.45 + radial * 1.15;
            }
          }
        }

        let cur = rawH;
        for (let pass = 0; pass < 2; pass++) {
          const next = new Float32Array(gridSize * gridSize);
          for (let y = 0; y < gridSize; y++) {
            for (let x = 0; x < gridSize; x++) {
              let acc = 0;
              let cnt = 0;
              for (let dy = -1; dy <= 1; dy++) {
                for (let dx = -1; dx <= 1; dx++) {
                  const xx = Math.min(gridSize - 1, Math.max(0, x + dx));
                  const yy = Math.min(gridSize - 1, Math.max(0, y + dy));
                  acc += cur[yy * gridSize + xx];
                  cnt++;
                }
              }
              next[y * gridSize + x] = acc / cnt;
            }
          }
          cur = next;
        }
        resolve({ heights: cur, waterMask: water, image: img });
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/**
 * 4) Universal Mapa-superior-to-3D CIRCULAR brass-rimmed museum island for ALL 160 Atlas entries!
 */
export async function buildImageDriven3DDiorama(
  superiorSrc: string,
  biome: Scene3DBiome,
  elevScale: number,
  entry: BaseAtlasEntry,
  maxAniso: number,
  imagePalette?: Scene3DImagePalette
): Promise<THREE.Group | null> {
  const grid = 64;
  const loaded = await loadImageForHeightmap(superiorSrc, grid);
  if (!loaded) return null;

  const group = new THREE.Group();
  const R = 18.8;
  const es = Math.max(0.7, elevScale);

  addMuseumPedestal(
    group,
    imagePalette?.groundHex ?? '#b9aa82',
    '#6d5840',
    R,
    2.5,
    imagePalette?.strataHexes ?? ['#b39068', '#836143', '#56412d'],
    maxAniso
  );

  // Radial displaced circular terrain disc mapped directly with the user's Mapa superior
  const geo = new THREE.PlaneGeometry(R * 2, R * 2, grid - 1, grid - 1);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;

  const sampleHeight = (x: number, z: number): number => {
    const dist = Math.hypot(x, z);
    const u = Math.max(0, Math.min(1, x / (R * 2) + 0.5));
    const v = Math.max(0, Math.min(1, z / (R * 2) + 0.5));
    const gx = Math.min(grid - 1, Math.floor(u * (grid - 1)));
    const gy = Math.min(grid - 1, Math.floor(v * (grid - 1)));
    const edge = 1 - THREE.MathUtils.smoothstep(dist, R * 0.78, R * 0.99);
    return Math.max(0, loaded.heights[gy * grid + gx] * 2.2 * es * edge);
  };

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const dist = Math.hypot(x, z);
    if (dist > R - 0.15) {
      const s = (R - 0.15) / dist;
      pos.setX(i, x * s);
      pos.setZ(i, z * s);
      pos.setY(i, 0.04);
    } else {
      pos.setY(i, sampleHeight(x, z) + 0.04);
    }
  }
  geo.computeVertexNormals();

  const mapTex = new THREE.Texture(loaded.image);
  mapTex.needsUpdate = true;
  mapTex.colorSpace = THREE.SRGBColorSpace;
  mapTex.anisotropy = maxAniso;

  const topMesh = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({ map: mapTex, roughness: 0.9, metalness: 0.02 })
  );
  topMesh.receiveShadow = true;
  topMesh.castShadow = true;
  group.add(topMesh);

  let waterCount = 0;
  for (let i = 0; i < loaded.waterMask.length; i++) waterCount += loaded.waterMask[i];
  if (waterCount > loaded.waterMask.length * 0.04) {
    const waterDisc = new THREE.Mesh(
      new THREE.CircleGeometry(R - 0.25, 64),
      new THREE.MeshPhysicalMaterial({
        color: imagePalette?.waterHex ?? '#3ca3b5',
        roughness: 0.12,
        metalness: 0.08,
        clearcoat: 0.9,
        transparent: true,
        opacity: 0.56,
      })
    );
    waterDisc.rotation.x = -Math.PI / 2;
    waterDisc.position.y = 0.26 * es;
    group.add(waterDisc);
  }

  // Subtle biome-matched 3D huts, palms, trees & villagers grounded on dry land
  const woodMat = new THREE.MeshStandardMaterial({ color: '#6b4728', roughness: 0.86 });
  const adobeMat = new THREE.MeshStandardMaterial({ color: '#d8c5a2', roughness: 0.9 });
  const thatchMat = new THREE.MeshStandardMaterial({ color: '#c4a45c', roughness: 0.95 });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#5c5346', roughness: 0.9 });
  const frondMat = new THREE.MeshStandardMaterial({
    color: imagePalette?.foliageHex ?? '#4a7740',
    roughness: 0.88,
  });

  if (biome === 'andes' || biome === 'costa' || biome === 'amazonia') {
    let placed = 0;
    for (let i = 0; i < 24 && placed < 6; i++) {
      const a = seededNoise(i, 11) * Math.PI * 2;
      const d = 3.5 + seededNoise(i, 17) * (R * 0.52);
      const rx = Math.cos(a) * d;
      const rz = Math.sin(a) * d;
      const gx = Math.min(grid - 1, Math.floor((rx / (R * 2) + 0.5) * (grid - 1)));
      const gy = Math.min(grid - 1, Math.floor((rz / (R * 2) + 0.5) * (grid - 1)));
      if (loaded.waterMask[gy * grid + gx] > 0) continue;
      const hut = createRoundHut(adobeMat, thatchMat, woodMat, darkMat, 0.56);
      hut.position.set(rx, sampleHeight(rx, rz), rz);
      group.add(hut);
      placed++;
    }
  }

  let tPlaced = 0;
  for (let i = 0; i < 64 && tPlaced < 18; i++) {
    const a = seededNoise(i, 31) * Math.PI * 2;
    const d = 4.5 + seededNoise(i, 43) * (R * 0.42);
    const rx = Math.cos(a) * d;
    const rz = Math.sin(a) * d;
    const gx = Math.min(grid - 1, Math.floor((rx / (R * 2) + 0.5) * (grid - 1)));
    const gy = Math.min(grid - 1, Math.floor((rz / (R * 2) + 0.5) * (grid - 1)));
    if (loaded.waterMask[gy * grid + gx] > 0) continue;
    const tree = biome === 'amazonia' || biome === 'costa'
      ? createCurvedPalm(woodMat, frondMat, 2.4 + seededNoise(i, 51) * 1.1)
      : createCanopyTree(woodMat, frondMat, 0.78 + seededNoise(i, 51) * 0.4);
    tree.position.set(rx, sampleHeight(rx, rz), rz);
    group.add(tree);
    tPlaced++;
  }

  addMuseumPlaque(group, entry.name, 'Reconstrucción 3D desde tu mapa', '#0369a1', R - 1.2, maxAniso);
  return group;
}
