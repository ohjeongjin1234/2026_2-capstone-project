import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import type { BottleStyle, PillShape } from "./bottle-styles";

// 1인칭 3D 영양제 책상.
// 책상 위 병을 집어(pick) → 뚜껑을 열고(openLid) → 왼손바닥에 털면(pour) 알약이 굴러 나온다.
// React와 분리된 순수 Three.js 코드이고, 상태가 바뀔 때마다 콜백으로 화면(UI)에 알린다.
// 단위는 미터. 책상 윗면이 y=0이고, 카메라는 책상 앞(+z)에 앉은 눈높이에 있다.

export type DeskStage = "desk" | "held" | "opened" | "poured";
export type DeskBottle = { id: string; name: string; look: BottleStyle };

type Callbacks = {
  onStage: (stage: DeskStage, id: string | null) => void;
  onHover: (id: string | null) => void;
  onBusy: (busy: boolean) => void;
};

type BottleObj = {
  data: DeskBottle;
  group: THREE.Group;
  body: THREE.MeshPhysicalMaterial;
  lid: THREE.Mesh;
  lidHome: THREE.Vector3;
  height: number;
  home: THREE.Vector3;
  homeYaw: number;
  hover: number;
};

type PillObj = {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  spin: THREE.Vector3;
  half: number;
  resting: boolean;
  restQ: THREE.Quaternion;
};

const PILL_COUNT = 7;
const GRAVITY = -1.6;
// 손바닥(타원체) 반지름. 손 그룹 좌표 기준.
const PALM = { a: 0.075, b: 0.022, c: 0.085 };

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const easeOut = (t: number) => 1 - (1 - t) ** 3;

// 새로고침해도 책상 무늬가 같도록 고정 시드 난수를 쓴다.
function seededRandom(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FONT = '"Pretendard Variable", Pretendard, "Malgun Gothic", sans-serif';

function canvasTexture(width: number, height: number, draw: (g: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d")!);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function woodTexture() {
  const random = seededRandom(7);
  const texture = canvasTexture(1024, 512, (g) => {
    const base = g.createLinearGradient(0, 0, 0, 512);
    base.addColorStop(0, "#c99560");
    base.addColorStop(1, "#b67d49");
    g.fillStyle = base;
    g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 260; i++) {
      const y = random() * 512;
      const amp = 2 + random() * 6;
      const freq = 0.004 + random() * 0.01;
      g.strokeStyle = `rgba(90, 52, 22, ${0.03 + random() * 0.1})`;
      g.lineWidth = 0.5 + random() * 2;
      g.beginPath();
      for (let x = 0; x <= 1024; x += 16) g.lineTo(x, y + Math.sin(x * freq + i) * amp);
      g.stroke();
    }
    // 판자 이음매
    for (let y = 128; y < 512; y += 128) {
      g.fillStyle = "rgba(70, 38, 15, 0.35)";
      g.fillRect(0, y - 1, 1024, 2);
    }
  });
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1.6, 1.2);
  return texture;
}

function labelTexture(look: BottleStyle) {
  return canvasTexture(1024, 256, (g) => {
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, 1024, 256);
    g.fillStyle = look.lid;
    g.fillRect(0, 0, 1024, 18);
    g.fillRect(0, 238, 1024, 18);
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = "#13231a";
    let size = 130;
    do {
      g.font = `900 ${size}px ${FONT}`;
      size -= 6;
    } while (g.measureText(look.short).width > 300 && size > 40);
    g.fillText(look.short, 512, 118);
    g.font = `700 30px ${FONT}`;
    g.fillStyle = "#46534c";
    g.fillText("NutriVida", 512, 205);
  });
}

// 뚜껑 옆면의 미끄럼 방지 홈 (범프맵용 흑백 줄무늬)
function ridgeTexture() {
  const texture = canvasTexture(256, 8, (g) => {
    for (let x = 0; x < 256; x += 8) {
      g.fillStyle = "#ffffff";
      g.fillRect(x, 0, 4, 8);
      g.fillStyle = "#000000";
      g.fillRect(x + 4, 0, 4, 8);
    }
  });
  texture.colorSpace = THREE.NoColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.repeat.set(3, 1);
  return texture;
}

