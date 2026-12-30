import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  AlertTriangle,
  BookOpen,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  ImagePlus,
  Loader2,
  RotateCcw,
  Save,
  Sparkles,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import {
  BASE_ATLAS_KIND_COLORS,
  BASE_ATLAS_KIND_LABELS,
  BaseAtlasEntry,
} from '../data/timelineAtlasBaseData';
import { Scene3DViewRole } from '../data/bundledAtlasImages';
import {
  CustomMap3DImage,
  CustomMap3DImageStore,
  EntryCustomImageWithSource,
  MAX_BATCH_UPLOAD_IMAGES,
  getEntryCustomImagesWithSource,
  inferViewRoleFromMeta,
  prepareCustomImagesFromFiles,
  removeCustomImageByKey,
} from '../utils/atlasCustomImages';
import {
  addMuseumPedestal,
  buildCerroNarrioDiorama,
  buildImageDriven3DDiorama,
  buildQuijosCofanesDiorama,
  buildWolfElJuncoDiorama,
  disposeObjectTree,
} from '../utils/atlasScene3DBuilders';
import { buildFromSceneBlueprint } from '../utils/atlasBlueprintDioramaBuilder';
import { extractSceneBlueprint } from '../utils/atlasSceneBlueprint';
import {
  SCENE_3D_BIOME_LABELS,
  SCENE_3D_LIGHTING_LABELS,
  SavedAtlasScene3D,
  Scene3DArchetype,
  Scene3DBiome,
  Scene3DImagePalette,
  Scene3DLighting,
  generateScene3DConfigFromImages,
  getDefaultScene3DConfig,
  inferArchetype,
  saveAndVerifyAtlasScene3D,
} from '../utils/atlasScene3DStore';
import { StagedImagesUploadModal } from './StagedImagesUploadModal';

interface AtlasEntryScene3DModalProps {
  entry: BaseAtlasEntry;
  initialConfig?: SavedAtlasScene3D;
  customImagesStore: CustomMap3DImageStore;
  onImagesChange: (store: CustomMap3DImageStore) => void;
  onSaved: (config: SavedAtlasScene3D) => void;
  onClose: () => void;
}

type CameraPresetKey = 'general' | 'suelo' | 'superior';

type CameraPresetMap = Record<
  CameraPresetKey,
  { label: string; pos: [number, number, number]; target: [number, number, number] }
>;

const DEFAULT_CAMERA_PRESETS: CameraPresetMap = {
  general: { label: 'General', pos: [-7.5, 16.5, 34.5], target: [0, 1.0, 0] },
  suelo: { label: 'Nivel suelo', pos: [6.5, 3.2, 13.5], target: [0, 1.3, 0] },
  superior: { label: 'Superior', pos: [0.1, 44.0, 8.8], target: [0, 0, 0] },
};

function getCameraPresetsForArchetype(archetype: Scene3DArchetype): CameraPresetMap {
  if (archetype === 'cerro-narrio') {
    return {
      general: { label: 'General', pos: [-7.2, 16.8, 35.8], target: [0, 1.4, 0] },
      suelo: { label: 'Nivel suelo', pos: [-3.4, 2.8, 16.4], target: [-1.4, 1.6, 7.2] },
      superior: { label: 'Superior', pos: [0.1, 45.0, 8.5], target: [0, 0, -0.5] },
    };
  }
  if (archetype === 'wolf-el-junco') {
    return {
      general: { label: 'General', pos: [0.0, 17.5, 37.0], target: [0, 1.5, -0.4] },
      suelo: { label: 'Nivel suelo', pos: [7.2, 6.2, 11.2], target: [7.2, 3.1, -0.4] },
      superior: { label: 'Superior', pos: [0.1, 45.5, 8.5], target: [0, 0, -0.4] },
    };
  }
  if (archetype === 'quijos-cofanes') {
    return {
      general: { label: 'General', pos: [-3.5, 16.8, 36.2], target: [0, 1.2, 0.2] },
      suelo: { label: 'Nivel suelo', pos: [-1.8, 2.8, 13.6], target: [-0.2, 1.1, 3.8] },
      superior: { label: 'Superior', pos: [0.1, 45.0, 8.2], target: [0, 0, 0] },
    };
  }
  return DEFAULT_CAMERA_PRESETS;
}

const ARCHETYPE_BADGE_LABELS: Record<Exclude<Scene3DArchetype, 'auto'>, string> = {
  'cerro-narrio': 'Maqueta Cerro Narrío',
  'wolf-el-junco': 'Maqueta Wolf y El Junco',
  'quijos-cofanes': 'Maqueta Quijos y Cofanes',
};

const ROLE_ORDER: Scene3DViewRole[] = ['superior', 'isometrica', 'suelo'];
const ROLE_LABELS: Record<Scene3DViewRole, string> = {
  superior: 'Mapa',
  isometrica: 'Iso',
  suelo: 'Suelo',
};

const BIOME_ORDER: Scene3DBiome[] = ['andes', 'costa', 'amazonia', 'galapagos', 'urbano'];
const LIGHTING_ORDER: Scene3DLighting[] = ['dia', 'atardecer', 'noche'];

const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

function seededNoise(x: number, z: number): number {
  const n = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453;
  return n - Math.floor(n);
}

function createSurfaceTexture(
  baseHex: string,
  accentHex: string,
  grainAlpha = 0.14,
  repeat = 3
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
      const rw = 2 + seededNoise(i, 4.1) * 8;
      const rh = 2 + seededNoise(i, 8.9) * 8;
      ctx.globalAlpha = grainAlpha * (0.4 + seededNoise(i, 3.3) * 0.6);
      ctx.fillStyle = i % 2 === 0 ? accentHex : '#1c1917';
      ctx.fillRect(rx, ry, rw, rh);
    }
    ctx.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  return tex;
}

function createLabelTexture(title: string, subtitle: string, accentHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#faf9f6';
    ctx.fillRect(0, 0, 512, 192);
    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 0, 14, 192);
    ctx.strokeStyle = '#d6d3d1';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, 506, 186);
    ctx.fillStyle = '#1c1917';
    ctx.font = 'bold 28px system-ui, sans-serif';
    const clipped = title.length > 30 ? `${title.slice(0, 29)}…` : title;
    ctx.fillText(clipped, 34, 82);
    ctx.fillStyle = '#57534e';
    ctx.font = '20px system-ui, sans-serif';
    const clippedSub = subtitle.length > 44 ? `${subtitle.slice(0, 43)}…` : subtitle;
    ctx.fillText(clippedSub, 34, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function groundHeightAt(biome: Scene3DBiome, x: number, z: number, elevScale: number): number {
  const dist = Math.hypot(x, z);
  const wave = Math.sin(x * 0.45) * Math.cos(z * 0.45) * 0.25;
  const edgeFade = THREE.MathUtils.smoothstep(dist, 9.5, 13.5);
  let h = 0;

  if (biome === 'andes') {
    const peakDist = Math.hypot(x + 2.2, z + 2.8);
    const peak = Math.max(0, 3.6 - peakDist * 0.58);
    const terrace = Math.round((Math.max(0, 1.3 - Math.hypot(x - 1.5, z - 0.8) * 0.22)) * 4) / 4;
    h = (peak * peak * 0.19 + terrace * 0.42 + wave * 0.35) * elevScale;
  } else if (biome === 'costa') {
    const sandBank = Math.max(0, 1.0 - dist * 0.085);
    const dune = Math.sin(x * 0.35 + 1.0) * 0.16;
    h = (sandBank * 0.95 + dune - 0.18) * Math.max(0.6, elevScale * 0.85);
    if (dist > 6.8) h -= (dist - 6.8) * 0.28;
  } else if (biome === 'amazonia') {
    const riverChannel = Math.exp(-Math.pow((x - Math.sin(z * 0.36) * 2.1) / 1.45, 2));
    h = (0.65 + wave * 0.45 - riverChannel * 1.1) * Math.max(0.6, elevScale * 0.85);
  } else if (biome === 'galapagos') {
    const coneDist = Math.hypot(x + 1.0, z + 1.2);
    const cone = Math.max(0, 3.3 - coneDist * 0.52);
    const crater = coneDist < 1.35 ? (1.35 - coneDist) * 0.85 : 0;
    const islandFade = dist > 7.4 ? (dist - 7.4) * 0.45 : 0;
    h = (cone * 0.72 - crater - islandFade + 0.38 + wave * 0.25) * elevScale;
  } else {
    const plaza = dist < 5.6 ? 0.25 : 0.25 - (dist - 5.6) * 0.04;
    h = plaza + wave * 0.08;
  }

  return h * (1 - edgeFade * 0.4);
}

function createTreeGroup(
  trunkGeo: THREE.BufferGeometry,
  crownGeo: THREE.BufferGeometry,
  trunkMat: THREE.Material,
  crownMat: THREE.Material,
  scale = 1
): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(trunkGeo, trunkMat);
  trunk.position.y = 0.55;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  const crown = new THREE.Mesh(crownGeo, crownMat);
  crown.position.y = 1.45;
  crown.castShadow = true;
  g.add(trunk, crown);
  g.scale.setScalar(scale);
  return g;
}

