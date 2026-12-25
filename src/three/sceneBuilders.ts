import * as THREE from 'three';
import type { CharacterId } from '../data/fishingData';

export const FISH_PALETTE = [
  { body: 0xff8fab, fin: 0xffc2d1 }, // Pastel pink
  { body: 0xffb74d, fin: 0xffe082 }, // Sunny orange
  { body: 0x64b5f6, fin: 0xb3e5fc }, // Sky blue
  { body: 0x81c784, fin: 0xc8e6c9 }, // Mint green
  { body: 0xba68c8, fin: 0xe1bee7 }, // Soft lavender
  { body: 0x4dd0e1, fin: 0xb2ebf2 }, // Aqua teal
  { body: 0xffd54f, fin: 0xfff59d }, // Butter yellow
];

export interface LetterFishActor {
  id: string;
  letter: string;
  group: THREE.Group;
  bodyGroup: THREE.Group;
  tailMesh: THREE.Mesh;
  letterSprite: THREE.Sprite;
  hintRing: THREE.Mesh;
  hitProxy: THREE.Mesh;
  homeX: number;
  homeZ: number;
  radiusX: number;
  radiusZ: number;
  speed: number;
  phase: number;
  bobPhase: number;
  baseY: number;
  caught: boolean;
  returningWrong: boolean;
  returnTimer: number;
}

export interface AnglerRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  tailPivot: THREE.Object3D | null;
  rodPivot: THREE.Group;
  rodTipAnchor: THREE.Object3D;
}