function pillGeometry(shape: PillShape, colors: [string, string]) {
  let geometry: THREE.BufferGeometry;
  let half: number;
  // 바닥에 누웠을 때의 자세
  const rest = new THREE.Quaternion();
  switch (shape) {
    case "capsule": {
      geometry = new THREE.CapsuleGeometry(0.0065, 0.013, 6, 14);
      // 위아래 반쪽을 다른 색으로 칠한다
      const main = new THREE.Color(colors[0]);
      const sub = new THREE.Color(colors[1]);
      const position = geometry.getAttribute("position");
      const colorArray = new Float32Array(position.count * 3);
      for (let i = 0; i < position.count; i++) (position.getY(i) > 0 ? main : sub).toArray(colorArray, i * 3);
      geometry.setAttribute("color", new THREE.BufferAttribute(colorArray, 3));
      rest.setFromEuler(new THREE.Euler(0, 0, Math.PI / 2));
      half = 0.0065;
      break;
    }
    case "softgel":
      geometry = new THREE.SphereGeometry(0.0095, 20, 14);
      geometry.scale(1.55, 0.78, 0.78);
      half = 0.0074;
      break;
    case "tablet":
      geometry = new THREE.CylinderGeometry(0.0085, 0.0085, 0.0055, 32);
      geometry.scale(1.6, 1, 1);
      half = 0.00275;
      break;
    case "round":
      geometry = new THREE.CylinderGeometry(0.0088, 0.0088, 0.005, 32);
      half = 0.0025;
      break;
  }
  return { geometry, half, rest };
}

function pillMaterial(shape: PillShape, colors: [string, string]) {
  if (shape === "capsule") {
    return new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.3, clearcoat: 0.6 });
  }
  if (shape === "softgel") {
    return new THREE.MeshPhysicalMaterial({
      color: colors[0],
      roughness: 0.05,
      clearcoat: 1,
      transparent: true,
      opacity: 0.9,
      emissive: colors[1],
      emissiveIntensity: 0.15,
    });
  }
  return new THREE.MeshPhysicalMaterial({ color: colors[0], roughness: 0.6, clearcoat: 0.2 });
}