function buildBiomeContent(
  biome: Scene3DBiome,
  elevScale: number,
  entry: BaseAtlasEntry,
  maxAniso: number,
  imagePalette?: Scene3DImagePalette
): THREE.Group {
  const group = new THREE.Group();

  // Terrain mesh
  const segs = 48;
  const terrainGeo = new THREE.PlaneGeometry(24, 24, segs, segs);
  terrainGeo.rotateX(-Math.PI / 2);
  const pos = terrainGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    pos.setY(i, groundHeightAt(biome, x, z, elevScale));
  }
  terrainGeo.computeVertexNormals();

  const palette: Record<Scene3DBiome, { ground: string; accent: string; rough: number }> = {
    andes: { ground: '#5c6e42', accent: '#7c7654', rough: 0.92 },
    costa: { ground: '#d6be8a', accent: '#b79b64', rough: 0.88 },
    amazonia: { ground: '#2e5c34', accent: '#45763a', rough: 0.94 },
    galapagos: { ground: '#47433e', accent: '#6d6255', rough: 0.95 },
    urbano: { ground: '#a89f91', accent: '#877d6e', rough: 0.86 },
  };
  const basePal = palette[biome];
  const groundHex = imagePalette?.groundHex ?? basePal.ground;
  const accentHex = imagePalette?.accentHex ?? basePal.accent;
  const waterHex = imagePalette?.waterHex ?? (biome === 'amazonia' ? '#1f6f68' : biome === 'galapagos' ? '#0b4f6c' : '#0e7490');
  const foliageHex = imagePalette?.foliageHex ?? (biome === 'amazonia' ? '#1f5e2c' : biome === 'costa' ? '#3f7d3a' : biome === 'urbano' ? '#3b733b' : '#2d5a34');
  const stoneHex = imagePalette?.stoneHex ?? '#8d8476';

  const groundTex = createSurfaceTexture(groundHex, accentHex, 0.22, 4);
  groundTex.anisotropy = maxAniso;

  const terrainMat = new THREE.MeshStandardMaterial({
    map: groundTex,
    roughness: basePal.rough,
    metalness: 0.02,
  });
  const terrain = new THREE.Mesh(terrainGeo, terrainMat);
  terrain.receiveShadow = true;
  // Circular clip silhouette via radial height falloff & brass museum rim pedestal
  const discGeo = terrain.geometry.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < discGeo.count; i++) {
    const x = discGeo.getX(i);
    const z = discGeo.getZ(i);
    const d = Math.hypot(x, z);
    if (d > 12.1) {
      const s = 12.1 / d;
      discGeo.setX(i, x * s);
      discGeo.setZ(i, z * s);
      discGeo.setY(i, 0.04);
    }
  }
  terrain.geometry.computeVertexNormals();
  group.add(terrain);

  addMuseumPedestal(
    group,
    groundHex,
    '#5e4b38',
    12.3,
    2.1,
    imagePalette?.strataHexes,
    maxAniso
  );

  // Shared materials
  const stoneTex = createSurfaceTexture(stoneHex, '#6b6459', 0.25, 2);
  stoneTex.anisotropy = maxAniso;
  const stoneMat = new THREE.MeshStandardMaterial({
    map: stoneTex,
    roughness: 0.88,
    metalness: 0.04,
  });
  const darkStoneMat = new THREE.MeshStandardMaterial({
    color: '#57534e',
    roughness: 0.9,
    metalness: 0.08,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: '#6b4226',
    roughness: 0.84,
    metalness: 0.03,
  });
  const thatchMat = new THREE.MeshStandardMaterial({
    color: '#b0894f',
    roughness: 0.96,
    metalness: 0.0,
  });
  const bronzeMat = new THREE.MeshStandardMaterial({
    color: '#b48a3e',
    roughness: 0.34,
    metalness: 0.82,
  });

  // Hero multi-part structure tailored to each biome
  if (biome === 'andes') {
    const sx = 1.2;
    const sz = 0.6;
    const sy = groundHeightAt(biome, sx, sz, elevScale);

    const temple = new THREE.Group();
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.45, 2.6), darkStoneMat);
    plinth.position.y = 0.22;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    temple.add(plinth);

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.0, 0.72), stoneMat);
    leftWall.position.set(-1.1, 1.4, 0);
    leftWall.castShadow = true;
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.0, 0.72), stoneMat);
    rightWall.position.set(1.1, 1.4, 0);
    rightWall.castShadow = true;
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.48, 0.88), stoneMat);
    lintel.position.set(0, 2.6, 0);
    lintel.castShadow = true;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(3.65, 0.18, 1.02), darkStoneMat);
    cap.position.set(0, 2.92, 0);
    const sunDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.1, 24), bronzeMat);
    sunDisc.rotation.x = Math.PI / 2;
    sunDisc.position.set(0, 3.25, 0);
    const step1 = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.2, 0.65), darkStoneMat);
    step1.position.set(0, 0.1, 1.55);
    const step2 = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.2, 0.45), stoneMat);
    step2.position.set(0, 0.3, 1.3);
    temple.add(leftWall, rightWall, lintel, cap, sunDisc, step1, step2);
    temple.position.set(sx, sy, sz);
    group.add(temple);

    // Snow cap on mountain peak
    const px = -2.2;
    const pz = -2.8;
    const py = groundHeightAt(biome, px, pz, elevScale);
    const snowMat = new THREE.MeshStandardMaterial({
      color: '#f1f5f9',
      roughness: 0.62,
      metalness: 0.02,
    });
    const snowCap = new THREE.Mesh(new THREE.ConeGeometry(1.55, 1.2 * Math.max(0.6, elevScale), 18), snowMat);
    snowCap.position.set(px, py - 0.15, pz);
    snowCap.castShadow = true;
    group.add(snowCap);

    // Instanced highland trees & rocks
    const count = 24;
    const trunkInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.08, 0.11, 0.75, 7), woodMat, count);
    const crownInst = new THREE.InstancedMesh(new THREE.ConeGeometry(0.48, 1.35, 8), new THREE.MeshStandardMaterial({ color: foliageHex, roughness: 0.9 }), count);
    trunkInst.castShadow = true;
    crownInst.castShadow = true;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + seededNoise(i, 5) * 0.45;
      const rad = 4.6 + seededNoise(i, 9) * 5.0;
      const tx = Math.cos(ang) * rad;
      const tz = Math.sin(ang) * rad;
      const ty = groundHeightAt(biome, tx, tz, elevScale);
      const sc = 0.8 + seededNoise(i, 12) * 0.45;
      _dummy.position.set(tx, ty + 0.32 * sc, tz);
      _dummy.scale.setScalar(sc);
      _dummy.rotation.set(0, ang, 0);
      _dummy.updateMatrix();
      trunkInst.setMatrixAt(i, _dummy.matrix);
      _dummy.position.set(tx, ty + 1.1 * sc, tz);
      _dummy.updateMatrix();
      crownInst.setMatrixAt(i, _dummy.matrix);
      _color.setHSL(0.32 + seededNoise(i, 15) * 0.05, 0.36, 0.25 + seededNoise(i, 18) * 0.08);
      crownInst.setColorAt(i, _color);
    }
    trunkInst.instanceMatrix.needsUpdate = true;
    crownInst.instanceMatrix.needsUpdate = true;
    trunkInst.computeBoundingSphere();
    crownInst.computeBoundingSphere();
    group.add(trunkInst, crownInst);
  } else if (biome === 'costa') {
    const waterMat = new THREE.MeshPhysicalMaterial({
      color: waterHex,
      roughness: 0.18,
      metalness: 0.05,
      clearcoat: 0.85,
      transparent: true,
      opacity: 0.86,
    });
    const water = new THREE.Mesh(new THREE.CylinderGeometry(12.15, 12.15, 0.22, 48), waterMat);
    water.position.y = -0.35;
    water.receiveShadow = true;
    group.add(water);

    const hy = groundHeightAt(biome, 0, 0, elevScale);
    const hut = new THREE.Group();
    const mound = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.1, 0.55, 24), stoneMat);
    mound.position.y = 0.25;
    mound.receiveShadow = true;
    hut.add(mound);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 1.85, 8), woodMat);
      post.position.set(Math.cos(a) * 1.45, 1.25, Math.sin(a) * 1.45);
      post.castShadow = true;
      hut.add(post);
    }
    const floorDeck = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.16, 12), woodMat);
    floorDeck.position.y = 0.9;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.45, 1.7, 12), thatchMat);
    roof.position.y = 2.85;
    roof.castShadow = true;
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), bronzeMat);
    finial.position.y = 3.78;
    hut.add(floorDeck, roof, finial);
    hut.position.set(0, hy - 0.1, 0);
    group.add(hut);

    const count = 20;
    const trunkInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.08, 0.13, 2.2, 8), woodMat, count);
    const crownInst = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.65, 0), new THREE.MeshStandardMaterial({ color: foliageHex, roughness: 0.85 }), count);
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + 0.3;
      const rad = 3.8 + seededNoise(i, 7) * 2.6;
      const tx = Math.cos(ang) * rad;
      const tz = Math.sin(ang) * rad;
      const ty = groundHeightAt(biome, tx, tz, elevScale);
      const sc = 0.78 + seededNoise(i, 4) * 0.42;
      _dummy.position.set(tx, ty + 1.0 * sc, tz);
      _dummy.rotation.set(seededNoise(i, 2) * 0.2 - 0.1, ang, seededNoise(i, 3) * 0.2 - 0.1);
      _dummy.scale.setScalar(sc);
      _dummy.updateMatrix();
      trunkInst.setMatrixAt(i, _dummy.matrix);
      _dummy.position.set(tx, ty + 2.15 * sc, tz);
      _dummy.scale.set(sc * 1.35, sc * 0.52, sc * 1.35);
      _dummy.updateMatrix();
      crownInst.setMatrixAt(i, _dummy.matrix);
      _color.setHSL(0.28 + seededNoise(i, 6) * 0.05, 0.44, 0.33 + seededNoise(i, 8) * 0.08);
      crownInst.setColorAt(i, _color);
    }
    trunkInst.instanceMatrix.needsUpdate = true;
    crownInst.instanceMatrix.needsUpdate = true;
    trunkInst.computeBoundingSphere();
    crownInst.computeBoundingSphere();
    group.add(trunkInst, crownInst);
  } else if (biome === 'amazonia') {
    const riverMat = new THREE.MeshPhysicalMaterial({
      color: waterHex,
      roughness: 0.16,
      metalness: 0.04,
      clearcoat: 0.85,
      transparent: true,
      opacity: 0.9,
    });
    const river = new THREE.Mesh(new THREE.PlaneGeometry(22.5, 22.5), riverMat);
    river.rotation.x = -Math.PI / 2;
    river.position.y = 0.06;
    river.receiveShadow = true;
    group.add(river);

    // Maloca hut on east bank
    const hx = 3.2;
    const hz = -0.8;
    const hy = groundHeightAt(biome, hx, hz, elevScale);
    const maloca = new THREE.Group();
    const deck = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.2, 0.35, 16), woodMat);
    deck.position.y = 0.17;
    const walls = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.85, 1.2, 16), woodMat);
    walls.position.y = 0.9;
    walls.castShadow = true;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.55, 1.9, 16), thatchMat);
    roof.position.y = 2.35;
    roof.castShadow = true;
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 1.3), darkStoneMat);
    ridge.position.y = 3.25;
    maloca.add(deck, walls, roof, ridge);
    maloca.position.set(hx, hy, hz);
    group.add(maloca);

    // Canoe near shore
    const canoe = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 1.9, 6, 12), woodMat);
    canoe.rotation.z = Math.PI / 2;
    canoe.rotation.y = 0.45;
    canoe.scale.set(1, 0.65, 1);
    canoe.position.set(0.2, 0.16, 1.4);
    canoe.castShadow = true;
    group.add(canoe);

    // Dense instanced jungle canopy
    const count = 42;
    const trunkInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.09, 0.14, 1.75, 7), woodMat, count);
    const crownInst = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.95, 1), new THREE.MeshStandardMaterial({ color: foliageHex, roughness: 0.92 }), count);
    trunkInst.castShadow = true;
    crownInst.castShadow = true;
    let placed = 0;
    for (let i = 0; i < count * 2 && placed < count; i++) {
      const tx = (seededNoise(i, 11) - 0.5) * 18.5;
      const tz = (seededNoise(i, 23) - 0.5) * 18.5;
      const ty = groundHeightAt(biome, tx, tz, elevScale);
      if (ty < 0.25 || Math.hypot(tx - hx, tz - hz) < 2.9 || Math.hypot(tx, tz) > 10.2) continue;
      const sc = 0.72 + seededNoise(i, 31) * 0.68;
      _dummy.position.set(tx, ty + 0.8 * sc, tz);
      _dummy.scale.setScalar(sc);
      _dummy.rotation.set(0, seededNoise(i, 41) * Math.PI * 2, 0);
      _dummy.updateMatrix();
      trunkInst.setMatrixAt(placed, _dummy.matrix);
      _dummy.position.set(tx, ty + 1.85 * sc, tz);
      _dummy.scale.set(sc * 1.15, sc * 0.78, sc * 1.15);
      _dummy.updateMatrix();
      crownInst.setMatrixAt(placed, _dummy.matrix);
      _color.setHSL(0.31 + seededNoise(i, 47) * 0.06, 0.48, 0.22 + seededNoise(i, 53) * 0.11);
      crownInst.setColorAt(placed, _color);
      placed++;
    }
    trunkInst.count = placed;
    crownInst.count = placed;
    trunkInst.instanceMatrix.needsUpdate = true;
    crownInst.instanceMatrix.needsUpdate = true;
    trunkInst.computeBoundingSphere();
    crownInst.computeBoundingSphere();
    group.add(trunkInst, crownInst);
  } else if (biome === 'galapagos') {
    const seaMat = new THREE.MeshPhysicalMaterial({
      color: waterHex,
      roughness: 0.14,
      metalness: 0.06,
      clearcoat: 0.9,
      transparent: true,
      opacity: 0.88,
    });
    const sea = new THREE.Mesh(new THREE.CylinderGeometry(12.2, 12.2, 0.24, 48), seaMat);
    sea.position.y = -0.32;
    sea.receiveShadow = true;
    group.add(sea);

    // Crater lagoon pool (El Junco inspiration)
    const lagoon = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.0, 0.14, 24),
      new THREE.MeshPhysicalMaterial({ color: '#0284c7', roughness: 0.1, clearcoat: 1 })
    );
    lagoon.position.set(-1.0, groundHeightAt(biome, -1.0, -1.2, elevScale) + 0.08, -1.2);
    group.add(lagoon);

    // Basalt boulders & cacti via InstancedMesh
    const rockCount = 26;
    const rockGeo = new THREE.DodecahedronGeometry(0.55, 0);
    const rockInst = new THREE.InstancedMesh(rockGeo, darkStoneMat, rockCount);
    rockInst.castShadow = true;
    rockInst.receiveShadow = true;
    for (let i = 0; i < rockCount; i++) {
      const ang = (i / rockCount) * Math.PI * 2;
      const rad = 2.6 + seededNoise(i, 13) * 4.4;
      const rx = Math.cos(ang) * rad;
      const rz = Math.sin(ang) * rad;
      const ry = groundHeightAt(biome, rx, rz, elevScale);
      const sc = 0.5 + seededNoise(i, 17) * 0.9;
      _dummy.position.set(rx, ry + sc * 0.15, rz);
      _dummy.rotation.set(seededNoise(i, 19), ang, seededNoise(i, 21));
      _dummy.scale.set(sc * 1.2, sc * 0.65, sc);
      _dummy.updateMatrix();
      rockInst.setMatrixAt(i, _dummy.matrix);
    }
    rockInst.instanceMatrix.needsUpdate = true;
    rockInst.computeBoundingSphere();
    group.add(rockInst);

    const cactusMat = new THREE.MeshStandardMaterial({ color: '#4d7c0f', roughness: 0.85 });
    for (let i = 0; i < 6; i++) {
      const cx = 2.4 + seededNoise(i, 29) * 2.5;
      const cz = -1.8 + seededNoise(i, 37) * 4.2;
      const cy = groundHeightAt(biome, cx, cz, elevScale);
      const cactus = createTreeGroup(
        new THREE.CylinderGeometry(0.11, 0.13, 1.05, 8),
        new THREE.SphereGeometry(0.28, 10, 10),
        cactusMat,
        cactusMat,
        0.95
      );
      cactus.position.set(cx, cy, cz);
      group.add(cactus);
    }
  } else {
    // Patrimonio / Hito plaza monument
    const py = groundHeightAt(biome, 0, 0, elevScale);
    const monument = new THREE.Group();
    const step1 = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.25, 5.2), darkStoneMat);
    step1.position.y = 0.12;
    step1.receiveShadow = true;
    const step2 = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.25, 3.8), stoneMat);
    step2.position.y = 0.37;
    const pedestal = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.1, 2.0), stoneMat);
    pedestal.position.y = 1.05;
    pedestal.castShadow = true;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.62, 3.2, 4), stoneMat);
    shaft.rotation.y = Math.PI / 4;
    shaft.position.y = 3.2;
    shaft.castShadow = true;
    const tip = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), bronzeMat);
    tip.position.y = 5.05;
    tip.castShadow = true;
    monument.add(step1, step2, pedestal, shaft, tip);
    monument.position.set(0, py, 0);
    group.add(monument);

    // 4 ornamental corner bollards & plaza trees
    const count = 12;
    const trunkInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.08, 0.11, 1.15, 8), woodMat, count);
    const crownInst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.75, 12, 10), new THREE.MeshStandardMaterial({ color: foliageHex, roughness: 0.86 }), count);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const r = 6.2;
      const tx = Math.cos(a) * r;
      const tz = Math.sin(a) * r;
      const ty = groundHeightAt(biome, tx, tz, elevScale);
      _dummy.position.set(tx, ty + 0.55, tz);
      _dummy.scale.setScalar(1);
      _dummy.rotation.set(0, a, 0);
      _dummy.updateMatrix();
      trunkInst.setMatrixAt(i, _dummy.matrix);
      _dummy.position.set(tx, ty + 1.5, tz);
      _dummy.updateMatrix();
      crownInst.setMatrixAt(i, _dummy.matrix);
    }
    trunkInst.instanceMatrix.needsUpdate = true;
    crownInst.instanceMatrix.needsUpdate = true;
    trunkInst.computeBoundingSphere();
    crownInst.computeBoundingSphere();
    group.add(trunkInst, crownInst);
  }

  // Front informational museum plaque anchored to the diorama
  const kindColor = BASE_ATLAS_KIND_COLORS[entry.kind].hex;
  const labelTex = createLabelTexture(entry.name, `${entry.geo.regionLabel} · ${entry.period}`, kindColor);
  labelTex.anisotropy = maxAniso;
  const plaqueGroup = new THREE.Group();
  const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.85, 8), darkStoneMat);
  legL.position.set(-1.35, 0.42, 0);
  const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.85, 8), darkStoneMat);
  legR.position.set(1.35, 0.42, 0);
  const backing = new THREE.Mesh(new THREE.BoxGeometry(3.3, 1.25, 0.08), darkStoneMat);
  backing.position.set(0, 1.05, -0.02);
  backing.castShadow = true;
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(3.12, 1.12),
    new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.55, metalness: 0.05 })
  );
  face.position.set(0, 1.05, 0.03);
  plaqueGroup.add(legL, legR, backing, face);
  const pz = 5.4;
  plaqueGroup.position.set(0, groundHeightAt(biome, 0, pz, elevScale), pz);
  group.add(plaqueGroup);

  return group;
}