export function createSkyGradientTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, '#6BC5F8');
  grad.addColorStop(0.45, '#A9E2FC');
  grad.addColorStop(0.75, '#DFF6FF');
  grad.addColorStop(1.0, '#FFF1DA');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 32, 512);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createLetterBadgeTexture(
  letter: string,
  accentHex: number,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const hex = `#${accentHex.toString(16).padStart(6, '0')}`;

  // Soft outer drop glow
  ctx.clearRect(0, 0, size, size);
  ctx.beginPath();
  ctx.arc(size / 2, size / 2 + 6, 104, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(42, 49, 66, 0.22)';
  ctx.fill();

  // Outer pastel border ring
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, 104, 0, Math.PI * 2);
  ctx.fillStyle = hex;
  ctx.fill();

  // Crisp glossy cream inner medallion
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, 88, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();

  // Cute top shine arc
  ctx.beginPath();
  ctx.ellipse(size / 2, 66, 48, 18, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.fill();

  // Bold, super legible English letter
  ctx.font = '800 132px "Fredoka", "Nunito", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#2A3142';
  ctx.fillText(letter.toUpperCase(), size / 2, size / 2 + 8);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

export function createWaterFloorTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#53B7D9';
  ctx.fillRect(0, 0, size, size);

  // Soft underwater pastel caustic blobs
  ctx.fillStyle = 'rgba(190, 244, 255, 0.25)';
  for (let i = 0; i < 24; i++) {
    const x = (i * 73) % size;
    const y = (i * 47 + 19) % size;
    const r = 18 + (i % 5) * 7;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Composite 3D pastel cartoon angler character (Cat, Dog, or Goldfish).
 */
export function createAnglerCharacter(id: CharacterId): AnglerRig {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const eyeBlackMat = new THREE.MeshStandardMaterial({ color: 0x22283a, roughness: 0.12, metalness: 0.1 });
  const eyeShineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const blushMat = new THREE.MeshStandardMaterial({ color: 0xff9eb5, roughness: 0.8 });

  let tailPivot: THREE.Object3D | null = null;

  if (id === 'cat') {
    const furMat = new THREE.MeshStandardMaterial({ color: 0xfde0a6, roughness: 0.72 });
    const furAccentMat = new THREE.MeshStandardMaterial({ color: 0xf4b668, roughness: 0.75 });
    const bellyMat = new THREE.MeshStandardMaterial({ color: 0xfff8ea, roughness: 0.85 });
    const pinkMat = new THREE.MeshStandardMaterial({ color: 0xff8fab, roughness: 0.55 });
    const hatMat = new THREE.MeshStandardMaterial({ color: 0x67cca8, roughness: 0.65 });
    const ribbonMat = new THREE.MeshStandardMaterial({ color: 0xff758f, roughness: 0.5 });

    // Body
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.62, 20, 16), furMat);
    torso.scale.set(1, 1.05, 0.9);
    torso.position.y = 0.62;
    torso.castShadow = true;
    bodyPivot.add(torso);

    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), bellyMat);
    belly.scale.set(0.9, 1.0, 0.45);
    belly.position.set(0, 0.56, 0.42);
    bodyPivot.add(belly);

    // Paws
    const pawGeo = new THREE.SphereGeometry(0.2, 14, 12);
    const leftPaw = new THREE.Mesh(pawGeo, bellyMat);
    leftPaw.position.set(-0.34, 0.14, 0.25);
    const rightPaw = new THREE.Mesh(pawGeo, bellyMat);
    rightPaw.position.set(0.34, 0.14, 0.25);
    bodyPivot.add(leftPaw, rightPaw);

    // Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.56, 22, 18), furMat);
    head.scale.set(1.08, 0.96, 0.96);
    head.position.y = 1.48;
    head.castShadow = true;
    bodyPivot.add(head);

    // Ears
    const earGeo = new THREE.ConeGeometry(0.22, 0.46, 4);
    const innerEarGeo = new THREE.ConeGeometry(0.11, 0.28, 4);
    [-1, 1].forEach((side) => {
      const ear = new THREE.Mesh(earGeo, furAccentMat);
      ear.position.set(side * 0.36, 1.94, 0.02);
      ear.rotation.z = side * -0.32;
      ear.rotation.y = side * 0.25;
      bodyPivot.add(ear);

      const inner = new THREE.Mesh(innerEarGeo, pinkMat);
      inner.position.set(side * 0.35, 1.92, 0.09);
      inner.rotation.z = side * -0.32;
      inner.rotation.y = side * 0.25;
      bodyPivot.add(inner);
    });

    // Cute sun hat
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.68, 0.08, 22), hatMat);
    brim.position.set(0, 1.95, 0);
    brim.rotation.x = -0.08;
    bodyPivot.add(brim);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, 0.28, 20), hatMat);
    crown.position.set(0, 2.1, -0.02);
    crown.rotation.x = -0.08;
    bodyPivot.add(crown);
    const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.42, 0.07, 20), ribbonMat);
    ribbon.position.set(0, 2.02, -0.01);
    ribbon.rotation.x = -0.08;
    bodyPivot.add(ribbon);

    // Eyes, cheeks, nose
    [-1, 1].forEach((side) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), eyeBlackMat);
      eye.position.set(side * 0.22, 1.52, 0.48);
      bodyPivot.add(eye);
      const shine = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), eyeShineMat);
      shine.position.set(side * 0.22 - 0.025, 1.55, 0.55);
      bodyPivot.add(shine);
      const blush = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), blushMat);
      blush.scale.set(1.25, 0.65, 0.4);
      blush.position.set(side * 0.36, 1.38, 0.44);
      bodyPivot.add(blush);
    });
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), pinkMat);
    nose.scale.set(1.2, 0.85, 0.8);
    nose.position.set(0, 1.4, 0.54);
    bodyPivot.add(nose);

    // Tail
    const tPivot = new THREE.Group();
    tPivot.position.set(0, 0.42, -0.52);
    const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.6, 8, 12), furAccentMat);
    tail.rotation.x = -0.9;
    tail.position.set(0, 0.25, -0.25);
    tPivot.add(tail);
    bodyPivot.add(tPivot);
    tailPivot = tPivot;
  } else if (id === 'dog') {
    const tanMat = new THREE.MeshStandardMaterial({ color: 0xf1cfa8, roughness: 0.78 });
    const brownMat = new THREE.MeshStandardMaterial({ color: 0xa46f47, roughness: 0.82 });
    const creamMat = new THREE.MeshStandardMaterial({ color: 0xfff7ec, roughness: 0.85 });
    const blueMat = new THREE.MeshStandardMaterial({ color: 0x3b9fe6, roughness: 0.48 });
    const yellowMat = new THREE.MeshStandardMaterial({ color: 0xffe07d, roughness: 0.5 });

    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.64, 20, 16), tanMat);
    torso.scale.set(1, 1.04, 0.92);
    torso.position.y = 0.62;
    torso.castShadow = true;
    bodyPivot.add(torso);

    // Bandana
    const bandana = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.5, 4), blueMat);
    bandana.rotation.x = Math.PI;
    bandana.rotation.y = Math.PI / 4;
    bandana.scale.set(1.15, 0.85, 0.45);
    bandana.position.set(0, 0.94, 0.42);
    bodyPivot.add(bandana);

    // Paws
    const pawGeo = new THREE.SphereGeometry(0.21, 14, 12);
    const leftPaw = new THREE.Mesh(pawGeo, creamMat);
    leftPaw.position.set(-0.35, 0.14, 0.24);
    const rightPaw = new THREE.Mesh(pawGeo, creamMat);
    rightPaw.position.set(0.35, 0.14, 0.24);
    bodyPivot.add(leftPaw, rightPaw);

    // Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.57, 22, 18), tanMat);
    head.position.y = 1.48;
    head.castShadow = true;
    bodyPivot.add(head);

    // Floppy ears
    const earGeo = new THREE.CapsuleGeometry(0.16, 0.42, 8, 12);
    [-1, 1].forEach((side) => {
      const ear = new THREE.Mesh(earGeo, brownMat);
      ear.position.set(side * 0.55, 1.46, 0);
      ear.rotation.z = side * 0.26;
      bodyPivot.add(ear);
    });

    // Snout & nose
    const snout = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), creamMat);
    snout.scale.set(1.2, 0.82, 0.9);
    snout.position.set(0, 1.32, 0.44);
    bodyPivot.add(snout);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), eyeBlackMat);
    nose.scale.set(1.2, 0.85, 0.9);
    nose.position.set(0, 1.4, 0.62);
    bodyPivot.add(nose);

    // Sporty Cap
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.54, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      blueMat
    );
    cap.position.set(0, 1.62, 0);
    bodyPivot.add(cap);
    const visor = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.48, 0.07, 16, 1, false, -0.8, 1.6), yellowMat);
    visor.position.set(0, 1.65, 0.34);
    bodyPivot.add(visor);

    [-1, 1].forEach((side) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 10), eyeBlackMat);
      eye.position.set(side * 0.22, 1.56, 0.48);
      bodyPivot.add(eye);
      const shine = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), eyeShineMat);
      shine.position.set(side * 0.22 - 0.02, 1.59, 0.55);
      bodyPivot.add(shine);
      const blush = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), blushMat);
      blush.scale.set(1.2, 0.6, 0.4);
      blush.position.set(side * 0.36, 1.42, 0.44);
      bodyPivot.add(blush);
    });

    const tPivot = new THREE.Group();
    tPivot.position.set(0, 0.45, -0.56);
    const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.48, 8, 12), brownMat);
    tail.rotation.x = -0.85;
    tail.position.set(0, 0.22, -0.2);
    tPivot.add(tail);
    bodyPivot.add(tPivot);
    tailPivot = tPivot;
  } else {
    // Cute floating Goldfish captain!
    const orangeMat = new THREE.MeshStandardMaterial({ color: 0xffb347, roughness: 0.38, metalness: 0.08 });
    const bellyMat = new THREE.MeshStandardMaterial({ color: 0xffe9ba, roughness: 0.5 });
    const finMat = new THREE.MeshStandardMaterial({ color: 0xff8fab, roughness: 0.45 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 });
    const blueMat = new THREE.MeshStandardMaterial({ color: 0x3b9fe6, roughness: 0.4 });
    const ringMat = new THREE.MeshStandardMaterial({ color: 0x8be9fd, roughness: 0.2, metalness: 0.15, transparent: true, opacity: 0.72 });

    // Bubble halo stand ring
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.09, 12, 28), ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.78;
    bodyPivot.add(ring);

    // Round body
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.68, 22, 18), orangeMat);
    body.scale.set(0.95, 0.92, 1.08);
    body.position.y = 1.05;
    body.castShadow = true;
    bodyPivot.add(body);

    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.48, 16, 12), bellyMat);
    belly.position.set(0, 0.85, 0.22);
    bodyPivot.add(belly);

    // Side fins
    [-1, 1].forEach((side) => {
      const fin = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), finMat);
      fin.scale.set(0.45, 0.75, 1.15);
      fin.position.set(side * 0.68, 0.95, 0.05);
      fin.rotation.z = side * 0.4;
      bodyPivot.add(fin);

      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), eyeBlackMat);
      eye.position.set(side * 0.28, 1.16, 0.56);
      bodyPivot.add(eye);
      const shine = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), eyeShineMat);
      shine.position.set(side * 0.28 - 0.025, 1.2, 0.64);
      bodyPivot.add(shine);
      const blush = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), blushMat);
      blush.scale.set(1.25, 0.6, 0.4);
      blush.position.set(side * 0.42, 0.98, 0.5);
      bodyPivot.add(blush);
    });

    // Kissy lips
    const lips = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.035, 10, 16), finMat);
    lips.position.set(0, 0.96, 0.71);
    bodyPivot.add(lips);

    // Captain hat
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 0.08, 20), blueMat);
    brim.position.set(0, 1.66, 0.05);
    bodyPivot.add(brim);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.22, 20), whiteMat);
    crown.position.set(0, 1.78, 0.03);
    bodyPivot.add(crown);

    // Tail fan
    const tPivot = new THREE.Group();
    tPivot.position.set(0, 1.05, -0.68);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.7, 5), finMat);
    tail.rotation.x = Math.PI / 2;
    tail.scale.set(0.35, 1, 1);
    tail.position.set(0, 0, -0.25);
    tPivot.add(tail);
    bodyPivot.add(tPivot);
    tailPivot = tPivot;
  }

  // Fishing rod mounted in character's right side reaching forward over pond (+Z)
  const rodPivot = new THREE.Group();
  rodPivot.position.set(0.55, 0.85, 0.38);
  bodyPivot.add(rodPivot);

  const gripMat = new THREE.MeshStandardMaterial({ color: 0x8d5b3c, roughness: 0.7 });
  const rodMat = new THREE.MeshStandardMaterial({ color: 0xf4a261, roughness: 0.42, metalness: 0.12 });
  const reelMat = new THREE.MeshStandardMaterial({ color: 0xffd166, roughness: 0.25, metalness: 0.65 });

  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.068, 0.55, 10), gripMat);
  grip.rotation.x = Math.PI * 0.33;
  grip.position.set(0, 0.1, 0.18);
  rodPivot.add(grip);

  const reel = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 14), reelMat);
  reel.rotation.z = Math.PI / 2;
  reel.position.set(0.07, 0.17, 0.3);
  rodPivot.add(reel);

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.22, 0.34),
    new THREE.Vector3(0, 1.05, 1.15),
    new THREE.Vector3(0, 1.55, 2.05),
    new THREE.Vector3(0, 1.72, 2.95),
  ]);
  const rodShaft = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.035, 8, false), rodMat);
  rodShaft.castShadow = true;
  rodPivot.add(rodShaft);

  const rodTipAnchor = new THREE.Object3D();
  rodTipAnchor.position.set(0, 1.72, 2.95);
  rodPivot.add(rodTipAnchor);

  return { root, bodyPivot, tailPivot, rodPivot, rodTipAnchor };
}

