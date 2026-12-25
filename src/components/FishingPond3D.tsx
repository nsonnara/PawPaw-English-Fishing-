import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { CharacterId } from '../data/fishingData';
import {
  buildFantasyPondWorld,
  createAnglerCharacter,
  createLetterFishActor,
  createSkyGradientTexture,
  type AnglerRig,
  type LetterFishActor,
} from '../three/sceneBuilders';

interface FishingPond3DProps {
  characterId: CharacterId;
  fishLetters: string[];
  roundKey: string;
  interactive: boolean;
  hintLetter: string | null;
  celebrateTrigger: number;
  wrongTrigger: number;
  onCatchLetter: (letter: string, fishId: string) => boolean;
}

interface RippleRing {
  mesh: THREE.Mesh;
  age: number;
  maxAge: number;
  active: boolean;
}

interface SplashDrop {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  age: number;
  active: boolean;
}

// Pre-allocated math helpers (zero GC inside render loop)
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _vMid = new THREE.Vector3();
const _rayMouse = new THREE.Vector2();
const _waterPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
}

function layoutFishSlots(count: number): Array<[number, number]> {
  const slots: Array<[number, number]> = [];
  if (count <= 5) {
    const xs = [-4.6, -2.3, 0, 2.3, 4.6];
    const zs = [3.6, 1.9, 4.2, 2.0, 3.6];
    for (let i = 0; i < count; i++) slots.push([xs[i % 5], zs[i % 5]]);
  } else {
    const row1Count = Math.ceil(count / 2);
    const row2Count = count - row1Count;
    for (let i = 0; i < row1Count; i++) {
      const t = row1Count === 1 ? 0 : (i / (row1Count - 1)) * 2 - 1;
      slots.push([t * 4.8, 2.0 + Math.abs(t) * 0.45]);
    }
    for (let i = 0; i < row2Count; i++) {
      const t = row2Count === 1 ? 0 : (i / (row2Count - 1)) * 2 - 1;
      slots.push([t * 4.2, 4.35 - Math.abs(t) * 0.35]);
    }
  }
  return slots;
}