export const AtlasEntryScene3DModal: React.FC<AtlasEntryScene3DModalProps> = ({
  entry,
  initialConfig,
  customImagesStore,
  onImagesChange,
  onSaved,
  onClose,
}) => {
  const [config, setConfig] = useState<SavedAtlasScene3D>(
    () => initialConfig ?? getDefaultScene3DConfig(entry)
  );
  const [dockOpen, setDockOpen] = useState(true);
  const [fichaOpen, setFichaOpen] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [sceneNotice, setSceneNotice] = useState<string | null>(null);
  const [saveReport, setSaveReport] = useState<{
    ok: boolean;
    source: 'save' | 'generate';
    modeLabel: string;
    biomeLabel: string;
    lightingLabel: string;
    photosCount: number;
    hasSuperiorMap: boolean;
    usedImagePalette: boolean;
    hasLinkedIframeSite: boolean;
    error?: string;
  } | null>(null);
  const [stagedUpload, setStagedUpload] = useState<{
    items: CustomMap3DImage[];
    warning: string | null;
  } | null>(null);

  const uploadInputId = React.useId();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const engineRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    keyLight: THREE.DirectionalLight;
    hemiLight: THREE.HemisphereLight;
    rimLight: THREE.DirectionalLight;
    contentGroup: THREE.Group | null;
    photosGroup: THREE.Group | null;
    requestRender: () => void;
    flyToPreset: (preset: CameraPresetKey) => void;
    isSoftwareGl: boolean;
  } | null>(null);

  const entryPhotos = useMemo(
    () => getEntryCustomImagesWithSource(customImagesStore, entry),
    [customImagesStore, entry]
  );

  const blueprint = useMemo(
    () => extractSceneBlueprint(entry, config.biome),
    [entry, config.biome]
  );

  const resolvedPhotos = useMemo(
    () =>
      entryPhotos.map((p, idx) => ({
        ...p,
        effectiveRole: (config.viewRoleOverrides?.[p.id] ??
          p.role ??
          inferViewRoleFromMeta(p.caption, idx)) as Scene3DViewRole,
      })),
    [entryPhotos, config.viewRoleOverrides]
  );

  const superiorImg = useMemo(
    () => resolvedPhotos.find((p) => p.effectiveRole === 'superior') ?? null,
    [resolvedPhotos]
  );

  const inferredArchetype = useMemo(() => inferArchetype(entry), [entry]);
  const activeArchetype: Scene3DArchetype =
    config.archetype && config.archetype !== 'auto' ? config.archetype : inferredArchetype;
  const effectiveRenderMode =
    config.renderMode ??
    (activeArchetype !== 'auto' ? 'escultorico' : superiorImg ? 'reconstruido' : 'escultorico');

  const cameraPresets = useMemo(
    () =>
      effectiveRenderMode === 'reconstruido' && superiorImg
        ? DEFAULT_CAMERA_PRESETS
        : getCameraPresetsForArchetype(activeArchetype),
    [effectiveRenderMode, superiorImg, activeArchetype]
  );
  const cameraPresetsRef = useRef<CameraPresetMap>(cameraPresets);
  cameraPresetsRef.current = cameraPresets;

  const handleCyclePhotoRole = (photoId: string, currentRole: Scene3DViewRole) => {
    const nextRole = ROLE_ORDER[(ROLE_ORDER.indexOf(currentRole) + 1) % ROLE_ORDER.length];
    setConfig((prev) => ({
      ...prev,
      viewRoleOverrides: {
        ...(prev.viewRoleOverrides ?? {}),
        [photoId]: nextRole,
      },
    }));
    setSceneNotice(`Rol de vista actualizado a «${ROLE_LABELS[nextRole]}».`);
    window.setTimeout(() => setSceneNotice(null), 2200);
  };

  const handleRemoveScenePhoto = (photo: EntryCustomImageWithSource) => {
    const nextStore = removeCustomImageByKey(photo.storageKey, photo.id);
    onImagesChange(nextStore);
    if (config.backdropImageId === photo.id) {
      setConfig((prev) => ({ ...prev, backdropImageId: undefined }));
    }
    setSceneNotice('Imagen eliminada y sincronizada en todas las vistas.');
    window.setTimeout(() => setSceneNotice(null), 2600);
  };

  // Close on Escape, toggle dock on H
  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        onClose();
      } else if (ev.key === 'h' || ev.key === 'H') {
        const tag = (ev.target as HTMLElement | null)?.tagName;
        if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
          setDockOpen((v) => !v);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  // Initialize Three.js WebGL renderer once on mount
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#e8dcc4');
    scene.fog = new THREE.FogExp2('#e8dcc4', 0.0085);

    const width = Math.max(320, container.clientWidth);
    const height = Math.max(240, container.clientHeight);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.2, 220);
    camera.position.set(...cameraPresetsRef.current.general.pos);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const hemiLight = new THREE.HemisphereLight('#f2e8cf', '#785f42', 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#fff2d4', 2.2);
    keyLight.position.set(18, 28, 20);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -23;
    keyLight.shadow.camera.right = 23;
    keyLight.shadow.camera.top = 23;
    keyLight.shadow.camera.bottom = -23;
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 72;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#c4dcf0', 0.72);
    rimLight.position.set(-18, 14, -22);
    scene.add(rimLight);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 4.2;
    controls.maxDistance = 68;
    controls.maxPolarAngle = Math.PI * 0.485;
    controls.target.set(...cameraPresetsRef.current.general.target);
    controls.update();

    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let transitionActive = false;
    const goalPos = new THREE.Vector3();
    const goalTarget = new THREE.Vector3();
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        if (disposed) return;
        const delta = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;
        renderDirty = false;

        if (transitionActive) {
          camera.position.lerp(goalPos, 1 - Math.exp(-7 * delta));
          controls.target.lerp(goalTarget, 1 - Math.exp(-7 * delta));
          if (
            _vec3A.copy(camera.position).distanceTo(goalPos) < 0.04 &&
            _vec3B.copy(controls.target).distanceTo(goalTarget) < 0.04
          ) {
            camera.position.copy(goalPos);
            controls.target.copy(goalTarget);
            transitionActive = false;
          } else {
            renderDirty = true;
          }
        }

        // Gently animate circling birds & flickering flames on real hardware GPUs
        if (!isSoftwareGl && engineRef.current?.contentGroup) {
          const t = now * 0.001;
          let hasAnim = false;
          engineRef.current.contentGroup.traverse((obj) => {
            const ob = obj.userData.orbitBird as
              | { radius: number; y: number; speed: number; phase: number; cx: number; cz: number }
              | undefined;
            if (ob) {
              const ang = t * ob.speed + ob.phase;
              obj.position.set(
                ob.cx + Math.cos(ang) * ob.radius,
                ob.y + Math.sin(ang * 2) * 0.22,
                ob.cz + Math.sin(ang) * ob.radius * 0.85
              );
              obj.rotation.y = -ang;
              hasAnim = true;
            }
            if (obj.userData.isFlame) {
              const flick = 0.92 + Math.sin(t * 9.5 + obj.id) * 0.12;
              obj.scale.set(flick, 0.9 + Math.sin(t * 13.0 + obj.id) * 0.18, flick);
              hasAnim = true;
            }
          });
          if (hasAnim) renderDirty = true;
        }

        controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty && !disposed) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    const flyToPreset = (presetKey: CameraPresetKey) => {
      const preset = cameraPresetsRef.current[presetKey];
      goalPos.set(...preset.pos);
      goalTarget.set(...preset.target);
      transitionActive = true;
      requestRender();
    };

    controls.addEventListener('start', () => {
      transitionActive = false;
    });
    controls.addEventListener('change', requestRender);

    const onResize = () => {
      if (!container || disposed) return;
      const w = Math.max(320, container.clientWidth);
      const h = Math.max(240, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', onResize);

    engineRef.current = {
      renderer,
      scene,
      camera,
      controls,
      keyLight,
      hemiLight,
      rimLight,
      contentGroup: null,
      photosGroup: null,
      requestRender,
      flyToPreset,
      isSoftwareGl,
    };

    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      controls.dispose();
      if (engineRef.current?.contentGroup) {
        scene.remove(engineRef.current.contentGroup);
        disposeObjectTree(engineRef.current.contentGroup);
      }
      if (engineRef.current?.photosGroup) {
        scene.remove(engineRef.current.photosGroup);
        disposeObjectTree(engineRef.current.photosGroup);
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      engineRef.current = null;
    };
  }, []);

  // Rebuild 3D diorama (bespoke 3-view archetype, image-projected relief block, or biome fallback)
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    let cancelled = false;

    const mountBuilt = (built: THREE.Group) => {
      if (cancelled) {
        disposeObjectTree(built);
        return;
      }
      if (engine.contentGroup) {
        engine.scene.remove(engine.contentGroup);
        disposeObjectTree(engine.contentGroup);
        engine.contentGroup = null;
      }
      engine.contentGroup = built;
      engine.scene.add(built);
      if (!engine.isSoftwareGl) {
        engine.renderer.compile(engine.scene, engine.camera);
      }
      engine.requestRender();
    };

    const maxAniso = engine.renderer.capabilities.getMaxAnisotropy();
    const useReconstructed = effectiveRenderMode === 'reconstruido' && Boolean(superiorImg?.src);

    if (useReconstructed && superiorImg) {
      buildImageDriven3DDiorama(
        superiorImg.src,
        config.biome,
        config.elevationScale,
        entry,
        maxAniso,
        config.imagePalette
      ).then((rebuilt) => {
        if (cancelled) {
          if (rebuilt) disposeObjectTree(rebuilt);
          return;
        }
        if (rebuilt) {
          mountBuilt(rebuilt);
        } else {
          const { group } = buildFromSceneBlueprint(
            entry,
            config.elevationScale,
            maxAniso,
            config.biome,
            config.imagePalette
          );
          mountBuilt(group);
        }
      });
    } else if (activeArchetype === 'cerro-narrio') {
      mountBuilt(buildCerroNarrioDiorama(config.elevationScale, entry, maxAniso));
    } else if (activeArchetype === 'wolf-el-junco') {
      mountBuilt(buildWolfElJuncoDiorama(config.elevationScale, entry, maxAniso));
    } else if (activeArchetype === 'quijos-cofanes') {
      mountBuilt(buildQuijosCofanesDiorama(config.elevationScale, entry, maxAniso));
    } else {
      const { group } = buildFromSceneBlueprint(
        entry,
        config.elevationScale,
        maxAniso,
        config.biome,
        config.imagePalette
      );
      mountBuilt(group);
    }

    return () => {
      cancelled = true;
    };
  }, [
    config.biome,
    config.elevationScale,
    config.imagePalette,
    effectiveRenderMode,
    activeArchetype,
    superiorImg?.src,
    entry,
  ]);

  // Update lighting preset (respecting imagePalette sky/fog/light tints when generated from images)
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    const ip = config.imagePalette;
    if (config.lighting === 'dia') {
      const sky = ip?.skyHex ?? '#e8dcc4';
      const fog = ip?.fogHex ?? sky;
      engine.scene.background = new THREE.Color(sky);
      engine.scene.fog = new THREE.FogExp2(fog, 0.0085);
      engine.keyLight.color.set(ip?.keyLightHex ?? '#fff2d4');
      engine.keyLight.intensity = 2.25;
      engine.keyLight.position.set(18, 28, 20);
      engine.hemiLight.color.set(sky);
      engine.hemiLight.groundColor.set(ip?.groundHex ?? '#785f42');
      engine.hemiLight.intensity = 0.96;
      engine.rimLight.color.set(ip?.rimLightHex ?? '#c4dcf0');
      engine.rimLight.intensity = 0.72;
    } else if (config.lighting === 'atardecer') {
      const sky = ip?.skyHex ?? '#f2c39a';
      const fog = ip?.fogHex ?? sky;
      engine.scene.background = new THREE.Color(sky);
      engine.scene.fog = new THREE.FogExp2(fog, 0.0095);
      engine.keyLight.color.set(ip?.keyLightHex ?? '#ffedd5');
      engine.keyLight.intensity = 2.4;
      engine.keyLight.position.set(-22, 11, 18);
      engine.hemiLight.color.set('#fde68a');
      engine.hemiLight.groundColor.set(ip?.groundHex ?? '#5c3d2e');
      engine.hemiLight.intensity = 0.78;
      engine.rimLight.color.set(ip?.rimLightHex ?? '#fb7185');
      engine.rimLight.intensity = 0.88;
    } else {
      const sky = ip?.skyHex ?? '#0f172a';
      const fog = ip?.fogHex ?? sky;
      engine.scene.background = new THREE.Color(sky);
      engine.scene.fog = new THREE.FogExp2(fog, 0.011);
      engine.keyLight.color.set(ip?.keyLightHex ?? '#cbd5e1');
      engine.keyLight.intensity = 0.95;
      engine.keyLight.position.set(-14, 20, 16);
      engine.hemiLight.color.set('#38bdf8');
      engine.hemiLight.groundColor.set(ip?.groundHex ?? '#1e293b');
      engine.hemiLight.intensity = 0.65;
      engine.rimLight.color.set(ip?.rimLightHex ?? '#f59e0b');
      engine.rimLight.intensity = 1.1;
    }
    engine.requestRender();
  }, [config.lighting, config.imagePalette]);

  // Mount uploaded photos as framed 3D display boards around the diorama
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    if (engine.photosGroup) {
      engine.scene.remove(engine.photosGroup);
      disposeObjectTree(engine.photosGroup);
      engine.photosGroup = null;
    }
    if (!config.showPhotosIn3D || entryPhotos.length === 0) {
      engine.requestRender();
      return;
    }

    const pGroup = new THREE.Group();
    const frameMat = new THREE.MeshStandardMaterial({
      color: '#292524',
      roughness: 0.55,
      metalness: 0.25,
    });
    const loader = new THREE.TextureLoader();
    const maxBoards = Math.min(8, entryPhotos.length);
    const maxAniso = engine.renderer.capabilities.getMaxAnisotropy();

    for (let i = 0; i < maxBoards; i++) {
      const photo = entryPhotos[i];
      const spread = Math.min(1.15, 0.56 + maxBoards * 0.04);
      const ang = -0.35 + (i - (maxBoards - 1) / 2) * spread * (maxBoards > 4 ? 0.62 : 1);
      const rad = maxBoards > 4 && i % 2 === 1 ? 6.9 : 5.9;
      const bx = Math.sin(ang) * rad;
      const bz = Math.cos(ang) * rad - 1.2;
      const by = groundHeightAt(config.biome, bx, bz, config.elevationScale);

      const board = new THREE.Group();
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.5, 8), frameMat);
      post.position.y = 0.75;
      post.castShadow = true;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.72, 0.1), frameMat);
      frame.position.y = 1.95;
      frame.castShadow = true;
      board.add(post, frame);

      loader.load(photo.src, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = maxAniso;
        const plane = new THREE.Mesh(
          new THREE.PlaneGeometry(2.14, 1.52),
          new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45, metalness: 0.04 })
        );
        plane.position.set(0, 1.95, 0.06);
        board.add(plane);
        engine.requestRender();
      });

      board.position.set(bx, by, bz);
      board.lookAt(0, by + 1.8, 12);
      pGroup.add(board);
    }

    // Optional panoramic backdrop panel generated from the selected uploaded photo
    if (config.useImageBackdrop) {
      const backdropPhoto =
        entryPhotos.find((p) => p.id === config.backdropImageId) ?? entryPhotos[0];
      if (backdropPhoto) {
        const backFrameMat = new THREE.MeshStandardMaterial({
          color: '#1c1917',
          roughness: 0.6,
          metalness: 0.2,
        });
        const backGroup = new THREE.Group();
        const backing = new THREE.Mesh(new THREE.BoxGeometry(12.6, 5.9, 0.22), backFrameMat);
        backing.position.set(0, 3.1, -7.8);
        backing.castShadow = true;
        backing.receiveShadow = true;
        const leftPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 4.4, 10), backFrameMat);
        leftPillar.position.set(-5.8, 1.4, -7.8);
        const rightPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 4.4, 10), backFrameMat);
        rightPillar.position.set(5.8, 1.4, -7.8);
        backGroup.add(backing, leftPillar, rightPillar);

        loader.load(backdropPhoto.src, (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = maxAniso;
          const imgPlane = new THREE.Mesh(
            new THREE.PlaneGeometry(12.1, 5.4),
            new THREE.MeshStandardMaterial({
              map: tex,
              roughness: 0.52,
              metalness: 0.02,
            })
          );
          imgPlane.position.set(0, 3.1, -7.66);
          backGroup.add(imgPlane);
          engine.requestRender();
        });
        pGroup.add(backGroup);
      }
    }

    engine.photosGroup = pGroup;
    engine.scene.add(pGroup);
    engine.requestRender();
  }, [
    entryPhotos,
    config.showPhotosIn3D,
    config.useImageBackdrop,
    config.backdropImageId,
    config.biome,
    config.elevationScale,
  ]);

  const buildAndShowSaveReport = (
    cfg: SavedAtlasScene3D,
    source: 'save' | 'generate',
    ok: boolean,
    error?: string
  ) => {
    const modeLabel =
      cfg.renderMode === 'reconstruido' && superiorImg
        ? 'Mapa 3D real (desde tu imagen superior)'
        : activeArchetype !== 'auto' && cfg.renderMode !== 'reconstruido'
        ? ARCHETYPE_BADGE_LABELS[activeArchetype]
        : 'Escultórico (desde la ficha del lugar)';
    setSaveReport({
      ok,
      source,
      modeLabel,
      biomeLabel: SCENE_3D_BIOME_LABELS[cfg.biome],
      lightingLabel: SCENE_3D_LIGHTING_LABELS[cfg.lighting],
      photosCount: resolvedPhotos.length,
      hasSuperiorMap: Boolean(superiorImg),
      usedImagePalette: Boolean(cfg.imagePalette),
      hasLinkedIframeSite: Boolean(entry.linkedSiteId || entry.kind === 'principal'),
      error,
    });
  };

  const handleGenerateFromPhotos = async () => {
    if (entryPhotos.length === 0) {
      setUploadError('Sube al menos 1 imagen para generar la escena 3D.');
      return;
    }
    setUploadError(null);
    setSceneNotice(null);
    setIsGenerating(true);
    try {
      const nextCfg = await generateScene3DConfigFromImages(entry, entryPhotos, config);
      setConfig(nextCfg);
      const result = saveAndVerifyAtlasScene3D(nextCfg);
      onSaved(result.savedConfig);
      if (result.ok) {
        setSceneNotice(
          `Escena 3D generada, guardada e integrada en «${entry.name}» (${SCENE_3D_BIOME_LABELS[nextCfg.biome]} · ${SCENE_3D_LIGHTING_LABELS[nextCfg.lighting]}).`
        );
        window.setTimeout(() => setSceneNotice(null), 4200);
      } else {
        setUploadError(result.error ?? 'No se pudo confirmar el guardado de la escena 3D.');
      }
      buildAndShowSaveReport(result.savedConfig, 'generate', result.ok, result.error);
    } catch {
      setUploadError('No se pudo analizar la imagen para actualizar la escena 3D.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleResetPalette = () => {
    setConfig((prev) => ({
      ...prev,
      imagePalette: undefined,
      generatedFromImages: false,
      useImageBackdrop: false,
    }));
    setSceneNotice('Se restauró la paleta base del bioma.');
    window.setTimeout(() => setSceneNotice(null), 2600);
  };

  const handleSave = () => {
    const configToSave: SavedAtlasScene3D = {
      ...config,
      renderMode: effectiveRenderMode,
      archetype: activeArchetype,
    };
    const result = saveAndVerifyAtlasScene3D(configToSave);
    setConfig(result.savedConfig);
    onSaved(result.savedConfig);
    if (result.ok) {
      setJustSaved(true);
      setUploadError(null);
      window.setTimeout(() => setJustSaved(false), 2400);
    } else {
      setUploadError(result.error ?? 'No se pudo confirmar el guardado.');
    }
    buildAndShowSaveReport(result.savedConfig, 'save', result.ok, result.error);
  };

  const handleScreenshot = () => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.renderer.render(engine.scene, engine.camera);
    const dataUrl = engine.renderer.domElement.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `escena-3d-${entry.id}.png`;
    a.click();
  };

  const handleUploadPhoto = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    event.target.value = '';
    if (!files || files.length === 0) return;
    setUploadError(null);
    setIsUploading(true);
    try {
      const { items, truncated } = await prepareCustomImagesFromFiles(
        entry,
        files,
        MAX_BATCH_UPLOAD_IMAGES
      );
      setStagedUpload({
        items,
        warning: truncated
          ? `El máximo es ${MAX_BATCH_UPLOAD_IMAGES} imágenes por vez; se cargaron las primeras ${items.length}.`
          : null,
      });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'No se pudo cargar la imagen.');
    } finally {
      setIsUploading(false);
    }
  };

  const kc = BASE_ATLAS_KIND_COLORS[entry.kind];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Escena 3D de ${entry.name}`}
      className="fixed inset-0 z-[75] bg-stone-950/90 flex flex-col"
    >
      {/* Isolated WebGL Viewport */}
      <div className="relative flex-1 min-h-0 w-full">
        <div ref={mountRef} className="w-full h-full" />

        {/* Minimal Top-Left Title Badge */}
        <div className="pointer-events-none fixed top-4 left-4 max-w-[min(420px,62vw)] bg-stone-950/88 text-white border border-stone-700/80 rounded-2xl px-4 py-2.5 shadow-xl">
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-amber-300">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: kc.hex }} />
            <span>{BASE_ATLAS_KIND_LABELS[entry.kind]} · {entry.unitId.toUpperCase()}</span>
          </div>
          <div className="text-sm sm:text-base font-bold leading-snug truncate mt-0.5">
            {entry.name}
          </div>
          <div className="text-[11px] text-stone-300 truncate">
            {entry.geo.regionLabel} · {entry.period}
          </div>
        </div>

        {/* Minimal Top-Right Actions */}
        <div className="fixed top-4 right-4 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFichaOpen((v) => !v)}
            title="Ver ficha y elementos reconstruidos"
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border cursor-pointer ${
              fichaOpen
                ? 'bg-emerald-700 text-white border-emerald-500'
                : 'bg-stone-900/92 text-stone-100 border-stone-700 hover:bg-stone-800'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Ficha</span>
          </button>
          <button
            type="button"
            onClick={handleScreenshot}
            title="Descargar captura PNG"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl bg-stone-900/92 text-stone-100 border border-stone-700 hover:bg-stone-800 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Captura</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl bg-amber-600 text-white border border-amber-500 hover:bg-amber-700 cursor-pointer"
          >
            {justSaved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
            <span>{justSaved ? 'Guardada' : 'Guardar escena'}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar escena 3D"
            className="p-2 rounded-xl bg-stone-900/92 text-stone-100 border border-stone-700 hover:bg-red-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Collapsible Ficha & Reconstructed 3D Elements Card */}
        {fichaOpen && (
          <div className="fixed top-16 right-4 w-[min(360px,90vw)] max-h-[58vh] overflow-y-auto bg-stone-950/95 text-stone-100 border border-stone-700 rounded-2xl p-4 shadow-2xl space-y-2.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                Elementos recreados en 3D
              </div>
              <button
                type="button"
                onClick={() => setFichaOpen(false)}
                aria-label="Cerrar ficha"
                className="p-1 rounded-lg hover:bg-stone-800 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {blueprint.reconstructedTags.map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-0.5 rounded-md bg-stone-800 border border-stone-600 text-[10.5px] font-semibold text-amber-200"
                >
                  {tag}
                </span>
              ))}
            </div>
            <p className="text-[11px] text-stone-300 leading-relaxed">{entry.summary}</p>
            {blueprint.viewDescriptions.some(Boolean) && (
              <div className="space-y-1.5 pt-2 border-t border-stone-800 text-[11px] text-stone-200 leading-snug">
                {(['Mapa superior', 'Vista isométrica', 'Nivel del suelo'] as const).map(
                  (label, idx) =>
                    blueprint.viewDescriptions[idx] ? (
                      <div key={label}>
                        <span className="font-bold text-amber-300">{label}: </span>
                        <span>{blueprint.viewDescriptions[idx]}</span>
                      </div>
                    ) : null
                )}
              </div>
            )}
          </div>
        )}

        {/* Unified Collapsible Bottom Control Dock */}
        <div
          className="fixed left-1/2 -translate-x-1/2 flex flex-col items-center max-w-[min(1040px,96vw)] w-full transition-transform duration-300"
          style={{ bottom: dockOpen ? 16 : -232 }}
        >
          <button
            type="button"
            onClick={() => setDockOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-semibold rounded-t-xl bg-stone-900/95 text-stone-200 border border-b-0 border-stone-700 hover:text-white cursor-pointer"
          >
            {dockOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            <span>{dockOpen ? 'Ocultar controles (H)' : 'Mostrar controles (H)'}</span>
          </button>

          <div className="w-full bg-stone-900/95 border border-stone-700 rounded-2xl px-4 py-3 text-stone-100 shadow-2xl space-y-2.5">
            {uploadError && (
              <div className="text-[11px] text-red-200 bg-red-950/90 border border-red-800 rounded-lg px-2.5 py-1">
                {uploadError}
              </div>
            )}

            {sceneNotice && (
              <div className="text-[11px] text-emerald-200 bg-emerald-950/90 border border-emerald-800 rounded-lg px-2.5 py-1">
                {sceneNotice}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2.5">
              {/* Render mode switch: Sculpted 3D diorama vs projected top-down map */}
              <div className="flex flex-wrap items-center gap-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 mr-1">
                  Modo
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setConfig((prev) => ({
                      ...prev,
                      renderMode: 'escultorico',
                      archetype: prev.archetype && prev.archetype !== 'auto' ? prev.archetype : inferredArchetype,
                    }))
                  }
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg cursor-pointer transition-colors ${
                    effectiveRenderMode === 'escultorico'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-stone-800 text-stone-300 hover:text-white'
                  }`}
                >
                  {activeArchetype !== 'auto'
                    ? ARCHETYPE_BADGE_LABELS[activeArchetype]
                    : 'Escultórico'}
                </button>
                {superiorImg && (
                  <button
                    type="button"
                    onClick={() => setConfig((prev) => ({ ...prev, renderMode: 'reconstruido' }))}
                    className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg cursor-pointer transition-colors ${
                      effectiveRenderMode === 'reconstruido'
                        ? 'bg-sky-600 text-white'
                        : 'bg-stone-800 text-stone-300 hover:text-white'
                    }`}
                  >
                    Mapa 3D real
                  </button>
                )}
              </div>

              {/* Biome selector */}
              <div className="flex flex-wrap items-center gap-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 mr-1">
                  Bioma
                </span>
                {BIOME_ORDER.map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() =>
                      setConfig((prev) => ({
                        ...prev,
                        biome: b,
                        archetype: effectiveRenderMode === 'escultorico' ? 'auto' : prev.archetype,
                      }))
                    }
                    className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg cursor-pointer transition-colors ${
                      config.biome === b
                        ? 'bg-amber-600 text-white'
                        : 'bg-stone-800 text-stone-300 hover:text-white'
                    }`}
                  >
                    {SCENE_3D_BIOME_LABELS[b]}
                  </button>
                ))}
              </div>

              {/* Lighting selector */}
              <div className="flex items-center gap-1">
                <Sun className="w-3.5 h-3.5 text-amber-400 mr-0.5" />
                {LIGHTING_ORDER.map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setConfig((prev) => ({ ...prev, lighting: l }))}
                    className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg cursor-pointer transition-colors ${
                      config.lighting === l
                        ? 'bg-sky-600 text-white'
                        : 'bg-stone-800 text-stone-300 hover:text-white'
                    }`}
                  >
                    {SCENE_3D_LIGHTING_LABELS[l]}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1.5 border-t border-stone-800">
              {/* Camera presets */}
              <div className="flex items-center gap-1">
                <Camera className="w-3.5 h-3.5 text-stone-400 mr-0.5" />
                {(Object.keys(cameraPresets) as CameraPresetKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => engineRef.current?.flyToPreset(key)}
                    className="px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-stone-800 text-stone-200 hover:bg-stone-700 cursor-pointer"
                  >
                    {cameraPresets[key].label}
                  </button>
                ))}
              </div>

              {/* Relief height slider */}
              <label className="inline-flex items-center gap-2 text-[11px] text-stone-300">
                <span className="font-semibold">Relieve</span>
                <input
                  type="range"
                  min={0.5}
                  max={1.8}
                  step={0.1}
                  value={config.elevationScale}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, elevationScale: Number(e.target.value) }))
                  }
                  className="w-20 accent-amber-500"
                />
                <span className="font-mono text-[10px] w-7">{config.elevationScale.toFixed(1)}×</span>
              </label>

              {/* Photos in 3D, backdrop toggle, generate from photos, and upload */}
              <div className="flex flex-wrap items-center gap-1.5">
                <input
                  id={uploadInputId}
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={isUploading}
                  onChange={handleUploadPhoto}
                  className="sr-only"
                />
                <button
                  type="button"
                  onClick={() =>
                    setConfig((prev) => ({ ...prev, showPhotosIn3D: !prev.showPhotosIn3D }))
                  }
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg cursor-pointer ${
                    config.showPhotosIn3D
                      ? 'bg-emerald-700 text-white'
                      : 'bg-stone-800 text-stone-300 hover:text-white'
                  }`}
                >
                  Fotos ({entryPhotos.length})
                </button>
                {entryPhotos.length > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setConfig((prev) => ({
                          ...prev,
                          showPhotosIn3D: true,
                          useImageBackdrop: !prev.useImageBackdrop,
                          backdropImageId: prev.backdropImageId ?? entryPhotos[0]?.id,
                        }))
                      }
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg cursor-pointer ${
                        config.useImageBackdrop
                          ? 'bg-indigo-600 text-white'
                          : 'bg-stone-800 text-stone-300 hover:text-white'
                      }`}
                    >
                      Fondo foto
                    </button>
                    <button
                      type="button"
                      disabled={isGenerating}
                      onClick={handleGenerateFromPhotos}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 disabled:opacity-60 cursor-pointer"
                    >
                      {isGenerating ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5" />
                      )}
                      <span>Generar desde fotos</span>
                    </button>
                  </>
                )}
                {config.imagePalette && (
                  <button
                    type="button"
                    onClick={handleResetPalette}
                    title="Restaurar colores base del bioma"
                    className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-lg bg-stone-800 text-stone-300 hover:text-white cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span className="hidden sm:inline">Base</span>
                  </button>
                )}
                <label
                  htmlFor={uploadInputId}
                  aria-disabled={isUploading}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-amber-600 text-white select-none ${
                    isUploading ? 'opacity-60 pointer-events-none' : 'hover:bg-amber-700 cursor-pointer'
                  }`}
                >
                  {isUploading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <ImagePlus className="w-3.5 h-3.5" />
                  )}
                  <span>Subir 1–3 fotos</span>
                </label>
              </div>
            </div>

            {resolvedPhotos.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-1.5 border-t border-stone-800 text-[10.5px] text-stone-300 max-h-[84px] overflow-y-auto">
                <span className="font-semibold text-stone-400 shrink-0">
                  Fotos ({resolvedPhotos.length}):
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {resolvedPhotos.map((p, idx) => {
                    const active =
                      config.useImageBackdrop &&
                      (config.backdropImageId ?? resolvedPhotos[0]?.id) === p.id;
                    return (
                      <div
                        key={`${p.storageKey}-${p.id}`}
                        className={`inline-flex items-center gap-1 pr-1 pl-1 py-0.5 rounded-lg border ${
                          active
                            ? 'border-sky-400 bg-sky-900/60 text-white'
                            : 'border-stone-700 bg-stone-800 text-stone-300'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setConfig((prev) => ({
                              ...prev,
                              showPhotosIn3D: true,
                              useImageBackdrop: true,
                              backdropImageId: p.id,
                            }))
                          }
                          title="Usar esta foto como fondo 3D"
                          className="inline-flex items-center gap-1 cursor-pointer"
                        >
                          <img
                            src={p.src}
                            alt={p.caption || `Foto ${idx + 1}`}
                            className="w-6 h-6 rounded object-cover"
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCyclePhotoRole(p.id, p.effectiveRole)}
                          title="Cambiar rol para la escena 3D (Mapa / Iso / Suelo)"
                          className={`px-1.5 py-0.5 rounded text-[9.5px] font-bold uppercase cursor-pointer ${
                            p.effectiveRole === 'superior'
                              ? 'bg-sky-700 text-white'
                              : p.effectiveRole === 'isometrica'
                              ? 'bg-amber-700 text-white'
                              : 'bg-emerald-700 text-white'
                          }`}
                        >
                          {ROLE_LABELS[p.effectiveRole]}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveScenePhoto(p)}
                          title="Eliminar foto"
                          aria-label={`Eliminar foto ${idx + 1}`}
                          className="p-1 rounded text-stone-400 hover:bg-red-800 hover:text-white cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {stagedUpload && (
        <StagedImagesUploadModal
          entry={entry}
          initialItems={stagedUpload.items}
          initialWarning={stagedUpload.warning}
          onSaved={(nextStore) => {
            onImagesChange(nextStore);
            setConfig((prev) => ({ ...prev, showPhotosIn3D: true }));
          }}
          onClose={() => setStagedUpload(null)}
        />
      )}

      {saveReport && (
        <div
          role={saveReport.ok ? 'status' : 'alert'}
          aria-live="polite"
          className="fixed inset-0 z-[85] bg-stone-950/75 flex items-center justify-center p-4"
          onClick={() => setSaveReport(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-stone-950 text-stone-100 border border-stone-700 rounded-2xl p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-start gap-3">
              {saveReport.ok ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
              )}
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-white leading-snug">
                  {saveReport.ok
                    ? saveReport.source === 'generate'
                      ? 'Escena generada e integrada con el tema del mapa'
                      : 'Escena guardada e integrada con el tema del mapa'
                    : 'No se pudo confirmar el guardado de la escena'}
                </h3>
                <p className="text-xs text-stone-300 mt-0.5">
                  {entry.name} · {entry.unitId.toUpperCase()} · {entry.geo.regionLabel}
                </p>
              </div>
            </div>

            {saveReport.ok ? (
              <div className="space-y-2 text-xs bg-stone-900 border border-stone-800 rounded-xl p-3">
                <div className="flex items-start gap-2 text-emerald-300">
                  <Check className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>
                    <strong>Guardado verificado:</strong> la escena quedó almacenada en este navegador para este tema.
                  </span>
                </div>
                <div className="flex items-start gap-2 text-emerald-300">
                  <Check className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>
                    <strong>Integrada en «Ver lugar en 3D»:</strong> modo {saveReport.modeLabel}, bioma {saveReport.biomeLabel} y luz {saveReport.lightingLabel}.
                  </span>
                </div>
                <div
                  className={`flex items-start gap-2 ${
                    saveReport.photosCount > 0 ? 'text-emerald-300' : 'text-amber-300'
                  }`}
                >
                  {saveReport.photosCount > 0 ? (
                    <Check className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  )}
                  <span>
                    {saveReport.photosCount > 0 ? (
                      <>
                        <strong>Imágenes vinculadas ({saveReport.photosCount}):</strong>{' '}
                        {saveReport.hasSuperiorMap
                          ? 'vista Mapa superior activa para el relieve 3D'
                          : saveReport.usedImagePalette
                          ? 'paleta extraída de tus fotos aplicada'
                          : 'fotos disponibles en la galería del lugar'}
                        .
                      </>
                    ) : (
                      <>
                        <strong>Sin imágenes subidas:</strong> la escena usa la recreación generada desde la ficha del lugar.
                      </>
                    )}
                  </span>
                </div>
                <div className="flex items-start gap-2 text-stone-300 pt-1 border-t border-stone-800">
                  <span className="text-[11px] leading-snug">
                    {saveReport.hasLinkedIframeSite
                      ? 'Las fotos subidas también se sincronizan con el sitio correspondiente del Mapa 3D; esta configuración 3D personalizada se abre desde «Ver lugar en 3D» en la ficha y el catálogo.'
                      : 'Este registro no tiene un sitio independiente dentro del iframe del Mapa 3D, por lo que su escena 3D personalizada queda integrada directamente en «Ver lugar en 3D» desde la ficha y el catálogo.'}
                  </span>
                </div>
              </div>
            ) : (
              <div className="text-xs text-amber-200 bg-amber-950/70 border border-amber-800 rounded-xl p-3 leading-relaxed">
                {saveReport.error ??
                  'No se pudo confirmar que los cambios quedaran guardados en el navegador.'}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setSaveReport(null)}
                className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-stone-800 text-stone-100 hover:bg-stone-700 cursor-pointer"
              >
                Seguir editando
              </button>
              <button
                type="button"
                onClick={() => {
                  setSaveReport(null);
                  onClose();
                }}
                className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-amber-600 text-white hover:bg-amber-700 cursor-pointer"
              >
                Volver al mapa
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