export function createLetterFishActor(
  id: string,
  letter: string,
  paletteIdx: number,
  maxAnisotropy: number,
  homeX: number,
  homeZ: number
): LetterFishActor {
  const palette = FISH_PALETTE[paletteIdx % FISH_PALETTE.length];
  const group = new THREE.Group();
  const bodyGroup = new THREE.Group();
  group.add(bodyGroup);

  const bodyMat = new THREE.MeshStandardMaterial({
    color: palette.body,
    roughness: 0.32,
    metalness: 0.06,
  });
  const finMat = new THREE.MeshStandardMaterial({
    color: palette.fin,
    roughness: 0.48,
    metalness: 0.04,
  });
  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: 0x1e2433, roughness: 0.1 });

  // Plump stylized fish body facing +X in local space
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.56, 18, 14), bodyMat);
  body.scale.set(1.25, 0.85, 0.72);
  body.castShadow = true;
  bodyGroup.add(body);

  // Dorsal fin
  const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.44, 5), finMat);
  dorsal.position.set(-0.08, 0.48, 0);
  dorsal.rotation.z = 0.45;
  dorsal.scale.set(1.1, 1, 0.35);
  bodyGroup.add(dorsal);

  // Tail fin (animated wag)
  const tailMesh = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.65, 5), finMat);
  tailMesh.rotation.z = -Math.PI / 2;
  tailMesh.scale.set(1, 1, 0.28);
  tailMesh.position.set(-0.84, 0, 0);
  bodyGroup.add(tailMesh);

  // Side fins
  [-1, 1].forEach((side) => {
    const fin = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), finMat);
    fin.scale.set(1.0, 0.35, 1.3);
    fin.position.set(0.14, -0.1, side * 0.42);
    fin.rotation.y = side * -0.4;
    bodyGroup.add(fin);

    // Eyes
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), eyeWhiteMat);
    sclera.position.set(0.44, 0.14, side * 0.26);
    bodyGroup.add(sclera);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), pupilMat);
    pupil.position.set(0.49, 0.14, side * 0.31);
    bodyGroup.add(pupil);
  });

  // Glowing golden hint ring underneath fish (visible only when Hint is triggered)
  const hintRing = new THREE.Mesh(
    new THREE.RingGeometry(0.75, 1.05, 28),
    new THREE.MeshBasicMaterial({
      color: 0xffd166,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    })
  );
  hintRing.rotation.x = -Math.PI / 2;
  hintRing.position.y = 0.08;
  hintRing.visible = false;
  group.add(hintRing);

  // Floating crisp English letter medallion sprite right above fish
  const badgeTex = createLetterBadgeTexture(letter, palette.body, maxAnisotropy);
  const spriteMat = new THREE.SpriteMaterial({ map: badgeTex, transparent: true, depthWrite: false });
  const letterSprite = new THREE.Sprite(spriteMat);
  letterSprite.scale.set(1.42, 1.42, 1);
  letterSprite.position.set(0, 1.15, 0);
  group.add(letterSprite);

  // Generous invisible hitbox proxy for easy kid-friendly tapping/clicking
  const hitProxy = new THREE.Mesh(
    new THREE.SphereGeometry(1.18, 10, 8),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitProxy.position.set(0, 0.58, 0);
  hitProxy.userData.fishId = id;
  hitProxy.layers.set(1);
  group.add(hitProxy);

  const baseY = -0.18;
  group.position.set(homeX, baseY, homeZ);

  return {
    id,
    letter,
    group,
    bodyGroup,
    tailMesh,
    letterSprite,
    hintRing,
    hitProxy,
    homeX,
    homeZ,
    radiusX: 0.8 + Math.random() * 0.75,
    radiusZ: 0.5 + Math.random() * 0.45,
    speed: 0.5 + Math.random() * 0.35,
    phase: Math.random() * Math.PI * 2,
    bobPhase: Math.random() * Math.PI * 2,
    baseY,
    caught: false,
    returningWrong: false,
    returnTimer: 0,
  };
}