export class DeskScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(48, 1, 0.02, 20);
  private baseCameraQ = new THREE.Quaternion();
  private look = { x: 0, y: 0, targetX: 0, targetY: 0 };
  private pmrem: THREE.PMREMGenerator;
  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2(-10, -10);
  private pointerDown: { x: number; y: number } | null = null;
  private bottles = new Map<string, BottleObj>();
  private hand = new THREE.Group();
  private pills: PillObj[] = [];
  private held: BottleObj | null = null;
  private lidOff = false;
  private hoverId: string | null = null;
  private stage: DeskStage = "desk";
  private busy = false;
  private tweens: { elapsed: number; duration: number; update: (t: number) => void; resolve: () => void }[] = [];
  private lastTime: number | null = null;
  private resizeObserver: ResizeObserver;
  private aspect = 1;

  constructor(
    private host: HTMLElement,
    bottles: DeskBottle[],
    private callbacks: Callbacks,
    private reducedMotion: boolean,
  ) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.domElement.style.display = "block";
    this.renderer.domElement.style.width = "100%";
    this.renderer.domElement.style.height = "100%";
    host.appendChild(this.renderer.domElement);

    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = this.pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.35;
    this.scene.background = new THREE.Color("#dfe9d8");
    this.scene.add(this.camera);

    this.buildRoom();
    this.buildProps();
    bottles.forEach((bottle, index) => this.buildBottle(bottle, index));
    this.buildHand();

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(host);
    this.resize();

    const canvas = this.renderer.domElement;
    canvas.addEventListener("pointermove", this.onPointerMove);
    canvas.addEventListener("pointerdown", this.onPointerDown);
    canvas.addEventListener("pointerup", this.onPointerUp);
    canvas.addEventListener("pointerleave", this.onPointerLeave);

    this.renderer.setAnimationLoop(this.tick);
    this.callbacks.onStage("desk", null);
  }

  // ---------- 장면 만들기 ----------

  private buildRoom() {
    const hemi = new THREE.HemisphereLight("#fff6e8", "#8b6b4f", 1.1);
    this.scene.add(hemi);

    // 왼쪽 뒤 창문에서 들어오는 햇빛
    const sun = new THREE.DirectionalLight("#fff1dc", 2.4);
    sun.position.set(-1.3, 1.8, -0.7);
    sun.target.position.set(0, 0, -0.2);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -1.3, right: 1.3, top: 1.3, bottom: -1.3, near: 0.5, far: 5 });
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.02;
    sun.shadow.radius = 4;
    this.scene.add(sun, sun.target);

    const wall = new THREE.Mesh(
      new THREE.PlaneGeometry(8, 4),
      new THREE.MeshStandardMaterial({ color: "#e4eedd", roughness: 0.95 }),
    );
    wall.position.set(0, 1, -1.05);
    wall.receiveShadow = true;
    this.scene.add(wall);

    // 창문 (빛나는 유리 + 창틀)
    const glass = new THREE.Mesh(
      new THREE.PlaneGeometry(0.9, 0.65),
      new THREE.MeshStandardMaterial({ color: "#ffffff", emissive: "#fff6e0", emissiveIntensity: 1.4 }),
    );
    glass.position.set(-0.75, 0.62, -1.04);
    this.scene.add(glass);
    const frameMaterial = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.6 });
    for (const [w, h, x, y] of [
      [0.96, 0.04, -0.75, 0.96],
      [0.96, 0.04, -0.75, 0.28],
      [0.04, 0.7, -1.21, 0.62],
      [0.04, 0.7, -0.29, 0.62],
      [0.025, 0.66, -0.75, 0.62],
    ] as const) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.03), frameMaterial);
      bar.position.set(x, y, -1.03);
      this.scene.add(bar);
    }

    const desk = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 0.05, 1.15),
      new THREE.MeshStandardMaterial({ map: woodTexture(), roughness: 0.55 }),
    );
    desk.position.set(0, -0.025, -0.45);
    desk.receiveShadow = true;
    this.scene.add(desk);
  }

  private buildProps() {
    const shadowed = (mesh: THREE.Mesh) => {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      return mesh;
    };

    // 스탠드
    const metal = new THREE.MeshStandardMaterial({ color: "#2f3a33", roughness: 0.35, metalness: 0.6 });
    const lamp = new THREE.Group();
    const base = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.02, 32), metal));
    base.position.y = 0.01;
    const arm = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.42, 12), metal));
    arm.position.set(0.04, 0.21, 0);
    arm.rotation.z = -0.2;
    const head = shadowed(
      new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.1, 32, 1, true), new THREE.MeshStandardMaterial({ color: "#0e7a4c", roughness: 0.4, side: THREE.DoubleSide })),
    );
    head.position.set(0.12, 0.4, 0.02);
    head.rotation.z = -0.9;
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.022, 16, 12),
      new THREE.MeshStandardMaterial({ color: "#fff", emissive: "#ffd9a0", emissiveIntensity: 3 }),
    );
    bulb.position.set(0.135, 0.375, 0.02);
    const glow = new THREE.PointLight("#ffd29a", 0.8, 1.6, 2);
    glow.position.copy(bulb.position);
    lamp.add(base, arm, head, bulb, glow);
    lamp.position.set(-0.86, 0, -0.78);
    this.scene.add(lamp);

    // 노트와 펜
    const notebook = new THREE.Group();
    const cover = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.012, 0.32), new THREE.MeshStandardMaterial({ color: "#0e7a4c", roughness: 0.7 })));
    cover.position.y = 0.006;
    const pages = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.228, 0.01, 0.31), new THREE.MeshStandardMaterial({ color: "#fbf6e9", roughness: 0.9 })));
    // 표지 윗면(y=0.012)과 겹치면 깜빡이므로 살짝 띄운다
    pages.position.set(0.004, 0.0125, 0);
    const pen = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.15, 12), new THREE.MeshStandardMaterial({ color: "#f97316", roughness: 0.3 })));
    pen.rotation.x = Math.PI / 2;
    pen.position.set(0.15, 0.006, 0);
    notebook.add(cover, pages, pen);
    notebook.position.set(-0.62, 0, -0.12);
    notebook.rotation.y = 0.3;
    this.scene.add(notebook);

    // 머그컵
    const mug = new THREE.Group();
    const ceramic = new THREE.MeshPhysicalMaterial({ color: "#fdfaf3", roughness: 0.25, clearcoat: 0.6 });
    const cup = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.038, 0.1, 40), ceramic));
    cup.position.y = 0.05;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.0425, 0.0405, 0.02, 40, 1, true), new THREE.MeshStandardMaterial({ color: "#f97316" }));
    band.position.y = 0.07;
    const tea = new THREE.Mesh(new THREE.CircleGeometry(0.038, 32), new THREE.MeshStandardMaterial({ color: "#7a4a1f", roughness: 0.1 }));
    tea.rotation.x = -Math.PI / 2;
    tea.position.y = 0.092;
    const handle = shadowed(new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.007, 12, 24, Math.PI), ceramic));
    handle.rotation.z = -Math.PI / 2;
    handle.position.set(0.042, 0.05, 0);
    mug.add(cup, band, tea, handle);
    mug.position.set(0.66, 0, -0.16);
    mug.rotation.y = -0.6;
    this.scene.add(mug);

    // 화분
    const plant = new THREE.Group();
    const pot = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.055, 0.12, 32), new THREE.MeshStandardMaterial({ color: "#e8692a", roughness: 0.8 })));
    pot.position.y = 0.06;
    plant.add(pot);
    const leafMaterial = new THREE.MeshStandardMaterial({ color: "#2f9a62", roughness: 0.6, side: THREE.DoubleSide });
    for (let i = 0; i < 7; i++) {
      const leaf = shadowed(new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), leafMaterial));
      leaf.scale.set(0.028, 0.1, 0.008);
      const angle = (i / 7) * Math.PI * 2;
      leaf.position.set(Math.cos(angle) * 0.03, 0.2, Math.sin(angle) * 0.03);
      leaf.rotation.set(Math.sin(angle) * 0.5, -angle, Math.cos(angle) * 0.5);
      plant.add(leaf);
    }
    plant.position.set(0.86, 0, -0.8);
    this.scene.add(plant);
  }

  private ridge = ridgeTexture();

  private buildBottle(data: DeskBottle, index: number) {
    const { look } = data;
    const R = 0.042 * look.size;
    const H = 0.14 * look.size;
    const L = 0.034 * look.size;

    const group = new THREE.Group();
    group.userData.bottleId = data.id;

    // 어깨가 둥근 병 몸통 (회전체). 입구 안쪽까지 그려서 뚜껑을 열면 구멍이 보인다.
    const profile = [
      [0, 0], [R * 0.9, 0], [R * 0.98, 0.004], [R, 0.012], [R, H * 0.8], [R * 0.97, H * 0.86],
      [R * 0.82, H * 0.92], [R * 0.6, H * 0.95], [R * 0.56, H * 0.96], [R * 0.56, H],
      [R * 0.48, H], [R * 0.48, H * 0.9], [0.0001, H * 0.9],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    const body = new THREE.MeshPhysicalMaterial({
      color: look.body,
      roughness: 0.28,
      clearcoat: 0.8,
      clearcoatRoughness: 0.2,
      side: THREE.DoubleSide,
    });
    const bodyMesh = new THREE.Mesh(new THREE.LatheGeometry(profile, 56), body);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;

    // thetaStart=π 로 두면 라벨 텍스처 가운데가 병 앞(+z)을 향한다.
    const label = new THREE.Mesh(
      new THREE.CylinderGeometry(R * 1.004, R * 1.004, H * 0.48, 64, 1, true, Math.PI, Math.PI * 2),
      new THREE.MeshStandardMaterial({ map: labelTexture(look), roughness: 0.55 }),
    );
    label.position.y = H * 0.44;

    const lidSide = new THREE.MeshStandardMaterial({ color: look.lid, roughness: 0.45, bumpMap: this.ridge, bumpScale: 3 });
    const lidCap = new THREE.MeshStandardMaterial({ color: look.lid, roughness: 0.35 });
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.62, R * 0.62, L, 48), [lidSide, lidCap, lidCap]);
    lid.castShadow = true;
    const lidHome = new THREE.Vector3(0, H + L / 2 - 0.004, 0);
    lid.position.copy(lidHome);

    group.add(bodyMesh, label, lid);
    this.scene.add(group);
    this.bottles.set(data.id, {
      data,
      group,
      body,
      lid,
      lidHome,
      height: H,
      home: new THREE.Vector3(),
      homeYaw: (seededRandom(index + 1)() - 0.5) * 0.5,
      hover: 0,
    });
  }

  // 왼손. 손바닥을 위로 펴고 손가락은 앞(-z)을 향한다. 엄지는 왼쪽(-x).
  private buildHand() {
    const skin = new THREE.MeshPhysicalMaterial({ color: "#e9b693", roughness: 0.55, sheen: 0.4, sheenColor: "#ffd9c4" });
    const add = (geometry: THREE.BufferGeometry, setup: (mesh: THREE.Mesh) => void, parent: THREE.Object3D = this.hand) => {
      const mesh = new THREE.Mesh(geometry, skin);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      setup(mesh);
      parent.add(mesh);
      return mesh;
    };

    add(new THREE.SphereGeometry(1, 40, 24), (m) => m.scale.set(PALM.a, PALM.b, PALM.c));
    const fingers = [
      { x: -0.046, length: 0.046 },
      { x: -0.016, length: 0.054 },
      { x: 0.015, length: 0.05 },
      { x: 0.044, length: 0.038 },
    ];
    for (const finger of fingers) {
      add(new THREE.CapsuleGeometry(0.0118, finger.length, 6, 12), (m) => {
        m.rotation.x = -Math.PI / 2 + 0.35;
        m.position.set(finger.x, 0.004 + finger.length * 0.15, -PALM.c - finger.length / 2 + 0.012);
      });
    }
    const thumbPivot = new THREE.Group();
    thumbPivot.position.set(-0.062, 0.006, 0.01);
    thumbPivot.rotation.set(0.25, 0.75, 0);
    this.hand.add(thumbPivot);
    add(new THREE.CapsuleGeometry(0.0135, 0.045, 6, 12), (m) => {
      m.rotation.x = -Math.PI / 2;
      m.position.z = -0.032;
    }, thumbPivot);
    add(new THREE.CapsuleGeometry(0.037, 0.24, 8, 16), (m) => {
      m.rotation.x = Math.PI / 2 - 0.25;
      m.position.set(0, -0.03, 0.17);
    });

    this.hand.visible = false;
    this.camera.add(this.hand);
  }

  // ---------- 화면 크기에 따른 배치 ----------

  private resize() {
    const width = this.host.clientWidth;
    const height = this.host.clientHeight;
    if (!width || !height) return;
    this.aspect = width / height;
    this.renderer.setSize(width, height, false);
    this.camera.aspect = this.aspect;

    // 세로로 긴 화면(휴대폰)에서는 책상에 더 다가가 병이 크게 보이게 한다.
    const narrow = this.aspect < 0.9;
    this.camera.fov = narrow ? 55 : this.aspect < 1.3 ? 54 : 48;
    this.camera.position.set(0, narrow ? 0.62 : 0.56, narrow ? 0.45 : 0.62);
    this.camera.lookAt(0, 0.02, narrow ? -0.55 : -0.36);
    this.baseCameraQ.copy(this.camera.quaternion);
    this.camera.updateProjectionMatrix();

    const cols = narrow ? 4 : this.aspect < 1.3 ? 5 : 7;
    const spacingX = 0.19;
    const spacingZ = narrow ? 0.17 : 0.19;
    const rows = Math.ceil(this.bottles.size / cols);
    let index = 0;
    for (const bottle of this.bottles.values()) {
      const row = Math.floor(index / cols);
      const inRow = Math.min(cols, this.bottles.size - row * cols);
      const col = index % cols;
      bottle.home.set(
        (col - (inRow - 1) / 2) * spacingX + (row % 2 ? spacingX * 0.25 : 0),
        0,
        -0.3 - (rows - 1 - row) * spacingZ - (narrow ? 0.05 : 0),
      );
      if (bottle !== this.held) {
        bottle.group.position.copy(bottle.home);
        bottle.group.rotation.set(0, bottle.homeYaw, 0);
      }
      index++;
    }

    if (this.held && !this.busy) {
      const pose = this.stage === "poured" ? this.restPose() : this.holdPose();
      this.held.group.position.copy(pose.position);
      this.held.group.quaternion.copy(pose.quaternion);
      this.hand.position.copy(this.handPose(this.hand.visible).position);
    }
  }

  // 정보 카드가 오른쪽에 뜨는 넓은 화면에서는 손과 병을 왼쪽으로 비켜 둔다.
  private get offsetX() {
    return this.aspect > 1.3 ? -0.1 : 0;
  }

  private holdPose() {
    return {
      position: new THREE.Vector3(0.075 + this.offsetX, -0.115, -0.42),
      quaternion: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.35, -0.2, 0.06)),
    };
  }

  // 다 털고 난 병을 잠시 들고 있는 자세. 넓은 화면에서는 정보 카드에 가리지 않게 손 왼쪽에 둔다.
  private restPose() {
    const wide = this.aspect > 1.3;
    return {
      position: new THREE.Vector3(wide ? -0.3 : 0.1, -0.1, -0.5),
      quaternion: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.3, wide ? 0.3 : -0.3, wide ? 0.12 : -0.12)),
    };
  }

  private handPose(shown: boolean) {
    return {
      position: new THREE.Vector3(-0.045 + this.offsetX, shown ? -0.165 : -0.42, -0.4),
      quaternion: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.62, 0.12, 0.04)),
    };
  }

  // 병 입구가 손바닥 바로 위로 오도록 기울인 자세
  private pourPose(bottle: BottleObj, tilt: number) {
    const hand = this.handPose(true);
    const palmTop = new THREE.Vector3(0, PALM.b, 0).applyQuaternion(hand.quaternion).add(hand.position);
    const mouthTarget = palmTop.add(new THREE.Vector3(0.012, 0.07, 0));
    const quaternion = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.25, 0, tilt));
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(quaternion);
    return { position: mouthTarget.sub(up.multiplyScalar(bottle.height)), quaternion };
  }

  // ---------- 동작 ----------

  async pick(id: string) {
    if (this.busy || this.held?.data.id === id) return;
    const bottle = this.bottles.get(id);
    if (!bottle) return;
    this.setBusy(true);
    if (this.held) await this.putDownInternal();
    this.setHover(null);

    this.held = bottle;
    this.camera.attach(bottle.group);
    const from = bottle.group.position.clone();
    const fromQ = bottle.group.quaternion.clone();
    const to = this.holdPose();
    await this.tween(800, (t) => {
      const e = easeInOut(t);
      bottle.group.position.lerpVectors(from, to.position, e);
      bottle.group.position.y += Math.sin(Math.PI * t) * 0.04;
      bottle.group.quaternion.slerpQuaternions(fromQ, to.quaternion, e);
    });
    this.setStage("held");
    this.setBusy(false);
  }

  async openLid() {
    const bottle = this.held;
    if (this.busy || !bottle || this.lidOff) return;
    this.setBusy(true);
    const { lid } = bottle;

    // 돌려서 연다
    const startY = lid.position.y;
    await this.tween(750, (t) => {
      lid.rotation.y = -easeInOut(t) * Math.PI * 3;
      lid.position.y = startY + easeOut(t) * 0.02;
    });

    // 책상 위에 뒤집어 내려놓는다
    this.scene.attach(lid);
    this.lidOff = true;
    const from = lid.position.clone();
    const fromQ = lid.quaternion.clone();
    const lidHeight = (lid.geometry as THREE.CylinderGeometry).parameters.height;
    const to = new THREE.Vector3(from.x + 0.17, lidHeight / 2, THREE.MathUtils.clamp(from.z - 0.12, -0.1, 0.08));
    const toQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI, 0.4, 0));
    await this.tween(650, (t) => {
      const e = easeInOut(t);
      lid.position.lerpVectors(from, to, e);
      lid.position.y += Math.sin(Math.PI * t) * 0.06;
      lid.quaternion.slerpQuaternions(fromQ, toQ, e);
    });

    this.setStage("opened");
    this.setBusy(false);
  }

  async pour() {
    const bottle = this.held;
    if (this.busy || !bottle || !this.lidOff || this.stage === "poured") return;
    this.setBusy(true);

    // 손바닥을 내밀고 병을 손 위로 가져가 기울인다
    this.hand.visible = true;
    const handFrom = this.handPose(false);
    const handTo = this.handPose(true);
    this.hand.quaternion.copy(handTo.quaternion);
    const from = bottle.group.position.clone();
    const fromQ = bottle.group.quaternion.clone();
    const tilt = 2.05;
    const pose = this.pourPose(bottle, tilt);
    await Promise.all([
      this.tween(550, (t) => this.hand.position.lerpVectors(handFrom.position, handTo.position, easeOut(t))),
      this.tween(900, (t) => {
        const e = easeInOut(t);
        bottle.group.position.lerpVectors(from, pose.position, e);
        bottle.group.quaternion.slerpQuaternions(fromQ, pose.quaternion, e);
      }),
    ]);

    // 톡톡 털면서 알약을 하나씩 떨어뜨린다
    let spawned = 0;
    const shakeQ = new THREE.Quaternion();
    await this.tween(1400, (t) => {
      const shake = Math.sin(t * Math.PI * 2 * 7) * 0.08 * (1 - t * 0.5);
      shakeQ.setFromEuler(new THREE.Euler(0.25, 0, tilt + shake));
      bottle.group.quaternion.copy(shakeQ);
      while (spawned < PILL_COUNT && t >= spawned / PILL_COUNT) {
        this.spawnPill(bottle);
        spawned++;
      }
    });
    while (spawned < PILL_COUNT) {
      this.spawnPill(bottle);
      spawned++;
    }

    // 병을 세워 옆으로 비키고, 알약이 자리 잡을 때까지 기다린다
    const tiltedPos = bottle.group.position.clone();
    const tiltedQ = bottle.group.quaternion.clone();
    const rest = this.restPose();
    await this.tween(700, (t) => {
      const e = easeInOut(t);
      bottle.group.position.lerpVectors(tiltedPos, rest.position, e);
      bottle.group.quaternion.slerpQuaternions(tiltedQ, rest.quaternion, e);
    });
    for (let i = 0; i < 40 && this.pills.some((p) => !p.resting); i++) await this.tween(50, () => {});

    this.setStage("poured");
    this.setBusy(false);
  }

  async putDown() {
    if (this.busy || !this.held) return;
    this.setBusy(true);
    await this.putDownInternal();
    this.setStage("desk");
    this.setBusy(false);
  }

  private async putDownInternal() {
    const bottle = this.held;
    if (!bottle) return;

    // 알약은 병 속으로 돌아가고 손은 내려간다
    if (this.pills.length > 0 || this.hand.visible) {
      const pills = this.pills;
      const handFrom = this.hand.position.clone();
      const handTo = this.handPose(false).position;
      await this.tween(450, (t) => {
        for (const pill of pills) pill.mesh.scale.setScalar(1 - t);
        this.hand.position.lerpVectors(handFrom, handTo, easeInOut(t));
      });
      for (const pill of pills) {
        this.hand.remove(pill.mesh);
        pill.mesh.geometry.dispose();
        (pill.mesh.material as THREE.Material).dispose();
      }
      this.pills = [];
      this.hand.visible = false;
    }

    // 뚜껑을 다시 닫는다
    if (this.lidOff) {
      const { lid } = bottle;
      const from = lid.position.clone();
      const fromQ = lid.quaternion.clone();
      const target = new THREE.Vector3();
      const targetQ = new THREE.Quaternion();
      await this.tween(700, (t) => {
        const e = easeInOut(t);
        bottle.group.updateWorldMatrix(true, false);
        target.copy(bottle.lidHome).setY(bottle.lidHome.y + 0.02 * (1 - e));
        bottle.group.localToWorld(target);
        bottle.group.getWorldQuaternion(targetQ);
        lid.position.lerpVectors(from, target, e);
        lid.position.y += Math.sin(Math.PI * t) * 0.05;
        lid.quaternion.slerpQuaternions(fromQ, targetQ, e);
      });
      bottle.group.attach(lid);
      lid.position.copy(bottle.lidHome);
      lid.rotation.set(0, 0, 0);
      this.lidOff = false;
    }

    // 병을 책상 제자리에 내려놓는다
    this.scene.attach(bottle.group);
    const from = bottle.group.position.clone();
    const fromQ = bottle.group.quaternion.clone();
    const toQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, bottle.homeYaw, 0));
    await this.tween(800, (t) => {
      const e = easeInOut(t);
      bottle.group.position.lerpVectors(from, bottle.home, e);
      bottle.group.position.y += Math.sin(Math.PI * t) * 0.05;
      bottle.group.quaternion.slerpQuaternions(fromQ, toQ, e);
    });
    this.held = null;
  }

  // ---------- 알약 물리 ----------

  private spawnPill(bottle: BottleObj) {
    const { look } = bottle.data;
    const { geometry, half, rest } = pillGeometry(look.pill, look.pillColors);
    const mesh = new THREE.Mesh(geometry, pillMaterial(look.pill, look.pillColors));
    mesh.castShadow = true;
    const restQ = new THREE.Quaternion()
      .setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.random() * Math.PI * 2)
      .multiply(rest);
    const pill: PillObj = {
      mesh,
      // 손바닥 여기저기로 흩어지도록 옆으로 튀는 속도를 준다
      vel: new THREE.Vector3((Math.random() - 0.5) * 0.36, 0.05, (Math.random() - 0.5) * 0.4),
      spin: new THREE.Vector3(Math.random() * 12 - 6, Math.random() * 12 - 6, Math.random() * 12 - 6),
      half,
      resting: false,
      restQ,
    };

    if (this.reducedMotion) {
      // 동작 줄이기: 손바닥 위 제자리에 바로 놓는다
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.sqrt(Math.random()) * 0.55;
      mesh.position.set(Math.cos(angle) * radius * PALM.a, 0, Math.sin(angle) * radius * PALM.c);
      mesh.position.y = this.restHeight(mesh.position, half);
      mesh.quaternion.copy(restQ);
      pill.resting = true;
    } else {
      // 병 입구 위치를 손 좌표로 바꿔서 그곳에서 떨어뜨린다
      this.camera.updateWorldMatrix(true, true);
      const mouth = bottle.group.localToWorld(new THREE.Vector3(0, bottle.height, 0));
      mesh.position.copy(this.hand.worldToLocal(mouth));
    }
    this.hand.add(mesh);
    this.pills.push(pill);
  }

  // 손바닥 표면 높이 + 이미 놓인 알약 위에 쌓이는 높이
  private restHeight(position: THREE.Vector3, half: number) {
    const r2 = (position.x / PALM.a) ** 2 + (position.z / PALM.c) ** 2;
    let height = PALM.b * Math.sqrt(Math.max(0, 1 - r2)) + half;
    for (const other of this.pills) {
      if (!other.resting) continue;
      const dx = other.mesh.position.x - position.x;
      const dz = other.mesh.position.z - position.z;
      if (dx * dx + dz * dz < 0.014 ** 2) height = Math.max(height, other.mesh.position.y + other.half + half);
    }
    return height;
  }

  private stepPills(dt: number) {
    for (const pill of this.pills) {
      const { mesh, vel } = pill;
      if (pill.resting) {
        mesh.quaternion.slerp(pill.restQ, 1 - Math.exp(-dt * 12));
        continue;
      }
      vel.y += GRAVITY * dt;
      mesh.position.addScaledVector(vel, dt);
      mesh.rotation.x += pill.spin.x * dt;
      mesh.rotation.y += pill.spin.y * dt;
      mesh.rotation.z += pill.spin.z * dt;

      // 손바닥 밖으로 굴러가지 않도록 가장자리 안쪽에 붙잡아 둔다
      const edge = 0.72;
      const r = Math.hypot(mesh.position.x / PALM.a, mesh.position.z / PALM.c);
      if (r > edge) {
        mesh.position.x *= edge / r;
        mesh.position.z *= edge / r;
        vel.x *= -0.3;
        vel.z *= -0.3;
      }

      const floor = this.restHeight(mesh.position, pill.half);
      if (mesh.position.y <= floor) {
        mesh.position.y = floor;
        if (vel.y < -0.18) {
          vel.y *= -0.28;
          vel.x *= 0.5;
          vel.z *= 0.5;
          pill.spin.multiplyScalar(0.4);
        } else {
          pill.resting = true;
        }
      }
    }
  }

  // ---------- 입력 ----------

  private onPointerMove = (event: PointerEvent) => {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
    if (event.pointerType === "mouse") {
      this.look.targetX = this.pointer.x;
      this.look.targetY = this.pointer.y;
    }
  };

  private onPointerDown = (event: PointerEvent) => {
    this.onPointerMove(event);
    this.pointerDown = { x: event.clientX, y: event.clientY };
  };

  private onPointerUp = (event: PointerEvent) => {
    const down = this.pointerDown;
    this.pointerDown = null;
    if (!down || Math.hypot(event.clientX - down.x, event.clientY - down.y) > 8) return;
    this.onPointerMove(event);
    const hit = this.hitTest();
    if (!hit) return;
    if (this.stage === "desk") void this.pick(hit.id);
    else if (hit.id === this.held?.data.id) {
      if (this.stage === "held") void this.openLid();
      else if (this.stage === "opened") void this.pour();
    }
  };

  private onPointerLeave = () => {
    this.pointer.set(-10, -10);
    this.look.targetX = 0;
    this.look.targetY = 0;
  };

  private hitTest(): { id: string } | null {
    if (this.pointer.x < -1) return null;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const targets = [...this.bottles.values()].map((b) => b.group);
    for (const hit of this.raycaster.intersectObjects(targets, true)) {
      let object: THREE.Object3D | null = hit.object;
      while (object && !object.userData.bottleId) object = object.parent;
      if (object) return { id: object.userData.bottleId as string };
    }
    return null;
  }

  // ---------- 매 프레임 ----------

  private tick = (time: number) => {
    // 프레임이 크게 밀려도 애니메이션이 순간이동하지 않도록 한 프레임 최대 1/30초로 자른다.
    const dt = this.lastTime === null ? 0 : Math.min((time - this.lastTime) / 1000, 1 / 30);
    this.lastTime = time;

    for (const tween of [...this.tweens]) {
      tween.elapsed += dt;
      const t = tween.duration === 0 ? 1 : Math.min(1, tween.elapsed / tween.duration);
      tween.update(t);
      if (t >= 1) {
        this.tweens.splice(this.tweens.indexOf(tween), 1);
        tween.resolve();
      }
    }

    // 마우스를 따라 고개를 살짝 돌리는 느낌
    if (!this.reducedMotion) {
      this.look.x += (this.look.targetX - this.look.x) * (1 - Math.exp(-dt * 4));
      this.look.y += (this.look.targetY - this.look.y) * (1 - Math.exp(-dt * 4));
    }
    this.camera.quaternion
      .copy(this.baseCameraQ)
      .multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(this.look.y * 0.05, -this.look.x * 0.08, 0, "YXZ")));

    // 책상 위 병에 마우스를 올리면 살짝 들린다
    const hit = !this.busy && (this.stage === "desk" || this.held) ? this.hitTest() : null;
    const clickable = hit && (this.stage === "desk" || (hit.id === this.held?.data.id && this.stage !== "poured"));
    this.renderer.domElement.style.cursor = clickable ? "pointer" : "default";
    this.setHover(this.stage === "desk" && hit ? hit.id : null);
    for (const bottle of this.bottles.values()) {
      const target = bottle.data.id === this.hoverId ? 1 : 0;
      bottle.hover += (target - bottle.hover) * (1 - Math.exp(-dt * 12));
      if (bottle !== this.held) {
        bottle.group.position.y = bottle.home.y + bottle.hover * 0.025;
        bottle.group.rotation.z = bottle.hover * 0.05;
      }
      bottle.body.emissive.setScalar(bottle.hover * 0.08);
    }

    this.stepPills(dt);
    this.renderer.render(this.scene, this.camera);
  };

  private tween(ms: number, update: (t: number) => void) {
    const duration = this.reducedMotion ? 0 : ms / 1000;
    return new Promise<void>((resolve) => this.tweens.push({ elapsed: 0, duration, update, resolve }));
  }

  private setStage(stage: DeskStage) {
    this.stage = stage;
    this.callbacks.onStage(stage, this.held?.data.id ?? null);
  }

  private setBusy(busy: boolean) {
    this.busy = busy;
    this.callbacks.onBusy(busy);
  }

  private setHover(id: string | null) {
    if (id === this.hoverId) return;
    this.hoverId = id;
    this.callbacks.onHover(id);
  }

  dispose() {
    this.renderer.setAnimationLoop(null);
    this.resizeObserver.disconnect();
    const canvas = this.renderer.domElement;
    canvas.removeEventListener("pointermove", this.onPointerMove);
    canvas.removeEventListener("pointerdown", this.onPointerDown);
    canvas.removeEventListener("pointerup", this.onPointerUp);
    canvas.removeEventListener("pointerleave", this.onPointerLeave);
    this.scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      object.geometry.dispose();
      for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
        for (const value of Object.values(material)) if (value instanceof THREE.Texture) value.dispose();
        material.dispose();
      }
    });
    this.scene.environment?.dispose();
    this.pmrem.dispose();
    this.renderer.dispose();
    canvas.remove();
  }
}
