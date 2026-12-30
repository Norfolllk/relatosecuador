import * as THREE from 'three';
import { BaseAtlasEntry } from '../data/timelineAtlasBaseData';
import { SceneBlueprint, extractSceneBlueprint } from './atlasSceneBlueprint';
import { addMuseumPedestal, createSurfaceTexture, seededNoise } from './atlasScene3DBuilders';
import { Scene3DBiome, Scene3DImagePalette } from './atlasScene3DStore';

function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function makeRng(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function createPlaque(
  group: THREE.Group,
  title: string,
  subtitle: string,
  accentHex: string,
  zPos: number,
  maxAniso: number
): void {
  const canvas = document.createElement('canvas');
  canvas.width = 580;
  canvas.height = 176;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#faf7f0';
    ctx.fillRect(0, 0, 580, 176);
    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 0, 16, 176);
    ctx.strokeStyle = '#c99f45';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, 574, 170);
    ctx.fillStyle = '#292218';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText(title.length > 34 ? `${title.slice(0, 33)}…` : title, 34, 74);
    ctx.fillStyle = '#5c5244';
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText(subtitle.length > 50 ? `${subtitle.slice(0, 49)}…` : subtitle, 34, 118);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;

  const frameMat = new THREE.MeshStandardMaterial({ color: '#3b3024', roughness: 0.72, metalness: 0.2 });
  const faceMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.52 });
  const legGeo = new THREE.CylinderGeometry(0.08, 0.1, 1.3, 8);
  const legL = new THREE.Mesh(legGeo, frameMat);
  legL.position.set(-1.6, 0.4, 0);
  const legR = legL.clone();
  legR.position.x = 1.6;
  const back = new THREE.Mesh(new THREE.BoxGeometry(5.4, 1.65, 0.12), frameMat);
  back.position.set(0, 1.25, -0.04);
  back.castShadow = true;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(5.12, 1.44), faceMat);
  face.position.set(0, 1.25, 0.04);
  const plaque = new THREE.Group();
  plaque.add(legL, legR, back, face);
  plaque.position.set(0, 0, zPos);
  plaque.rotation.x = -0.26;
  group.add(plaque);
}

function makeVillager(tunicHex: string, tool: 'none' | 'staff' | 'basket' = 'none', scale = 1): THREE.Group {
  const g = new THREE.Group();
  const tunicMat = new THREE.MeshStandardMaterial({ color: tunicHex, roughness: 0.85 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: '#564331', roughness: 0.88 });
  const skinMat = new THREE.MeshStandardMaterial({ color: '#b57b52', roughness: 0.78 });
  const hairMat = new THREE.MeshStandardMaterial({ color: '#261d17', roughness: 0.9 });

  const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.44, 6), pantsMat);
  legL.position.set(-0.08, 0.22, 0);
  const legR = legL.clone();
  legR.position.x = 0.08;
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.56, 8), tunicMat);
  torso.position.y = 0.68;
  torso.castShadow = true;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), skinMat);
  head.position.y = 1.12;
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.136, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.6), hairMat);
  hair.position.set(0, 1.15, -0.02);
  g.add(legL, legR, torso, head, hair);

  if (tool === 'staff') {
    const staff = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.024, 1.35, 6),
      new THREE.MeshStandardMaterial({ color: '#6b4728', roughness: 0.88 })
    );
    staff.position.set(0.25, 0.68, 0.08);
    g.add(staff);
  } else if (tool === 'basket') {
    const b = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.11, 0.2, 8),
      new THREE.MeshStandardMaterial({ color: '#c4a466', roughness: 0.92 })
    );
    b.position.set(0.22, 0.56, 0.16);
    g.add(b);
  }
  g.scale.setScalar(scale);
  return g;
}

function makeRoundHut(adobeMat: THREE.Material, thatchMat: THREE.Material, darkMat: THREE.Material, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.02, 1.05, 14), adobeMat);
  wall.position.y = 0.52;
  wall.castShadow = true;
  wall.receiveShadow = true;
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.68, 0.14), darkMat);
  door.position.set(0, 0.42, 0.94);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.42, 1.22, 14), thatchMat);
  roof.position.y = 1.6;
  roof.castShadow = true;
  g.add(wall, door, roof);
  g.scale.setScalar(scale);
  return g;
}