export interface PondEnvironment {
  waterMesh: THREE.Mesh;
  waterBasePositions: Float32Array;
  clouds: THREE.Group[];
  lotusPads: THREE.Group[];
  pierDeckY: number;
}

function createCuteTree(x: number, z: number, scale: number, leafColor: number): THREE.Group {
  const g = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x9b6d4a, roughness: 0.85 });
  const leafMat = new THREE.MeshStandardMaterial({ color: leafColor, roughness: 0.72 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, 1.8, 10), trunkMat);
  trunk.position.y = 0.9;
  trunk.castShadow = true;
  g.add(trunk);

  const puffs: Array<[number, number, number, number]> = [
    [0, 2.25, 0, 1.05],
    [-0.65, 1.9, 0.3, 0.72],
    [0.65, 1.95, -0.25, 0.76],
    [0.1, 2.95, 0.1, 0.65],
  ];
  puffs.forEach(([px, py, pz, pr]) => {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(pr, 12, 10), leafMat);
    puff.position.set(px, py, pz);
    puff.castShadow = true;
    g.add(puff);
  });

  g.position.set(x, 0, z);
  g.scale.setScalar(scale);
  return g;
}

function createCloudCluster(x: number, y: number, z: number, scale: number): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, metalness: 0 });
  const specs: Array<[number, number, number, number]> = [
    [0, 0, 0, 1.2],
    [-1.1, -0.2, 0.1, 0.88],
    [1.15, -0.15, -0.1, 0.92],
    [0.4, 0.45, -0.15, 0.75],
  ];
  specs.forEach(([cx, cy, cz, r]) => {
    const s = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), mat);
    s.position.set(cx, cy, cz);
    g.add(s);
  });
  g.position.set(x, y, z);
  g.scale.setScalar(scale);
  return g;
}