export const FishingPond3D: React.FC<FishingPond3DProps> = ({
  characterId,
  fishLetters,
  roundKey,
  interactive,
  hintLetter,
  celebrateTrigger,
  wrongTrigger,
  onCatchLetter,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);

  const onCatchRef = useRef(onCatchLetter);
  onCatchRef.current = onCatchLetter;

  const interactiveRef = useRef(interactive);
  interactiveRef.current = interactive;

  const hintLetterRef = useRef(hintLetter);
  hintLetterRef.current = hintLetter;

  const stateRef = useRef<{
    scene: THREE.Scene | null;
    renderer: THREE.WebGLRenderer | null;
    anglerGroup: THREE.Group | null;
    anglerRig: AnglerRig | null;
    fishGroup: THREE.Group | null;
    fishes: LetterFishActor[];
    castAction: null | {
      fish: LetterFishActor;
      phase: 'casting' | 'reeling' | 'returning';
      progress: number;
      startPos: THREE.Vector3;
      isCorrect: boolean;
    };
    bobberTarget: THREE.Vector3;
    bobberPos: THREE.Vector3;
    celebrateTimer: number;
    wrongTimer: number;
    spawnSplash: (x: number, z: number, colorHex?: number, count?: number) => void;
    triggerCastToFish: (fish: LetterFishActor) => void;
  }>({
    scene: null,
    renderer: null,
    anglerGroup: null,
    anglerRig: null,
    fishGroup: null,
    fishes: [],
    castAction: null,
    bobberTarget: new THREE.Vector3(0, 0.05, 2.8),
    bobberPos: new THREE.Vector3(0, 0.05, 2.8),
    celebrateTimer: 0,
    wrongTimer: 0,
    spawnSplash: () => {},
    triggerCastToFish: () => {},
  });

  // Trigger celebratory bounce & sparkles from React
  useEffect(() => {
    if (celebrateTrigger > 0) {
      stateRef.current.celebrateTimer = 1.1;
      stateRef.current.spawnSplash(0, -1.6, 0xffe066, 14);
    }
  }, [celebrateTrigger]);

  // Trigger gentle wobble when answer is wrong
  useEffect(() => {
    if (wrongTrigger > 0) {
      stateRef.current.wrongTimer = 0.55;
    }
  }, [wrongTrigger]);

  // Rebuild 3D angler when character selection changes
  useEffect(() => {
    const s = stateRef.current;
    if (!s.anglerGroup) return;
    while (s.anglerGroup.children.length > 0) {
      s.anglerGroup.remove(s.anglerGroup.children[0]);
    }
    const rig = createAnglerCharacter(characterId);
    rig.root.position.set(0, 0.48, -2.0);
    s.anglerGroup.add(rig.root);
    s.anglerRig = rig;
  }, [characterId]);

  // Respawn letter fish whenever roundKey or fishLetters changes
  useEffect(() => {
    const s = stateRef.current;
    if (!s.fishGroup || !s.renderer) return;

    while (s.fishGroup.children.length > 0) {
      s.fishGroup.remove(s.fishGroup.children[0]);
    }
    s.fishes = [];
    s.castAction = null;

    const maxAniso = s.renderer.capabilities.getMaxAnisotropy();
    const slots = layoutFishSlots(fishLetters.length);
    fishLetters.forEach((letter, idx) => {
      const [hx, hz] = slots[idx] || [0, 3.2];
      const actor = createLetterFishActor(
        `${roundKey}-${idx}-${letter}`,
        letter,
        idx,
        maxAniso,
        hx,
        hz
      );
      s.fishGroup!.add(actor.group);
      s.fishes.push(actor);
    });
  }, [roundKey, fishLetters]);

  // Keyboard letter shortcut + arrow/space bobber controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!interactiveRef.current) return;
      const s = stateRef.current;
      if (s.castAction) return;

      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        s.bobberTarget.x = Math.max(-5.2, s.bobberTarget.x - 0.85);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        s.bobberTarget.x = Math.min(5.2, s.bobberTarget.x + 0.85);
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        s.bobberTarget.z = Math.max(1.2, s.bobberTarget.z - 0.7);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        s.bobberTarget.z = Math.min(5.2, s.bobberTarget.z + 0.7);
      } else if (e.key === ' ' || e.key === 'Enter') {
        // Cast to nearest active fish under bobber!
        let nearest: LetterFishActor | null = null;
        let bestDist = Infinity;
        for (const f of s.fishes) {
          if (f.caught) continue;
          const d = Math.hypot(f.group.position.x - s.bobberPos.x, f.group.position.z - s.bobberPos.z);
          if (d < bestDist) {
            bestDist = d;
            nearest = f;
          }
        }
        if (nearest) {
          e.preventDefault();
          s.triggerCastToFish(nearest);
        }
      } else if (/^[a-zA-Z]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const ch = e.key.toUpperCase();
        const matchingFish = s.fishes.find((f) => !f.caught && f.letter === ch);
        if (matchingFish) {
          s.triggerCastToFish(matchingFish);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Main Three.js scene setup
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(mount.clientWidth || window.innerWidth, mount.clientHeight || window.innerHeight);

    mount.innerHTML = '';
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    const scene = new THREE.Scene();
    const skyTex = createSkyGradientTexture();
    scene.background = skyTex;
    scene.fog = new THREE.FogExp2(0xdcf3ff, 0.018);

    // Studio environment reflection (works on every GPU and software WebGL)
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(
      42,
      (mount.clientWidth || window.innerWidth) / Math.max(1, mount.clientHeight || window.innerHeight),
      0.1,
      100
    );
    camera.position.set(0, 6.2, 11.4);
    camera.lookAt(0, 0.45, 0.8);

    // 3-point warm/cool cartoon daylight rig
    const hemi = new THREE.HemisphereLight(0xbce8ff, 0x8ad697, 1.15);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff2d6, 1.65);
    sun.position.set(8, 14, 9);
    sun.castShadow = !isSoftwareGl;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -12;
    sun.shadow.camera.right = 12;
    sun.shadow.camera.top = 12;
    sun.shadow.camera.bottom = -12;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.02;
    scene.add(sun);

    const rim = new THREE.DirectionalLight(0xd9e8ff, 0.65);
    rim.position.set(-7, 6, -10);
    scene.add(rim);

    // Build fantasy pond world
    const env = buildFantasyPondWorld(scene, isSoftwareGl);

    // Angler group
    const anglerGroup = new THREE.Group();
    scene.add(anglerGroup);
    const initialRig = createAnglerCharacter(characterId);
    initialRig.root.position.set(0, env.pierDeckY, -2.0);
    anglerGroup.add(initialRig.root);

    // Fish group
    const fishGroup = new THREE.Group();
    scene.add(fishGroup);

    // Red-and-white floating bobber
    const bobberGroup = new THREE.Group();
    const bobberTop = new THREE.Mesh(
      new THREE.SphereGeometry(0.21, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: 0xff5a73, roughness: 0.25 })
    );
    const bobberBottom = new THREE.Mesh(
      new THREE.SphereGeometry(0.21, 14, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 })
    );
    const bobberStem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 0.34, 8),
      new THREE.MeshStandardMaterial({ color: 0xffd166, roughness: 0.3 })
    );
    bobberStem.position.y = 0.26;
    bobberGroup.add(bobberTop, bobberBottom, bobberStem);
    bobberGroup.position.set(0, 0.08, 2.8);
    scene.add(bobberGroup);

    // Fishing line (3-point curved catenary line)
    const lineGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 2, -1),
      new THREE.Vector3(0, 1.2, 1),
      new THREE.Vector3(0, 0.1, 2.8),
    ]);
    const lineMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 });
    const fishingLine = new THREE.Line(lineGeo, lineMat);
    scene.add(fishingLine);

    // Pooled ripple rings
    const ripples: RippleRing[] = [];
    const rippleGeo = new THREE.RingGeometry(0.25, 0.38, 24);
    rippleGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 8; i++) {
      const m = new THREE.Mesh(
        rippleGeo,
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        })
      );
      m.visible = false;
      m.renderOrder = 3;
      scene.add(m);
      ripples.push({ mesh: m, age: 0, maxAge: 0.85, active: false });
    }

    // Pooled splash/sparkle droplets
    const drops: SplashDrop[] = [];
    const dropGeo = new THREE.SphereGeometry(0.11, 8, 6);
    for (let i = 0; i < 24; i++) {
      const m = new THREE.Mesh(
        dropGeo,
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 })
      );
      m.visible = false;
      scene.add(m);
      drops.push({ mesh: m, vel: new THREE.Vector3(), age: 0, active: false });
    }

    function spawnRipple(x: number, z: number) {
      const r = ripples.find((item) => !item.active);
      if (!r) return;
      r.active = true;
      r.age = 0;
      r.mesh.position.set(x, 0.06, z);
      r.mesh.scale.setScalar(0.5);
      r.mesh.visible = true;
    }

    function spawnSplash(x: number, z: number, colorHex = 0xe6f9ff, count = 10) {
      spawnRipple(x, z);
      let spawned = 0;
      for (const d of drops) {
        if (d.active) continue;
        d.active = true;
        d.age = 0;
        const mat = d.mesh.material as THREE.MeshBasicMaterial;
        mat.color.setHex(colorHex);
        mat.opacity = 1;
        d.mesh.position.set(x, 0.15, z);
        const angle = (spawned / count) * Math.PI * 2 + Math.random() * 0.4;
        const spd = 1.6 + Math.random() * 2.2;
        d.vel.set(Math.cos(angle) * spd, 3.2 + Math.random() * 2.2, Math.sin(angle) * spd);
        d.mesh.scale.setScalar(0.7 + Math.random() * 0.65);
        d.mesh.visible = true;
        spawned++;
        if (spawned >= count) break;
      }
    }

    function triggerCastToFish(fish: LetterFishActor) {
      if (stateRef.current.castAction || fish.caught || !interactiveRef.current) return;
      stateRef.current.bobberTarget.set(fish.group.position.x, 0.05, fish.group.position.z);
      stateRef.current.castAction = {
        fish,
        phase: 'casting',
        progress: 0,
        startPos: fish.group.position.clone(),
        isCorrect: false,
      };
      spawnSplash(fish.group.position.x, fish.group.position.z, 0xffffff, 8);
    }

    // Store handles in ref
    stateRef.current.scene = scene;
    stateRef.current.renderer = renderer;
    stateRef.current.anglerGroup = anglerGroup;
    stateRef.current.anglerRig = initialRig;
    stateRef.current.fishGroup = fishGroup;
    stateRef.current.spawnSplash = spawnSplash;
    stateRef.current.triggerCastToFish = triggerCastToFish;

    // Populate initial fish immediately
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const initialSlots = layoutFishSlots(fishLetters.length);
    stateRef.current.fishes = fishLetters.map((letter, idx) => {
      const [hx, hz] = initialSlots[idx] || [0, 3.2];
      const actor = createLetterFishActor(`${roundKey}-${idx}-${letter}`, letter, idx, maxAniso, hx, hz);
      fishGroup.add(actor.group);
      return actor;
    });

    // Raycasting on layer 1 (hit proxies) for super snappy mouse & touch fishing
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    let hoveredFishId: string | null = null;
    let lastMoveCheck = 0;

    function updateMouseFromClient(clientX: number, clientY: number) {
      const rect = renderer.domElement.getBoundingClientRect();
      _rayMouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _rayMouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    }

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastMoveCheck < 40) return;
      lastMoveCheck = now;
      if (!interactiveRef.current) {
        hoveredFishId = null;
        renderer.domElement.style.cursor = 'default';
        return;
      }

      updateMouseFromClient(e.clientX, e.clientY);
      raycaster.setFromCamera(_rayMouse, camera);

      const activeProxies = stateRef.current.fishes.filter((f) => !f.caught).map((f) => f.hitProxy);
      const hits = raycaster.intersectObjects(activeProxies, false);
      if (hits.length > 0) {
        hoveredFishId = hits[0].object.userData.fishId as string;
        renderer.domElement.style.cursor = 'pointer';
      } else {
        hoveredFishId = null;
        renderer.domElement.style.cursor = 'crosshair';
      }

      // Gently guide bobber aim toward pointer on water plane
      if (!stateRef.current.castAction && raycaster.ray.intersectPlane(_waterPlane, _vA)) {
        stateRef.current.bobberTarget.x = THREE.MathUtils.clamp(_vA.x, -5.5, 5.5);
        stateRef.current.bobberTarget.z = THREE.MathUtils.clamp(_vA.z, 1.0, 5.2);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!interactiveRef.current || stateRef.current.castAction) return;
      updateMouseFromClient(e.clientX, e.clientY);
      raycaster.setFromCamera(_rayMouse, camera);

      const activeProxies = stateRef.current.fishes.filter((f) => !f.caught).map((f) => f.hitProxy);
      const hits = raycaster.intersectObjects(activeProxies, false);
      if (hits.length > 0) {
        const fishId = hits[0].object.userData.fishId as string;
        const fish = stateRef.current.fishes.find((f) => f.id === fishId);
        if (fish) {
          triggerCastToFish(fish);
          return;
        }
      }

      // Fallback: tapping water near a fish splashes and casts to closest fish if close enough
      if (raycaster.ray.intersectPlane(_waterPlane, _vA)) {
        stateRef.current.bobberTarget.x = THREE.MathUtils.clamp(_vA.x, -5.5, 5.5);
        stateRef.current.bobberTarget.z = THREE.MathUtils.clamp(_vA.z, 1.0, 5.2);
        spawnRipple(stateRef.current.bobberTarget.x, stateRef.current.bobberTarget.z);
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const onResize = () => {
      if (!mount) return;
      const w = mount.clientWidth || window.innerWidth;
      const h = Math.max(1, mount.clientHeight || window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Animation loop (paced properly on software WebGL via afterDraw)
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      const s = stateRef.current;

      // 1. Animate stylized water ripples
      const wPos = env.waterMesh.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < wPos.count; i++) {
        const bx = env.waterBasePositions[i * 3];
        const bz = env.waterBasePositions[i * 3 + 2];
        wPos.setY(
          i,
          Math.sin(bx * 0.55 + t * 1.45) * 0.08 + Math.cos(bz * 0.65 + t * 1.15) * 0.06
        );
      }
      wPos.needsUpdate = true;

      // 2. Drift fluffy clouds & gently bob lotus pads
      env.clouds.forEach((c, idx) => {
        c.position.x += dt * (0.18 + idx * 0.04);
        if (c.position.x > 22) c.position.x = -22;
      });
      env.lotusPads.forEach((p, idx) => {
        p.position.y = 0.04 + Math.sin(t * 1.6 + idx * 1.2) * 0.035;
      });

      // 3. Animate angler character
      const rig = s.anglerRig;
      if (rig) {
        const celebrateJump =
          s.celebrateTimer > 0 ? Math.abs(Math.sin(s.celebrateTimer * 12)) * 0.55 : 0;
        const wrongShake =
          s.wrongTimer > 0 ? Math.sin(s.wrongTimer * 36) * 0.12 : 0;
        if (s.celebrateTimer > 0) s.celebrateTimer = Math.max(0, s.celebrateTimer - dt);
        if (s.wrongTimer > 0) s.wrongTimer = Math.max(0, s.wrongTimer - dt);

        rig.bodyPivot.position.y = Math.sin(t * 2.2) * 0.04 + celebrateJump;
        rig.bodyPivot.rotation.z = wrongShake;
        if (rig.tailPivot) {
          rig.tailPivot.rotation.y = Math.sin(t * (s.celebrateTimer > 0 ? 12 : 3.4)) * 0.35;
        }
        // Lift rod gracefully when reeling in!
        const targetRodX = s.castAction?.phase === 'reeling' ? -0.45 : s.castAction?.phase === 'casting' ? 0.18 : 0;
        rig.rodPivot.rotation.x = THREE.MathUtils.damp(rig.rodPivot.rotation.x, targetRodX, 8, dt);
        // Subtle horizontal aim toward bobber
        const aimYaw = THREE.MathUtils.clamp(s.bobberPos.x * 0.08, -0.42, 0.42);
        rig.rodPivot.rotation.y = THREE.MathUtils.damp(rig.rodPivot.rotation.y, aimYaw, 6, dt);
      }

      // 4. Animate letter fish swimming softly
      const activeHint = hintLetterRef.current?.toUpperCase() || null;
      for (const f of s.fishes) {
        if (f.caught && (!s.castAction || s.castAction.fish !== f)) {
          f.group.visible = false;
          continue;
        }
        f.group.visible = true;

        const isHinted = activeHint !== null && f.letter === activeHint && !f.caught;
        f.hintRing.visible = isHinted;
        if (isHinted) {
          const pulse = 1 + Math.sin(t * 6) * 0.15;
          f.hintRing.scale.setScalar(pulse);
        }

        const isHovered = hoveredFishId === f.id && !f.caught && !s.castAction;
        const targetScale = isHovered ? 1.15 : isHinted ? 1.12 : 1.0;
        f.group.scale.setScalar(THREE.MathUtils.damp(f.group.scale.x, targetScale, 10, dt));

        // Wag tail fin smoothly
        f.tailMesh.rotation.y = Math.sin(t * 7.5 + f.phase) * 0.38;

        if (!s.castAction || s.castAction.fish !== f) {
          const angle = t * f.speed + f.phase;
          const nx = f.homeX + Math.sin(angle) * f.radiusX;
          const nz = f.homeZ + Math.cos(angle * 0.85) * f.radiusZ;
          const dx = nx - f.group.position.x;
          const dz = nz - f.group.position.z;
          f.group.position.x = nx;
          f.group.position.z = nz;
          f.group.position.y = f.baseY + Math.sin(t * 2.1 + f.bobPhase) * 0.08 + (isHinted ? 0.15 : 0);

          if (Math.hypot(dx, dz) > 0.0005) {
            f.bodyGroup.rotation.y = Math.atan2(-dz, dx);
          }
        }
      }

      // 5. Handle active cast/reel choreography
      if (s.castAction) {
        const ca = s.castAction;
        ca.progress += dt * (ca.phase === 'casting' ? 3.2 : 1.9);

        if (ca.phase === 'casting') {
          s.bobberPos.lerp(ca.fish.group.position, Math.min(1, dt * 12));
          if (ca.progress >= 1) {
            ca.phase = 'reeling';
            ca.progress = 0;
            ca.startPos.copy(ca.fish.group.position);
            const result = onCatchRef.current(ca.fish.letter, ca.fish.id);
            ca.isCorrect = result;
            if (result) {
              spawnSplash(ca.fish.group.position.x, ca.fish.group.position.z, 0xffe066, 14);
            } else {
              spawnSplash(ca.fish.group.position.x, ca.fish.group.position.z, 0xffc2d1, 10);
            }
          }
        } else if (ca.phase === 'reeling') {
          const p = Math.min(1, ca.progress);
          if (ca.isCorrect) {
            // Pull caught fish in a happy arc up toward the pier!
            ca.fish.group.position.set(
              THREE.MathUtils.lerp(ca.startPos.x, 0, p),
              Math.sin(p * Math.PI) * 2.6 + THREE.MathUtils.lerp(ca.startPos.y, 1.8, p),
              THREE.MathUtils.lerp(ca.startPos.z, -1.3, p)
            );
            s.bobberPos.copy(ca.fish.group.position);
            if (p >= 1) {
              ca.fish.caught = true;
              ca.fish.group.visible = false;
              s.castAction = null;
              s.bobberTarget.set(0, 0.05, 2.8);
            }
          } else {
            // Cute splash bounce & gentle release back into the pond!
            ca.fish.group.position.y = ca.startPos.y + Math.sin(p * Math.PI) * 0.85;
            ca.fish.bodyGroup.rotation.z = Math.sin(p * Math.PI * 4) * 0.35;
            s.bobberPos.set(ca.fish.group.position.x, ca.fish.group.position.y + 0.12, ca.fish.group.position.z);
            if (p >= 1) {
              ca.fish.bodyGroup.rotation.z = 0;
              s.castAction = null;
              s.bobberTarget.set(0, 0.05, 2.8);
            }
          }
        }
      } else {
        s.bobberPos.x = THREE.MathUtils.damp(s.bobberPos.x, s.bobberTarget.x, 6, dt);
        s.bobberPos.z = THREE.MathUtils.damp(s.bobberPos.z, s.bobberTarget.z, 6, dt);
        s.bobberPos.y = 0.06 + Math.sin(t * 2.8) * 0.04;
      }

      bobberGroup.position.copy(s.bobberPos);

      // Update fishing line catenary curve between rod tip and bobber
      if (s.anglerRig) {
        s.anglerRig.rodTipAnchor.getWorldPosition(_vA);
        _vB.copy(bobberGroup.position);
        _vB.y += 0.2;
        _vMid.addVectors(_vA, _vB).multiplyScalar(0.5);
        _vMid.y -= s.castAction?.phase === 'reeling' ? 0.05 : 0.42;

        const lp = lineGeo.attributes.position as THREE.BufferAttribute;
        lp.setXYZ(0, _vA.x, _vA.y, _vA.z);
        lp.setXYZ(1, _vMid.x, _vMid.y, _vMid.z);
        lp.setXYZ(2, _vB.x, _vB.y, _vB.z);
        lp.needsUpdate = true;
      }

      // Update ripple rings
      for (const r of ripples) {
        if (!r.active) continue;
        r.age += dt;
        const p = r.age / r.maxAge;
        if (p >= 1) {
          r.active = false;
          r.mesh.visible = false;
        } else {
          r.mesh.scale.setScalar(0.5 + p * 3.8);
          (r.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.72;
        }
      }

      // Update splash droplets
      for (const d of drops) {
        if (!d.active) continue;
        d.age += dt;
        if (d.age >= 0.85) {
          d.active = false;
          d.mesh.visible = false;
        } else {
          d.vel.y -= 9.8 * dt;
          d.mesh.position.addScaledVector(d.vel, dt);
          (d.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 1 - d.age / 0.85);
        }
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      skyTex.dispose();
      renderer.dispose();
    };
    // Intentionally initialize WebGL once on mount; dynamic state updates flow via separate effects & refs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (contextLost) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-gradient-to-b from-[#A9E2FC] to-[#82DBBC] p-6 text-center">
        <div className="rounded-3xl bg-white/95 p-6 shadow-lg">
          <p className="font-display text-xl font-bold text-[#2A3142]">Pond graphics paused</p>
          <p className="mt-2 text-sm text-[#5C6478]">Please refresh the page to wake up the 3D pond.</p>
        </div>
      </div>
    );
  }

  return <div ref={mountRef} className="absolute inset-0 h-full w-full overflow-hidden" />;
};