function makeRectHut(adobeMat: THREE.Material, thatchMat: THREE.Material, darkMat: THREE.Material, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const wall = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.05, 1.35), adobeMat);
  wall.position.y = 0.52;
  wall.castShadow = true;
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.68, 0.12), darkMat);
  door.position.set(0, 0.4, 0.65);
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-0.88, 0);
  roofShape.lineTo(0, 0.95);
  roofShape.lineTo(0.88, 0);
  roofShape.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(roofShape, { depth: 2.55, bevelEnabled: false });
  roofGeo.rotateY(Math.PI / 2);
  roofGeo.translate(-1.275, 1.04, 0);
  const roof = new THREE.Mesh(roofGeo, thatchMat);
  roof.castShadow = true;
  g.add(wall, door, roof);
  g.scale.setScalar(scale);
  return g;
}

function makeStiltHut(woodMat: THREE.Material, plankMat: THREE.Material, thatchMat: THREE.Material, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const pGeo = new THREE.CylinderGeometry(0.07, 0.08, 1.05, 6);
  for (const px of [-1.0, 1.0]) {
    for (const pz of [-0.65, 0.65]) {
      const p = new THREE.Mesh(pGeo, woodMat);
      p.position.set(px, 0.52, pz);
      g.add(p);
    }
  }
  const deck = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.12, 1.6), plankMat);
  deck.position.y = 1.05;
  const room = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.85, 1.15), plankMat);
  room.position.set(0, 1.54, -0.15);
  room.castShadow = true;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.75, 1.18, 4), thatchMat);
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1.25, 1, 0.9);
  roof.position.y = 2.48;
  roof.castShadow = true;
  g.add(deck, room, roof);
  g.scale.setScalar(scale);
  return g;
}

function makeTree(trunkMat: THREE.Material, leafMat: THREE.Material, palm: boolean, scale = 1): THREE.Group {
  const g = new THREE.Group();
  if (palm) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.24, 1.5, 0.08),
      new THREE.Vector3(0.12, 3.0, 0),
    ]);
    const trunk = new THREE.Mesh(new THREE.TubeGeometry(curve, 7, 0.1, 6, false), trunkMat);
    trunk.castShadow = true;
    g.add(trunk);
    const frondGeo = new THREE.BoxGeometry(1.5, 0.06, 0.3);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const f = new THREE.Mesh(frondGeo, leafMat);
      f.position.set(0.12 + Math.cos(a) * 0.62, 2.95, Math.sin(a) * 0.62);
      f.rotation.y = -a;
      f.rotation.z = -0.35;
      g.add(f);
    }
  } else {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 1.35, 6), trunkMat);
    trunk.position.y = 0.67;
    trunk.castShadow = true;
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(0.84, 1), leafMat);
    crown.position.y = 1.55;
    crown.scale.set(1.15, 0.85, 1.05);
    crown.castShadow = true;
    g.add(trunk, crown);
  }
  g.scale.setScalar(scale);
  return g;
}

function makeFrailejon(trunkMat: THREE.Material, leafMat: THREE.Material, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 1.25, 7), trunkMat);
  stem.position.y = 0.62;
  const rosette = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 6), leafMat);
  rosette.scale.set(1, 0.68, 1);
  rosette.position.y = 1.35;
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.36, 0.25, 8), leafMat);
  crown.position.y = 1.6;
  g.add(stem, rosette, crown);
  g.scale.setScalar(scale);
  return g;
}

function makeBoat(hullMat: THREE.Material, sail: boolean, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.28, 0.82), hullMat);
  hull.position.y = 0.14;
  hull.castShadow = true;
  g.add(hull);
  if (sail) {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.5, 6), hullMat);
    mast.position.y = 1.35;
    const canvas = new THREE.Mesh(
      new THREE.PlaneGeometry(1.75, 1.45),
      new THREE.MeshStandardMaterial({ color: '#f2e8cf', roughness: 0.9, side: THREE.DoubleSide })
    );
    canvas.position.set(0, 1.55, 0.08);
    g.add(mast, canvas);
  }
  g.scale.setScalar(scale);
  return g;
}