export function buildFantasyPondWorld(scene: THREE.Scene, isSoftwareGl: boolean): PondEnvironment {
  // Ground meadow surrounding the pond
  const meadowMat = new THREE.MeshStandardMaterial({ color: 0x9de0a8, roughness: 0.92 });
  const meadow = new THREE.Mesh(new THREE.RingGeometry(7.2, 48, 48), meadowMat);
  meadow.rotation.x = -Math.PI / 2;
  meadow.position.y = 0.02;
  meadow.receiveShadow = true;
  scene.add(meadow);

  // Soft curved sandy bank collar around pond edge
  const sandMat = new THREE.MeshStandardMaterial({ color: 0xf7e3b7, roughness: 0.95 });
  const bank = new THREE.Mesh(new THREE.TorusGeometry(7.35, 0.65, 10, 48), sandMat);
  bank.rotation.x = Math.PI / 2;
  bank.scale.set(1.38, 1.0, 0.68);
  bank.position.set(0, -0.08, 1.4);
  bank.receiveShadow = true;
  scene.add(bank);

  // Pond floor basin
  const floorTex = createWaterFloorTexture();
  const floorMat = new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.85 });
  const pondFloor = new THREE.Mesh(new THREE.CircleGeometry(14, 36), floorMat);
  pondFloor.rotation.x = -Math.PI / 2;
  pondFloor.position.set(0, -1.25, 1.4);
  scene.add(pondFloor);

  // Animated water surface plane (low-poly stylized ripples, universal WebGL support!)
  const waterGeo = new THREE.PlaneGeometry(24, 15, 22, 16);
  waterGeo.rotateX(-Math.PI / 2);
  const posAttr = waterGeo.attributes.position;
  const waterBasePositions = new Float32Array(posAttr.array.length);
  waterBasePositions.set(posAttr.array as Float32Array);

  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x52c7f2,
    roughness: 0.14,
    metalness: 0.06,
    clearcoat: isSoftwareGl ? 0.4 : 0.9,
    clearcoatRoughness: 0.12,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.set(0, 0.0, 1.8);
  waterMesh.renderOrder = 2;
  scene.add(waterMesh);

  // Wooden fishing pier extending toward pond center from near camera/left-back
  const pierDeckY = 0.48;
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xc99363, roughness: 0.78 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x8f623d, roughness: 0.85 });

  const pierGroup = new THREE.Group();
  for (let i = 0; i < 9; i++) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.14, 0.46), woodMat);
    plank.position.set(0, pierDeckY - 0.07, -6.2 + i * 0.52);
    plank.castShadow = true;
    plank.receiveShadow = true;
    pierGroup.add(plank);
  }
  const postCoords: Array<[number, number]> = [
    [-1.25, -4.8],
    [1.25, -4.8],
    [-1.25, -2.0],
    [1.25, -2.0],
  ];
  postCoords.forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 1.9, 10), darkWoodMat);
    post.position.set(px, -0.1, pz);
    post.castShadow = true;
    pierGroup.add(post);
  });
  scene.add(pierGroup);

  // Layered pastel hills/mountains encircling horizon
  const hillSpecs: Array<[number, number, number, number, number]> = [
    [-15, -16, 8.5, 6.2, 0xa8e6cf],
    [-4, -20, 10.5, 7.6, 0x99d9f2],
    [11, -18, 9.2, 6.8, 0xd8c8ff],
    [22, -13, 7.5, 5.4, 0xffd6e0],
    [-24, -10, 7.2, 4.8, 0xbfeec2],
  ];
  hillSpecs.forEach(([hx, hz, r, h, c]) => {
    const hill = new THREE.Mesh(
      new THREE.SphereGeometry(r, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: c, roughness: 0.92 })
    );
    hill.scale.set(1.25, h / r, 0.85);
    hill.position.set(hx, -0.3, hz);
    scene.add(hill);
  });

  // Composite pastel trees along the far pond bank
  const trees: Array<[number, number, number, number]> = [
    [-9.5, -6.5, 1.15, 0x67cf8e],
    [-7.2, -8.5, 1.35, 0x82e0aa],
    [-4.2, -9.2, 1.0, 0xffb7c5], // Sakura pink accent
    [4.4, -9.0, 1.25, 0x67cf8e],
    [7.8, -7.8, 1.1, 0xffe082], // Sunny yellow-green accent
    [10.2, -5.8, 1.2, 0x76d79c],
    [-10.8, 0.5, 0.95, 0x82e0aa],
    [10.6, 0.8, 0.98, 0xffb7c5],
  ];
  trees.forEach(([tx, tz, sc, col]) => {
    scene.add(createCuteTree(tx, tz, sc, col));
  });

  // Instanced meadow flowers around pond bank
  const flowerCount = 34;
  const flowerGeo = new THREE.DodecahedronGeometry(0.18, 0);
  const flowerMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.65 });
  const flowers = new THREE.InstancedMesh(flowerGeo, flowerMat, flowerCount);
  const dummy = new THREE.Object3D();
  const flowerColors = [0xff8fab, 0xffe066, 0xc3a6ff, 0xffffff, 0xffb347];
  const tmpColor = new THREE.Color();
  for (let i = 0; i < flowerCount; i++) {
    const angle = (i / flowerCount) * Math.PI * 2;
    const dist = 7.9 + (i % 4) * 0.85;
    dummy.position.set(
      Math.cos(angle) * dist * 1.18,
      0.16,
      Math.sin(angle) * dist * 0.72 + 1.0
    );
    dummy.scale.setScalar(0.85 + (i % 3) * 0.22);
    dummy.updateMatrix();
    flowers.setMatrixAt(i, dummy.matrix);
    tmpColor.setHex(flowerColors[i % flowerColors.length]);
    flowers.setColorAt(i, tmpColor);
  }
  flowers.computeBoundingSphere();
  if (flowers.instanceColor) flowers.instanceColor.needsUpdate = true;
  scene.add(flowers);

  // Cute lotus lily pads floating gently in the pond
  const padMat = new THREE.MeshStandardMaterial({ color: 0x56c786, roughness: 0.68 });
  const lotusMat = new THREE.MeshStandardMaterial({ color: 0xffa6c1, roughness: 0.45 });
  const lotusCoords: Array<[number, number, boolean]> = [
    [-6.6, 0.8, true],
    [-5.8, 3.8, false],
    [6.4, 0.6, true],
    [5.8, 4.1, false],
    [3.8, -1.6, true],
  ];
  const lotusPads: THREE.Group[] = [];
  lotusCoords.forEach(([lx, lz, hasFlower]) => {
    const g = new THREE.Group();
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.06, 18, 1, false, 0.35, Math.PI * 1.85), padMat);
    g.add(pad);
    if (hasFlower) {
      for (let p = 0; p < 6; p++) {
        const petal = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 5), lotusMat);
        const a = (p / 6) * Math.PI * 2;
        petal.position.set(Math.cos(a) * 0.2, 0.14, Math.sin(a) * 0.2);
        petal.rotation.z = -Math.cos(a) * 0.7;
        petal.rotation.x = Math.sin(a) * 0.7;
        g.add(petal);
      }
      const center = new THREE.Mesh(
        new THREE.SphereGeometry(0.12, 10, 8),
        new THREE.MeshStandardMaterial({ color: 0xffe066, roughness: 0.5 })
      );
      center.position.y = 0.14;
      g.add(center);
    }
    g.position.set(lx, 0.04, lz);
    scene.add(g);
    lotusPads.push(g);
  });

  // Drifting fluffy clouds
  const clouds: THREE.Group[] = [
    createCloudCluster(-11, 8.8, -16, 1.25),
    createCloudCluster(2, 10.2, -19, 1.55),
    createCloudCluster(13, 8.5, -15, 1.15),
    createCloudCluster(-2, 7.6, -13, 0.9),
  ];
  clouds.forEach((c) => scene.add(c));

  return { waterMesh, waterBasePositions, clouds, lotusPads, pierDeckY };
}