function makeLlama(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const coat = new THREE.MeshStandardMaterial({ color: '#efe5cf', roughness: 0.92 });
  const legMat = new THREE.MeshStandardMaterial({ color: '#8f7960', roughness: 0.9 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.38, 0.82), coat);
  body.position.y = 0.64;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.56, 7), coat);
  neck.position.set(0, 1.02, 0.34);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.15, 0.3), coat);
  head.position.set(0, 1.3, 0.44);
  g.add(body, neck, head);
  for (const [lx, lz] of [[-0.13, 0.24], [0.13, 0.24], [-0.13, -0.24], [0.13, -0.24]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.034, 0.48, 6), legMat);
    leg.position.set(lx, 0.24, lz);
    g.add(leg);
  }
  g.scale.setScalar(scale);
  return g;
}

function makeBird(colorHex: string, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.55 });
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.58, 6), mat);
  body.rotation.x = Math.PI / 2;
  const wingGeo = new THREE.BoxGeometry(1.0, 0.035, 0.2);
  const wL = new THREE.Mesh(wingGeo, mat);
  wL.position.set(-0.48, 0.07, 0.02);
  wL.rotation.set(0.05, 0.25, 0.2);
  const wR = new THREE.Mesh(wingGeo, mat);
  wR.position.set(0.48, 0.07, 0.02);
  wR.rotation.set(0.05, -0.25, -0.2);
  g.add(body, wL, wR);
  g.scale.setScalar(scale);
  return g;
}

function makeCampfire(x: number, y: number, z: number): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  const stMat = new THREE.MeshStandardMaterial({ color: '#5e5850', roughness: 0.92 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const s = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), stMat);
    s.position.set(Math.cos(a) * 0.44, 0.08, Math.sin(a) * 0.44);
    g.add(s);
  }
  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(0.26, 0.72, 7),
    new THREE.MeshBasicMaterial({ color: '#ffa733', transparent: true, opacity: 0.92 })
  );
  flame.position.y = 0.36;
  flame.userData.isFlame = true;
  g.add(flame);
  const glow = new THREE.PointLight('#ff8c22', 4, 10);
  glow.position.y = 0.8;
  g.add(glow);
  return g;
}

/**
 * Generates an authentic, circular brass-rimmed museum island 3D diorama for ANY of the
 * 160 Atlas entries directly from its real 3-view `ficha` description, name, and summary.
 */
export function buildFromSceneBlueprint(
  entry: BaseAtlasEntry,
  elevScale: number,
  maxAniso: number,
  overrideBiome?: Scene3DBiome,
  imagePalette?: Scene3DImagePalette
): { group: THREE.Group; blueprint: SceneBlueprint } {
  const bp = extractSceneBlueprint(entry, overrideBiome);
  const rng = makeRng(hashStr(entry.id));
  const group = new THREE.Group();
  const R = 19.2;
  const es = Math.max(0.75, elevScale);

  const topHex = imagePalette?.groundHex ?? bp.topHex;
  const waterHex = imagePalette?.waterHex ?? bp.waterHex;
  const foliageHex = imagePalette?.foliageHex ?? bp.foliageHex;
  const strataHexes = imagePalette?.strataHexes ?? bp.strataHexes;

  addMuseumPedestal(group, topHex, bp.edgeHex, R, 2.5, strataHexes, maxAniso);

  // Rolling distant backdrop hills along rear rim
  const hillMatA = new THREE.MeshStandardMaterial({ color: bp.backdropColors[0], roughness: 0.94 });
  const hillMatB = new THREE.MeshStandardMaterial({ color: bp.backdropColors[1], roughness: 0.94 });
  const hillCount = bp.hasOcean && !bp.hasVolcano ? 5 : 8;
  for (let i = 0; i < hillCount; i++) {
    const a = Math.PI * 1.05 + (i / Math.max(1, hillCount - 1)) * Math.PI * 0.9;
    const dist = R - 1.5 + (i % 2) * 1.1;
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(4.4 + (i % 3) * 1.1, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
      i % 2 === 0 ? hillMatA : hillMatB
    );
    dome.scale.set(1.35, (0.38 + (i % 3) * 0.14) * es, 0.9);
    dome.position.set(Math.cos(a) * dist * 0.9, -0.05, Math.sin(a) * dist * 0.85 - 1.2);
    group.add(dome);
  }

  // Shared materials
  const adobeMat = new THREE.MeshStandardMaterial({ color: '#d8c298', roughness: 0.88 });
  const thatchMat = new THREE.MeshStandardMaterial({ color: '#c49d4c', roughness: 0.94 });
  const woodMat = new THREE.MeshStandardMaterial({ color: '#6b4728', roughness: 0.86 });
  const plankMat = new THREE.MeshStandardMaterial({ color: '#b48a57', roughness: 0.84 });
  const stoneTex = createSurfaceTexture(imagePalette?.stoneHex ?? '#82786a', '#5c5347', 0.22, 2, maxAniso);
  const stoneMat = new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.9 });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#3b3025', roughness: 0.92 });
  const potMat = new THREE.MeshStandardMaterial({ color: '#b84c2a', roughness: 0.56 });
  const leafMat = new THREE.MeshStandardMaterial({ color: foliageHex, roughness: 0.89 });
  const leafAltMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(foliageHex).offsetHSL(0.02, -0.05, 0.08).getStyle(),
    roughness: 0.89,
  });
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: waterHex,
    roughness: 0.12,
    metalness: 0.08,
    clearcoat: 0.9,
  });

  // --- WATER: ocean strip, river, lagoon, waterfall ---
  if (bp.hasOcean) {
    const sea = new THREE.Mesh(
      new THREE.CylinderGeometry(R - 0.18, R - 0.18, 0.12, 48, 1, false, Math.PI * 0.65, Math.PI * 0.72),
      waterMat
    );
    sea.position.y = 0.06;
    sea.rotation.y = Math.PI * 0.35;
    group.add(sea);
    // Crisp shoreline foam strip
    const foam = new THREE.Mesh(
      new THREE.BoxGeometry(24, 0.06, 0.65),
      new THREE.MeshStandardMaterial({ color: '#eef7fa', roughness: 0.65 })
    );
    foam.position.set(0, 0.12, -5.2);
    foam.rotation.y = (rng() - 0.5) * 0.25;
    group.add(foam);
  }

  if (bp.hasRiver && !bp.hasCamellones) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-16.8, 0.12, (rng() - 0.5) * 4 + 2.2),
      new THREE.Vector3(-6.2, 0.12, 5.4 + (rng() - 0.5) * 2),
      new THREE.Vector3(2.8, 0.12, 3.8 + (rng() - 0.5) * 2.2),
      new THREE.Vector3(16.6, 0.12, 4.6 + (rng() - 0.5) * 3),
    ]);
    const river = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 1.85, 6, false), waterMat);
    river.scale.set(1, 0.08, 1);
    group.add(river);
  }

  if (bp.hasLagoon) {
    const lag = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.2, 0.16, 32), waterMat);
    lag.position.set(bp.hasVolcano ? 5.8 : -2.6, 0.14, bp.hasVolcano ? 1.8 : -1.2);
    group.add(lag);
  }

  if (bp.hasWaterfall) {
    const cliff = new THREE.Mesh(new THREE.BoxGeometry(6.8, 4.4 * es, 3.6), stoneMat);
    cliff.position.set(0, 2.1 * es, -10.4);
    const fall = new THREE.Mesh(
      new THREE.PlaneGeometry(1.9, 4.0 * es),
      new THREE.MeshPhysicalMaterial({ color: '#dcf6fa', transparent: true, opacity: 0.86, side: THREE.DoubleSide })
    );
    fall.position.set(0, 2.0 * es, -8.45);
    group.add(cliff, fall);
  }

  // --- VOLCANO / SNOW-CAPPED PEAK ---
  if (bp.hasVolcano) {
    const vx = bp.hasLagoon || bp.hasColonialPlaza ? -4.8 : -1.6;
    const vz = -4.2;
    const cone = new THREE.Mesh(
      new THREE.CylinderGeometry(bp.hasGlacierSnow ? 1.15 : 2.6, 7.2, 6.2 * es, 32),
      new THREE.MeshStandardMaterial({
        color: bp.hasGlacierSnow ? '#6c6862' : '#4a4541',
        roughness: 0.92,
      })
    );
    cone.position.set(vx, 3.0 * es, vz);
    cone.castShadow = true;
    cone.receiveShadow = true;
    group.add(cone);

    if (bp.hasGlacierSnow) {
      const snow = new THREE.Mesh(
        new THREE.CylinderGeometry(1.18, 3.4, 2.8 * es, 28),
        new THREE.MeshStandardMaterial({ color: '#f2f6f9', roughness: 0.45 })
      );
      snow.position.set(vx, 4.8 * es, vz);
      group.add(snow);
    } else {
      const lava = new THREE.Mesh(
        new THREE.CircleGeometry(1.4, 18),
        new THREE.MeshBasicMaterial({ color: '#ef6a24' })
      );
      lava.rotation.x = -Math.PI / 2;
      lava.position.set(vx, 6.12 * es, vz);
      lava.userData.isFlame = true;
      group.add(lava);
    }
  }

  // --- CAMELLONES (raised crop ridges & irrigation canals) ---
  if (bp.hasCamellones) {
    const basin = new THREE.Mesh(new THREE.BoxGeometry(16, 0.14, 11.5), waterMat);
    basin.position.set(0, 0.08, 0.6);
    group.add(basin);
    for (let i = -3; i <= 3; i++) {
      const ridge = new THREE.Mesh(
        new THREE.BoxGeometry(1.25, 0.58 * es, 9.8),
        new THREE.MeshStandardMaterial({ color: '#7a5e3c', roughness: 0.92 })
      );
      ridge.position.set(i * 2.05, 0.28 * es, 0.6);
      ridge.castShadow = true;
      const cropTop = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.24, 9.2), leafMat);
      cropTop.position.set(i * 2.05, 0.62 * es, 0.6);
      group.add(ridge, cropTop);
    }
  }

  // --- TERRACES / TOLAS / INCA STONEWORK ---
  if (bp.hasTerracesOrTolas || bp.hasIncaStone) {
    const centerX = bp.hasVolcano ? 4.2 : 0;
    const centerZ = -1.0;
    const tiers = bp.hasIncaStone ? 3 : 2;
    for (let t = 0; t < tiers; t++) {
      const rad = 6.2 - t * 1.65;
      const h = (1.15 + t * 0.05) * es;
      const mat = bp.hasIncaStone
        ? stoneMat
        : new THREE.MeshStandardMaterial({ color: t % 2 === 0 ? '#b89f72' : '#c6ae80', roughness: 0.93 });
      const cyl = new THREE.Mesh(
        bp.hasIncaStone
          ? new THREE.CylinderGeometry(rad, rad * 1.06, h, 8)
          : new THREE.CylinderGeometry(rad, rad * 1.08, h, 28),
        mat
      );
      cyl.position.set(centerX, t * 1.08 * es + h * 0.5, centerZ);
      cyl.castShadow = true;
      cyl.receiveShadow = true;
      group.add(cyl);
    }
    const topY = tiers * 1.08 * es + 0.04;
    if (bp.hasIncaStone) {
      // Classic trapezoidal stone temple walls
      const temple = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.8, 2.2), stoneMat);
      temple.position.set(centerX, topY + 0.85, centerZ);
      temple.castShadow = true;
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.1, 0.24), darkMat);
      door.position.set(centerX, topY + 0.55, centerZ + 1.05);
      group.add(temple, door);
    } else {
      const topHut = makeRoundHut(adobeMat, thatchMat, darkMat, 0.85);
      topHut.position.set(centerX, topY, centerZ);
      group.add(topHut);
    }
    // Front stone stairway
    for (let s = 0; s < 8; s++) {
      const st = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.34 * es, 0.55), stoneMat);
      st.position.set(centerX, s * 0.34 * es + 0.16, centerZ + 6.4 - s * 0.45);
      group.add(st);
    }
  }

  // --- COLONIAL PLAZA / CHURCH / HERITAGE ---
  if (bp.hasColonialPlaza) {
    const plaza = new THREE.Mesh(
      new THREE.BoxGeometry(12.2, 0.14, 10.6),
      new THREE.MeshStandardMaterial({ color: '#cfc7b5', roughness: 0.9 })
    );
    plaza.position.set(0, 0.07, 1.4);
    plaza.receiveShadow = true;
    group.add(plaza);

    // Fountain
    const fBase = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.5, 0.36, 16), stoneMat);
    fBase.position.set(0, 0.28, 1.4);
    const fWater = new THREE.Mesh(new THREE.CircleGeometry(1.22, 16), waterMat);
    fWater.rotation.x = -Math.PI / 2;
    fWater.position.set(0, 0.48, 1.4);
    group.add(fBase, fWater);

    // Twin-tower colonial church
    const whiteMat = new THREE.MeshStandardMaterial({ color: '#f3eee2', roughness: 0.86 });
    const tileMat = new THREE.MeshStandardMaterial({ color: '#a8472e', roughness: 0.84 });
    const nave = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.8, 3.6), whiteMat);
    nave.position.set(0, 1.5, -3.4);
    nave.castShadow = true;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.45, 3.9), tileMat);
    roof.position.set(0, 3.1, -3.4);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1.15, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), whiteMat);
    dome.position.set(0, 3.3, -3.4);
    group.add(nave, roof, dome);
    for (const side of [-2.4, 2.4]) {
      const tower = new THREE.Mesh(new THREE.BoxGeometry(1.2, 4.6, 1.2), whiteMat);
      tower.position.set(side, 2.4, -1.8);
      tower.castShadow = true;
      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.92, 1.3, 4), tileMat);
      spire.rotation.y = Math.PI / 4;
      spire.position.set(side, 5.3, -1.8);
      group.add(tower, spire);
    }

    // Flanking colonial houses with terracotta roofs
    for (const sx of [-7.4, 7.4]) {
      for (const sz of [-0.6, 3.2]) {
        const house = makeRectHut(whiteMat, tileMat, darkMat, 0.92);
        house.position.set(sx, 0.1, sz);
        house.rotation.y = sx < 0 ? Math.PI / 2 : -Math.PI / 2;
        group.add(house);
      }
    }
  }

  // --- RAILWAY & STEAM LOCOMOTIVE ---
  if (bp.hasRailway) {
    const railCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-14.5, 0.18, 6.2),
      new THREE.Vector3(-4.0, 0.18, 7.4),
      new THREE.Vector3(5.5, 0.18, 6.8),
      new THREE.Vector3(14.5, 0.18, 4.4),
    ]);
    const track = new THREE.Mesh(
      new THREE.TubeGeometry(railCurve, 32, 0.38, 6, false),
      new THREE.MeshStandardMaterial({ color: '#6b6762', roughness: 0.9 })
    );
    track.scale.set(1, 0.16, 1);
    group.add(track);
    // Red & dark steel locomotive
    const loco = new THREE.Group();
    const boiler = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.55, 2.2, 14),
      new THREE.MeshStandardMaterial({ color: '#27292e', roughness: 0.45, metalness: 0.55 })
    );
    boiler.rotation.z = Math.PI / 2;
    boiler.position.set(0.4, 0.9, 0);
    const cab = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 1.5, 1.3),
      new THREE.MeshStandardMaterial({ color: '#b91c1c', roughness: 0.52 })
    );
    cab.position.set(-1.1, 1.1, 0);
    const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.75, 10), darkMat);
    chimney.position.set(1.15, 1.55, 0);
    loco.add(boiler, cab, chimney);
    loco.position.set(-1.0, 0.18, 7.3);
    group.add(loco);
  }

  // --- OIL PLATFORM & PIPELINE (for Amazonía oil challenge entry) ---
  if (bp.hasOilPlatform) {
    const pad = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.18, 5.2), new THREE.MeshStandardMaterial({ color: '#9a9181', roughness: 0.94 }));
    pad.position.set(3.2, 0.12, -0.8);
    const tower = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.85, 5.4, 4),
      new THREE.MeshStandardMaterial({ color: '#525861', wireframe: true })
    );
    tower.position.set(3.2, 2.8, -0.8);
    const tank = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 1.1, 1.9, 16),
      new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.4, metalness: 0.6 })
    );
    tank.position.set(5.0, 1.05, 0.4);
    const pipe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.16, 13.5, 10),
      new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.45, metalness: 0.7 })
    );
    pipe.rotation.z = Math.PI / 2;
    pipe.position.set(-2.5, 0.42, -0.8);
    group.add(pad, tower, tank, pipe);
  }

  // --- ARCHAEOLOGICAL EXCAVATION / CAVE ---
  if (bp.hasExcavation) {
    const pit = new THREE.Mesh(
      new THREE.BoxGeometry(5.4, 0.2, 4.2),
      new THREE.MeshStandardMaterial({ color: '#9e7f58', roughness: 0.95 })
    );
    pit.position.set(-2.6, 0.1, 2.4);
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.1 * es, 2.8), stoneMat);
    ridge.position.set(-2.6, 1.5 * es, -1.6);
    const tentRoof = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 0.08, 3.2),
      new THREE.MeshStandardMaterial({ color: '#efe6cf', roughness: 0.9 })
    );
    tentRoof.position.set(-2.6, 2.0, 2.4);
    tentRoof.rotation.x = 0.08;
    group.add(pit, ridge, tentRoof);
    for (const [px, pz] of [[-4.4, 1.0], [-0.8, 1.0], [-4.4, 3.8], [-0.8, 3.8]]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.1, 6), woodMat);
      pole.position.set(px, 1.05, pz);
      group.add(pole);
    }
  }

  // --- HOUSES / HUTS / STILT HOUSES (avoid overlapping plaza/excavation) ---
  if (!bp.hasColonialPlaza && !bp.hasOilPlatform) {
    const count = bp.hasCampOrNomads ? 3 : 5;
    for (let i = 0; i < count; i++) {
      const ang = Math.PI * 0.2 + (i / count) * Math.PI * 1.4;
      const dist = bp.hasTerracesOrTolas || bp.hasVolcano ? 9.6 : 6.4;
      const hx = Math.cos(ang) * dist;
      const hz = Math.sin(ang) * dist * 0.72 + (bp.hasOcean ? 3.0 : 0.0);
      if (bp.hasRiver && Math.abs(hz - 4.6) < 2.2) continue;
      const hut = bp.hasStiltHouses
        ? makeStiltHut(woodMat, plankMat, thatchMat, 0.8)
        : bp.hasRoundHuts || bp.hasCampOrNomads
        ? makeRoundHut(adobeMat, thatchMat, darkMat, 0.78)
        : makeRectHut(adobeMat, thatchMat, darkMat, 0.78);
      hut.position.set(hx, 0.06, hz);
      hut.rotation.y = Math.atan2(-hx, -hz);
      group.add(hut);
    }
  }

  // --- BOATS / PORT / BALSA RAFTS ---
  if (bp.hasPortOrBoats) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.24, 4.2), plankMat);
    pier.position.set(4.5, 0.24, bp.hasOcean ? -3.4 : 4.2);
    group.add(pier);
    const boat1 = makeBoat(woodMat, bp.hasOcean, 0.92);
    boat1.position.set(6.2, 0.14, bp.hasOcean ? -6.4 : 4.8);
    boat1.rotation.y = 0.25;
    const boat2 = makeBoat(woodMat, false, 0.78);
    boat2.position.set(2.4, 0.14, bp.hasOcean ? -5.6 : 5.2);
    boat2.rotation.y = -0.35;
    group.add(boat1, boat2);
  }

  // --- CORRAL & LLAMAS ---
  if (bp.hasCorralAndLlamas) {
    const cx = 7.4;
    const cz = 1.6;
    for (let f = 0; f < 4; f++) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(f < 2 ? 3.4 : 0.08, 0.12, f < 2 ? 0.08 : 2.8), woodMat);
      rail.position.set(f < 2 ? cx : cx + (f === 2 ? -1.7 : 1.7), 0.55, f < 2 ? cz + (f === 0 ? -1.4 : 1.4) : cz);
      group.add(rail);
    }
    for (const [lx, lz, rot] of [[-0.6, -0.3, 0.4], [0.5, 0.2, -0.9], [0.0, 0.7, 1.2]]) {
      const ll = makeLlama(0.85);
      ll.position.set(cx + lx, 0.05, cz + lz);
      ll.rotation.y = rot;
      group.add(ll);
    }
  }

  // --- CROPS / CHACRA ---
  if (bp.hasCrops && !bp.hasCamellones) {
    const soilMat = new THREE.MeshStandardMaterial({ color: '#6e5034', roughness: 0.95 });
    for (let b = 0; b < 2; b++) {
      const bx = -6.8 + b * 3.1;
      const bz = 7.8;
      const bed = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.16, 1.65), soilMat);
      bed.position.set(bx, 0.1, bz);
      group.add(bed);
      for (let r = -1; r <= 1; r++) {
        const row = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.22, 0.26), leafMat);
        row.position.set(bx, 0.26, bz + r * 0.46);
        group.add(row);
      }
    }
  }

  // --- POTTERY / TRADE / SPONDYLUS ---
  if (bp.hasTradeOrPottery) {
    const matReed = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.06, 2.2),
      new THREE.MeshStandardMaterial({ color: '#d4bb82', roughness: 0.95 })
    );
    matReed.position.set(-2.0, 0.05, 8.6);
    group.add(matReed);
    const jarPts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.16, 0),
      new THREE.Vector2(0.28, 0.24),
      new THREE.Vector2(0.16, 0.48),
      new THREE.Vector2(0.2, 0.58),
    ];
    const jGeo = new THREE.LatheGeometry(jarPts, 12);
    for (let j = 0; j < 4; j++) {
      const jar = new THREE.Mesh(jGeo, potMat);
      jar.position.set(-3.0 + j * 0.68, 0.08, 8.6 + (j % 2) * 0.4);
      group.add(jar);
    }
  }

  // --- CAMPFIRE ---
  if (bp.hasCampOrNomads || bp.hasRoundHuts) {
    group.add(makeCampfire(0.6, 0.06, 6.2));
  }

  // --- VILLAGERS ---
  const tunics = ['#b85d38', '#c99552', '#3d7080', '#944a2a', '#d8c49a'];
  for (let i = 0; i < 4; i++) {
    const v = makeVillager(
      tunics[i % tunics.length],
      i === 0 ? 'staff' : i === 2 ? 'basket' : 'none',
      0.95
    );
    v.position.set(-3.5 + i * 2.1, 0.06, 9.2 + (i % 2) * 1.1);
    v.rotation.y = (rng() - 0.5) * 1.4;
    group.add(v);
  }

  // --- TREES, PALMS, MANGROVES & FRAILEJONES ---
  const usePalms = bp.biome === 'costa' || bp.biome === 'amazonia' || bp.hasMangroves;
  const treeCount = bp.hasColonialPlaza ? 10 : bp.hasOcean ? 12 : 18;
  for (let i = 0; i < treeCount; i++) {
    const a = (i / treeCount) * Math.PI * 2 + rng() * 0.25;
    const rad = 11.8 + (i % 3) * 1.8;
    const tx = Math.cos(a) * rad;
    const tz = Math.sin(a) * rad * 0.85;
    if (bp.hasOcean && tz < -4.2) continue;
    const obj = bp.hasParamo && i % 2 === 0
      ? makeFrailejon(woodMat, new THREE.MeshStandardMaterial({ color: '#9ab078', roughness: 0.9 }), 0.95 + rng() * 0.4)
      : makeTree(woodMat, i % 2 === 0 ? leafMat : leafAltMat, usePalms && i % 2 === 0, 0.9 + rng() * 0.45);
    obj.position.set(tx, 0.04, tz);
    group.add(obj);
  }

  // --- CIRCLING BIRDS ---
  const birdCount = bp.hasBirds ? 5 : 2;
  for (let i = 0; i < birdCount; i++) {
    const color = bp.biome === 'amazonia' ? (i % 2 === 0 ? '#c83e30' : '#2b5da0') : '#292524';
    const b = makeBird(color, 0.9);
    const phase = i * 1.3;
    b.position.set(Math.cos(phase) * 7, 7.2 * es, Math.sin(phase) * 5);
    b.userData.orbitBird = {
      radius: 7.5 + (i % 2) * 1.5,
      y: 7.0 * es + (i % 2) * 0.7,
      speed: 0.48 + i * 0.05,
      phase,
      cx: 0,
      cz: -0.6,
    };
    group.add(b);
  }

  createPlaque(group, entry.name, bp.subtitle, bp.accentHex, R - 1.2, maxAniso);
  return { group, blueprint: bp };
}
