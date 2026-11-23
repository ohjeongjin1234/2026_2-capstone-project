import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import type { BottleStyle, PillShape } from "./bottle-styles";

// 1인칭 3D 영양제 책상.
// 책상 위 병을 집어(pick) → 뚜껑을 열고(openLid) → 왼손바닥에 털면(pour) 알약이 굴러 나온다.
// React와 분리된 순수 Three.js 코드이고, 상태가 바뀔 때마다 콜백으로 화면(UI)에 알린다.
// 단위는 미터. 책상 윗면이 y=0이고, 카메라는 책상 앞(+z)에 앉은 눈높이에 있다.

export type DeskStage = "desk" | "held" | "opened" | "poured" | "eaten";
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
  contact: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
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

// 부드러운 2D 값 노이즈 (0~1). 나뭇결·석고 벽 같은 자연스러운 무늬에 쓴다.
function valueNoise(seed: number) {
  const hash = (x: number, y: number) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const smooth = (t: number) => t * t * (3 - 2 * t);
  return (x: number, y: number) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const u = smooth(x - xi);
    const v = smooth(y - yi);
    const a = hash(xi, yi);
    const b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1);
    const d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
}

// 픽셀 단위로 그린 캔버스를 색 텍스처와 흑백(거칠기·요철) 텍스처로 함께 돌려준다.
function pixelTextures(
  width: number,
  height: number,
  shade: (x: number, y: number) => { rgb: [number, number, number]; height: number },
) {
  const color = document.createElement("canvas");
  const relief = document.createElement("canvas");
  color.width = relief.width = width;
  color.height = relief.height = height;
  const colorData = new ImageData(width, height);
  const reliefData = new ImageData(width, height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const { rgb, height: h } = shade(x, y);
      const i = (y * width + x) * 4;
      colorData.data[i] = rgb[0];
      colorData.data[i + 1] = rgb[1];
      colorData.data[i + 2] = rgb[2];
      colorData.data[i + 3] = 255;
      reliefData.data[i] = reliefData.data[i + 1] = reliefData.data[i + 2] = h * 255;
      reliefData.data[i + 3] = 255;
    }
  }
  color.getContext("2d")!.putImageData(colorData, 0, 0);
  relief.getContext("2d")!.putImageData(reliefData, 0, 0);
  const map = new THREE.CanvasTexture(color);
  map.colorSpace = THREE.SRGBColorSpace;
  const bump = new THREE.CanvasTexture(relief);
  bump.colorSpace = THREE.NoColorSpace;
  for (const texture of [map, bump]) {
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = 8;
  }
  return { map, bump };
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

// 오크 원목 상판. 판자마다 색과 결이 조금씩 다르고, 길게 흐르는 나뭇결과 작은 물관 자국이 있다.
function woodTextures() {
  const noise = valueNoise(11);
  const fine = valueNoise(23);
  const W = 1024;
  const H = 512;
  const PLANK = 128;
  const light = [196, 152, 106];
  const dark = [128, 84, 48];
  const textures = pixelTextures(W, H, (x, y) => {
    const plank = Math.floor(y / PLANK);
    const tone = noise(plank * 7.3, 0.5) * 0.35 - 0.1;
    const py = y + plank * 37;
    // 길게 곧게 흐르는 나뭇결: 결이 x 방향으로 뻗고 아주 완만하게만 휜다
    const warp = noise(x * 0.0025 + plank * 3, py * 0.012) * 3 + noise(x * 0.015, py * 0.08) * 0.35;
    const ring = (py * 0.16 + warp) % 1;
    const grain = Math.pow(Math.abs(ring - 0.5) * 2, 8);
    // 결을 따라 길쭉한 물관 자국과 가는 줄무늬
    const pores = fine(x * 0.05, y * 0.7) > 0.8 ? 0.18 : 0;
    const streak = fine(x * 0.004, y * 0.45) * 0.3;
    let t = THREE.MathUtils.clamp(0.25 + grain * 0.55 + streak + pores + tone, 0, 1);
    // 판자 이음매
    const seam = y % PLANK;
    if (seam < 2 || seam > PLANK - 2) t = Math.min(1, t + 0.55);
    return {
      rgb: [mix(light[0], dark[0], t), mix(light[1], dark[1], t), mix(light[2], dark[2], t)],
      height: 1 - Math.min(1, grain * 0.6 + pores + (seam < 2 || seam > PLANK - 2 ? 0.8 : 0)),
    };
  });
  for (const texture of [textures.map, textures.bump]) texture.repeat.set(1.4, 1.6);
  return textures;
}

// 은은한 석고 벽 질감
function plasterTextures() {
  const noise = valueNoise(5);
  const textures = pixelTextures(256, 256, (x, y) => {
    const n = noise(x * 0.05, y * 0.05) * 0.6 + noise(x * 0.3, y * 0.3) * 0.4;
    const v = 236 - n * 10;
    return { rgb: [v, v - 4, v - 11], height: n };
  });
  for (const texture of [textures.map, textures.bump]) texture.repeat.set(6, 3);
  return textures;
}

// 창밖 풍경: 하늘과 흐릿한 나무
function skyTexture() {
  const random = seededRandom(3);
  return canvasTexture(512, 384, (g) => {
    const sky = g.createLinearGradient(0, 0, 0, 384);
    sky.addColorStop(0, "#a9cdea");
    sky.addColorStop(0.65, "#e3eef3");
    sky.addColorStop(1, "#f4efe2");
    g.fillStyle = sky;
    g.fillRect(0, 0, 512, 384);
    g.filter = "blur(14px)";
    for (let i = 0; i < 26; i++) {
      g.fillStyle = `rgba(${70 + random() * 40}, ${120 + random() * 40}, ${70 + random() * 30}, 0.85)`;
      g.beginPath();
      g.arc(random() * 512, 300 + random() * 90, 40 + random() * 50, 0, Math.PI * 2);
      g.fill();
    }
    g.filter = "none";
  });
}

// 물건이 바닥에 닿는 곳의 부드러운 그림자(접지 그림자)
function contactShadowTexture() {
  return canvasTexture(128, 128, (g) => {
    const gradient = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, "rgba(0,0,0,1)");
    gradient.addColorStop(0.45, "rgba(0,0,0,0.55)");
    gradient.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gradient;
    g.fillRect(0, 0, 128, 128);
  });
}

// 알약 표면의 미세한 점 (분말을 눌러 만든 정제 느낌)
function speckleTexture() {
  const random = seededRandom(9);
  const texture = canvasTexture(128, 128, (g) => {
    g.fillStyle = "#808080";
    g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 900; i++) {
      const v = random() > 0.5 ? 255 : 0;
      g.fillStyle = `rgba(${v},${v},${v},${0.15 + random() * 0.25})`;
      g.fillRect(random() * 128, random() * 128, 1 + random() * 1.5, 1 + random() * 1.5);
    }
  });
  texture.colorSpace = THREE.NoColorSpace;
  return texture;
}

// 길쭉한 잎 하나. 아래(y=0)에서 위로 자라며 끝이 뾰족하고, 바깥(+z)으로 휘고 가운데 잎맥이 살짝 접힌다.
function leafGeometry(length: number, width: number, bend: number) {
  const geometry = new THREE.PlaneGeometry(1, 1, 2, 14);
  const position = geometry.getAttribute("position");
  for (let i = 0; i < position.count; i++) {
    const side = position.getX(i) * 2; // -1, 0, 1
    const t = position.getY(i) + 0.5; // 0(밑) ~ 1(끝)
    const half = (width / 2) * Math.sin(Math.PI * Math.min(1, t * 1.05)) ** 0.7;
    position.setXYZ(i, side * half, t * length, bend * length * t * t - Math.abs(side) * half * 0.35);
  }
  geometry.computeVertexNormals();
  return geometry;
}

const PILL_UNIT: Record<PillShape, string> = { capsule: "캡슐", softgel: "캡슐", tablet: "정", round: "정" };

// 병 라벨. 가운데(병 앞면)에 제품 이름, 뒤쪽에 영양 정보 표와 바코드가 있는 실제 영양제 라벨 구성.
function labelTexture(look: BottleStyle, name: string) {
  const W = 2048;
  const H = 512;
  const random = seededRandom(name.length * 31 + look.short.length);
  // 2048×512 좌표로 그리되 실제 텍스처는 65% 크기로 만든다. 병 19개의 GPU 메모리를 휴대폰에서도 감당할 수 있게.
  const SCALE = 0.65;
  return canvasTexture(W * SCALE, H * SCALE, (g) => {
    g.scale(SCALE, SCALE);
    g.fillStyle = "#fbfaf6";
    g.fillRect(0, 0, W, H);

    // 위아래 색 띠
    g.fillStyle = look.lid;
    g.fillRect(0, 0, W, 46);
    g.globalAlpha = 0.18;
    g.fillRect(0, 46, W, 10);
    g.globalAlpha = 1;
    g.fillStyle = look.lid;
    g.fillRect(0, H - 34, W, 34);

    const cx = W / 2;
    g.textAlign = "center";
    g.textBaseline = "middle";

    // 브랜드
    g.fillStyle = "#4b5a52";
    g.font = `700 34px ${FONT}`;
    g.fillText("NUTRIVIDA", cx, 98);

    // 큰 약칭
    g.fillStyle = look.lid;
    let size = 170;
    do {
      g.font = `800 ${size}px ${FONT}`;
      size -= 6;
    } while (g.measureText(look.short).width > 420 && size > 60);
    g.fillText(look.short, cx, 222);

    // 제품 이름
    g.fillStyle = "#1c2420";
    size = 56;
    do {
      g.font = `700 ${size}px ${FONT}`;
      size -= 2;
    } while (g.measureText(name).width > 560 && size > 28);
    g.fillText(name, cx, 338);

    // 건강기능식품 표시와 용량
    g.font = `600 28px ${FONT}`;
    g.fillStyle = "#6b7770";
    g.fillText(`건강기능식품  ·  60${PILL_UNIT[look.pill]}`, cx, 408);

    // 뒷면: 영양 정보 표 (가는 줄)
    const backLeft = 120;
    g.textAlign = "left";
    g.font = `700 26px ${FONT}`;
    g.fillStyle = "#2b332f";
    g.fillText("영양·기능정보", backLeft, 100);
    g.fillStyle = "#c9cec9";
    for (let row = 0; row < 7; row++) {
      const y = 140 + row * 38;
      g.fillRect(backLeft, y, 360, 2);
      g.fillStyle = "#9aa39d";
      g.fillRect(backLeft, y + 12, 120 + random() * 120, 12);
      g.fillRect(backLeft + 300, y + 12, 50, 12);
      g.fillStyle = "#c9cec9";
    }

    // 뒷면 오른쪽: 바코드
    const barX = W - 420;
    g.fillStyle = "#ffffff";
    g.fillRect(barX - 20, 150, 300, 200);
    g.fillStyle = "#111111";
    let bx = barX;
    while (bx < barX + 260) {
      const w = 2 + Math.floor(random() * 5);
      if (random() > 0.4) g.fillRect(bx, 170, w, 140);
      bx += w + 2;
    }
    g.font = `500 22px ${FONT}`;
    g.textAlign = "center";
    g.fillText("8 801234 567890", barX + 130, 330);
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
  texture.repeat.set(4, 1);
  texture.anisotropy = 8;
  return texture;
}

// 줄 노트 속지 (가는 파란 줄 + 왼쪽 빨간 여백선)
function notebookPageTexture() {
  return canvasTexture(256, 352, (g) => {
    g.fillStyle = "#fbf8f0";
    g.fillRect(0, 0, 256, 352);
    g.fillStyle = "rgba(90, 130, 190, 0.35)";
    for (let y = 40; y < 352; y += 14) g.fillRect(0, y, 256, 1);
    g.fillStyle = "rgba(200, 70, 70, 0.4)";
    g.fillRect(36, 0, 1.5, 352);
  });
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
      // 길쭉한 정제: 옆면이 살짝 볼록하고 위아래가 둥글게 솟은 모양
      geometry = tabletGeometry(0.0085, 0.0034, 0.0012);
      geometry.scale(1.6, 1, 1);
      half = 0.0029;
      break;
    case "round":
      geometry = tabletGeometry(0.0088, 0.0028, 0.0011);
      half = 0.0025;
      break;
  }
  return { geometry, half, rest };
}

// 가장자리가 깎이고 윗면이 둥근 정제 단면을 돌려 만든 형태
function tabletGeometry(radius: number, band: number, dome: number) {
  const points: THREE.Vector2[] = [];
  const bevel = radius * 0.22;
  const steps = 10;
  // 위 돔 (가운데 → 가장자리)
  for (let i = 0; i <= steps; i++) {
    const r = (i / steps) * (radius - bevel);
    const y = band / 2 + dome * (1 - (r / (radius - bevel)) ** 2);
    points.push(new THREE.Vector2(r, y));
  }
  // 깎인 모서리와 옆띠
  for (let i = 1; i <= 4; i++) {
    const a = (i / 4) * (Math.PI / 2);
    points.push(new THREE.Vector2(radius - bevel + Math.sin(a) * bevel, band / 2 - bevel * 0.4 + Math.cos(a) * bevel * 0.4));
  }
  const top = points.slice();
  const bottom = top.map((p) => new THREE.Vector2(p.x, -p.y)).reverse();
  // LatheGeometry는 아래→위 순서의 단면이어야 법선이 바깥을 향한다.
  const geometry = new THREE.LatheGeometry([...top, ...bottom].reverse(), 40);
  geometry.computeVertexNormals();
  return geometry;
}

let speckle: THREE.Texture | null = null;

function pillMaterial(shape: PillShape, colors: [string, string]) {
  if (shape === "capsule") {
    return new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.15 });
  }
  if (shape === "softgel") {
    // 젤라틴 막 안에 기름이 든 연질캡슐: 반짝이고 빛이 살짝 비친다
    return new THREE.MeshPhysicalMaterial({
      color: colors[0],
      roughness: 0.06,
      clearcoat: 1,
      clearcoatRoughness: 0.03,
      ior: 1.5,
      transparent: true,
      opacity: 0.86,
      emissive: colors[1],
      emissiveIntensity: 0.22,
      specularIntensity: 1,
    });
  }
  speckle ??= speckleTexture();
  // 분말을 눌러 만든 정제: 무광이고 표면에 미세한 점이 있다
  return new THREE.MeshPhysicalMaterial({
    color: colors[0],
    roughness: 0.78,
    bumpMap: speckle,
    bumpScale: 0.6,
    sheen: 0.3,
    sheenColor: colors[1],
  });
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
    // Neutral: 제품 사진처럼 색을 과장하지 않고 밝은 부분만 자연스럽게 눌러준다.
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 0.95;
    this.renderer.domElement.style.display = "block";
    this.renderer.domElement.style.width = "100%";
    this.renderer.domElement.style.height = "100%";
    host.appendChild(this.renderer.domElement);

    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = this.pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.5;
    this.scene.background = new THREE.Color("#e9e4dc");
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
    const hemi = new THREE.HemisphereLight("#fdf6ec", "#7a5c40", 0.7);
    this.scene.add(hemi);

    // 왼쪽 뒤 창문에서 들어오는 햇빛. 그림자 가장자리를 부드럽게 퍼뜨린다.
    const sun = new THREE.DirectionalLight("#fff0d9", 2.6);
    sun.position.set(-1.3, 1.8, -0.7);
    sun.target.position.set(0, 0, -0.2);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -1.3, right: 1.3, top: 1.3, bottom: -1.3, near: 0.5, far: 5 });
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.02;
    sun.shadow.radius = 7;
    sun.shadow.blurSamples = 16;
    this.scene.add(sun, sun.target);

    // 앉은 사람 뒤쪽에서 은은하게 채우는 빛 (그림자 없음)
    const fill = new THREE.DirectionalLight("#e8eef7", 0.45);
    fill.position.set(0.6, 1.2, 1.5);
    this.scene.add(fill);

    const plaster = plasterTextures();
    const wall = new THREE.Mesh(
      new THREE.PlaneGeometry(8, 4),
      new THREE.MeshStandardMaterial({ map: plaster.map, bumpMap: plaster.bump, bumpScale: 0.4, roughness: 0.95 }),
    );
    wall.position.set(0, 1, -1.05);
    wall.receiveShadow = true;
    this.scene.add(wall);

    // 창문 (창밖 풍경 + 창틀). 바깥 풍경은 조명 영향을 받지 않게 그대로 보여준다.
    const glass = new THREE.Mesh(
      new THREE.PlaneGeometry(0.9, 0.65),
      new THREE.MeshBasicMaterial({ map: skyTexture(), color: new THREE.Color(1.15, 1.15, 1.15) }),
    );
    glass.position.set(-0.75, 0.62, -1.04);
    this.scene.add(glass);
    const frameMaterial = new THREE.MeshStandardMaterial({ color: "#f7f5f0", roughness: 0.5 });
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

    // 책상 앞 모서리가 화면 아래에 보이지 않도록 사람 쪽(+z)으로 넉넉하게 늘린다.
    const wood = woodTextures();
    const desk = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 0.04, 1.7),
      new THREE.MeshPhysicalMaterial({
        map: wood.map,
        bumpMap: wood.bump,
        bumpScale: 0.8,
        roughness: 0.48,
        // 오일 마감한 원목처럼 은은한 윤기
        clearcoat: 0.25,
        clearcoatRoughness: 0.45,
      }),
    );
    desk.position.set(0, -0.02, -0.175);
    desk.receiveShadow = true;
    this.scene.add(desk);
  }

  private contactTexture = contactShadowTexture();

  // 물건 바닥에 까는 부드러운 접지 그림자. 햇빛 그림자만으로는 물건이 떠 보여서 더한다.
  private contactShadow(radius: number, opacity: number) {
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(radius * 2, radius * 2),
      new THREE.MeshBasicMaterial({ map: this.contactTexture, color: "#2b1a0c", transparent: true, opacity, depthWrite: false }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.0006;
    shadow.renderOrder = 1;
    return shadow;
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
    lamp.add(base, arm, head, bulb, glow, this.contactShadow(0.13, 0.5));
    lamp.position.set(-0.86, 0, -0.78);
    this.scene.add(lamp);

    // 노트와 펜
    const notebook = new THREE.Group();
    const cover = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.012, 0.32), new THREE.MeshStandardMaterial({ color: "#0e7a4c", roughness: 0.7 })));
    cover.position.y = 0.006;
    // 윗면(BoxGeometry 재질 순서 +x,-x,+y,-y,+z,-z 중 +y)에만 줄 노트 무늬를 입힌다.
    const paperEdge = new THREE.MeshStandardMaterial({ color: "#f3eee2", roughness: 0.95 });
    const paperTop = new THREE.MeshStandardMaterial({ map: notebookPageTexture(), roughness: 0.9 });
    const pages = shadowed(
      new THREE.Mesh(new THREE.BoxGeometry(0.228, 0.01, 0.31), [paperEdge, paperEdge, paperTop, paperEdge, paperEdge, paperEdge]),
    );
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
    mug.add(cup, band, tea, handle, this.contactShadow(0.07, 0.55));
    mug.position.set(0.66, 0, -0.16);
    mug.rotation.y = -0.6;
    this.scene.add(mug);

    // 화분: 테라코타 화분 + 흙 + 길쭉하게 휘어진 잎
    const plant = new THREE.Group();
    const clay = new THREE.MeshStandardMaterial({ color: "#b5643c", roughness: 0.9 });
    const pot = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.052, 0.11, 40), clay));
    pot.position.y = 0.055;
    const rim = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.072, 0.022, 40), clay));
    rim.position.y = 0.11;
    const soil = new THREE.Mesh(new THREE.CircleGeometry(0.066, 32), new THREE.MeshStandardMaterial({ color: "#3b2a1f", roughness: 1 }));
    soil.rotation.x = -Math.PI / 2;
    soil.position.y = 0.116;
    plant.add(pot, rim, soil, this.contactShadow(0.12, 0.55));

    const random = seededRandom(17);
    const leafMaterial = new THREE.MeshStandardMaterial({ color: "#3d8a4f", roughness: 0.55, side: THREE.DoubleSide });
    const leafDark = new THREE.MeshStandardMaterial({ color: "#2c6b3c", roughness: 0.6, side: THREE.DoubleSide });
    for (let i = 0; i < 11; i++) {
      const length = 0.12 + random() * 0.09;
      const leaf = shadowed(new THREE.Mesh(leafGeometry(length, 0.026 + random() * 0.01, 0.25 + random() * 0.35), i % 3 ? leafMaterial : leafDark));
      const angle = (i / 11) * Math.PI * 2 + random() * 0.4;
      leaf.position.set(Math.cos(angle) * 0.015, 0.11, Math.sin(angle) * 0.015);
      // 가운데에서 바깥쪽으로 비스듬히 뻗는다
      leaf.rotation.set(0, -angle + Math.PI / 2, 0);
      leaf.rotateX(0.12 + random() * 0.35);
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
    // 흰 병은 반무광 HDPE 플라스틱, 갈색·남색 같은 진한 병은 매끈한 PET 플라스틱 느낌을 낸다.
    const glossy = look.finish === "gloss";
    const body = new THREE.MeshPhysicalMaterial({
      color: look.body,
      roughness: glossy ? 0.12 : 0.42,
      clearcoat: glossy ? 1 : 0.15,
      clearcoatRoughness: glossy ? 0.05 : 0.5,
      sheen: glossy ? 0 : 0.25,
      sheenColor: "#ffffff",
      side: THREE.DoubleSide,
    });
    const bodyMesh = new THREE.Mesh(new THREE.LatheGeometry(profile, 64), body);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;

    // 코팅된 종이 라벨. thetaStart=π 로 두면 라벨 텍스처 가운데가 병 앞(+z)을 향한다.
    const label = new THREE.Mesh(
      new THREE.CylinderGeometry(R * 1.004, R * 1.004, H * 0.5, 72, 1, true, Math.PI, Math.PI * 2),
      new THREE.MeshPhysicalMaterial({
        map: labelTexture(look, data.name),
        roughness: 0.45,
        clearcoat: 0.35,
        clearcoatRoughness: 0.3,
      }),
    );
    label.position.y = H * 0.45;
    label.receiveShadow = true;

    // 뚜껑 아래 목에 남는 개봉 확인 링
    const ring = new THREE.Mesh(
      new THREE.CylinderGeometry(R * 0.6, R * 0.6, 0.0035, 48, 1, true),
      new THREE.MeshStandardMaterial({ color: look.lid, roughness: 0.5, side: THREE.DoubleSide }),
    );
    ring.position.y = H * 0.965;

    const lidSide = new THREE.MeshPhysicalMaterial({
      color: look.lid,
      roughness: 0.5,
      bumpMap: this.ridge,
      bumpScale: 1,
      clearcoat: 0.2,
    });
    const lidCap = new THREE.MeshPhysicalMaterial({ color: look.lid, roughness: 0.38, clearcoat: 0.3 });
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.62, R * 0.63, L, 64), [lidSide, lidCap, lidCap]);
    lid.castShadow = true;
    lid.receiveShadow = true;
    const lidHome = new THREE.Vector3(0, H + L / 2 - 0.004, 0);
    lid.position.copy(lidHome);

    group.add(bodyMesh, label, ring, lid);
    this.scene.add(group);

    // 접지 그림자는 병을 들어도 책상에 남아 있다가 흐려지도록 장면에 따로 둔다.
    const contact = this.contactShadow(R * 1.9, 0.6);
    this.scene.add(contact);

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
      contact,
    });
  }

  // 왼손. 손바닥을 위로 펴고 손가락은 앞(-z)을 향한다. 엄지는 왼쪽(-x).
  private buildHand() {
    // 피부: 덜 채도 높은 살구색 + 은은한 붉은 기(피부 속으로 빛이 스미는 느낌을 흉내) + 부드러운 윤기
    const skin = new THREE.MeshPhysicalMaterial({
      color: "#dcae92",
      roughness: 0.62,
      sheen: 0.6,
      sheenRoughness: 0.45,
      sheenColor: "#ffc9b0",
      emissive: "#6b2210",
      emissiveIntensity: 0.07,
      clearcoat: 0.06,
      clearcoatRoughness: 0.6,
    });
    const add = (geometry: THREE.BufferGeometry, setup: (mesh: THREE.Mesh) => void, parent: THREE.Object3D = this.hand) => {
      const mesh = new THREE.Mesh(geometry, skin);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      setup(mesh);
      parent.add(mesh);
      return mesh;
    };

    add(new THREE.SphereGeometry(1, 40, 24), (m) => m.scale.set(PALM.a, PALM.b, PALM.c));
    // 검지~새끼. 굵기와 길이가 조금씩 다르고, 살짝 부채꼴로 벌어진다. 손가락은 앞뒤로 약간 납작하다.
    const fingers = [
      { x: -0.045, length: 0.047, radius: 0.0112, splay: 0.08 },
      { x: -0.015, length: 0.055, radius: 0.0116, splay: 0.02 },
      { x: 0.015, length: 0.051, radius: 0.011, splay: -0.04 },
      { x: 0.043, length: 0.038, radius: 0.0095, splay: -0.12 },
    ];
    for (const finger of fingers) {
      add(new THREE.CapsuleGeometry(finger.radius, finger.length, 8, 16), (m) => {
        m.rotation.set(-Math.PI / 2 + 0.35, 0, finger.splay);
        m.scale.set(1, 1, 0.86);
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
    // 휴대폰에서는 뒷줄 계단이 위쪽 안내 말풍선에 가리지 않게 시선을 조금 올린다.
    this.camera.lookAt(0, narrow ? 0.1 : 0.02, narrow ? -0.55 : -0.36);
    this.baseCameraQ.copy(this.camera.quaternion);
    this.camera.updateProjectionMatrix();

    const cols = narrow ? 4 : this.aspect < 1.3 ? 5 : 7;
    const spacingX = 0.19;
    const spacingZ = narrow ? 0.17 : 0.19;
    const rows = Math.ceil(this.bottles.size / cols);
    // 뒷줄일수록 한 칸씩 높은 계단 받침에 올려 앞 병에 라벨이 가리지 않게 한다. 줄이 많으면 칸을 낮춘다.
    const stepHeight = rows <= 3 ? 0.1 : 0.07;
    const rowZ = (row: number) => -0.3 - (rows - 1 - row) * spacingZ - (narrow ? 0.05 : 0);
    const rowX = (row: number) => (row % 2 ? spacingX * 0.25 : 0);
    this.buildSteps(rows, cols, spacingX, spacingZ, stepHeight, rowZ, rowX);
    let index = 0;
    for (const bottle of this.bottles.values()) {
      const row = Math.floor(index / cols);
      const inRow = Math.min(cols, this.bottles.size - row * cols);
      const col = index % cols;
      bottle.home.set((col - (inRow - 1) / 2) * spacingX + rowX(row), (rows - 1 - row) * stepHeight, rowZ(row));
      bottle.contact.position.set(bottle.home.x, bottle.home.y + 0.0006, bottle.home.z);
      if (bottle !== this.held) {
        bottle.group.position.copy(bottle.home);
        bottle.group.rotation.set(0, bottle.homeYaw, 0);
      }
      index++;
    }

    if (this.held && !this.busy) {
      const pose = this.stage === "poured" || this.stage === "eaten" ? this.restPose() : this.holdPose();
      this.held.group.position.copy(pose.position);
      this.held.group.quaternion.copy(pose.quaternion);
      this.hand.position.copy(this.handPose(this.hand.visible).position);
    }
  }

  // 병을 올려 두는 나무 계단 받침. 화면 비율에 따라 줄 수가 바뀌므로 resize 때마다 다시 만든다.
  private steps = new THREE.Group();
  private stepMaterial = new THREE.MeshStandardMaterial({ color: "#efe6d6", roughness: 0.7 });

  private buildSteps(
    rows: number,
    cols: number,
    spacingX: number,
    spacingZ: number,
    stepHeight: number,
    rowZ: (row: number) => number,
    rowX: (row: number) => number,
  ) {
    for (const child of this.steps.children) (child as THREE.Mesh).geometry.dispose();
    this.steps.clear();
    if (!this.steps.parent) this.scene.add(this.steps);
    // 맨 앞줄은 책상 위에 바로 두고, 그 뒤 줄마다 한 칸씩 높아진다.
    for (let row = 0; row < rows - 1; row++) {
      const height = (rows - 1 - row) * stepHeight;
      const inRow = Math.min(cols, this.bottles.size - row * cols);
      const width = inRow * spacingX + 0.08;
      const step = new THREE.Mesh(new THREE.BoxGeometry(width, height, spacingZ), this.stepMaterial);
      step.position.set(rowX(row), height / 2, rowZ(row));
      step.castShadow = true;
      step.receiveShadow = true;
      this.steps.add(step);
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

  // 손바닥의 알약을 입으로 가져가 먹는다. 손이 화면 앞쪽(카메라 = 눈 바로 아래 입)으로 올라온 뒤 알약이 사라진다.
  async eat() {
    if (this.busy || this.stage !== "poured" || this.pills.length === 0) return;
    this.setBusy(true);

    const from = this.hand.position.clone();
    const fromQ = this.hand.quaternion.clone();
    const mouth = new THREE.Vector3(0.01, -0.075, -0.17);
    const mouthQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(1.15, 0.05, 0.02));
    await this.tween(750, (t) => {
      const e = easeInOut(t);
      this.hand.position.lerpVectors(from, mouth, e);
      this.hand.quaternion.slerpQuaternions(fromQ, mouthQ, e);
    });

    // 꿀꺽: 알약이 작아지며 사라진다
    const pills = this.pills;
    await this.tween(350, (t) => {
      for (const pill of pills) pill.mesh.scale.setScalar(1 - easeInOut(t));
    });
    this.clearPills();

    const downFrom = this.hand.position.clone();
    const down = this.handPose(false);
    await this.tween(550, (t) => {
      const e = easeInOut(t);
      this.hand.position.lerpVectors(downFrom, down.position, e);
      this.hand.quaternion.slerpQuaternions(mouthQ, down.quaternion, e);
    });
    this.hand.visible = false;

    this.setStage("eaten");
    this.setBusy(false);
  }

  private clearPills() {
    for (const pill of this.pills) {
      this.hand.remove(pill.mesh);
      pill.mesh.geometry.dispose();
      (pill.mesh.material as THREE.Material).dispose();
    }
    this.pills = [];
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
      this.clearPills();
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
    const clickable =
      hit &&
      (this.stage === "desk" ||
        (hit.id === this.held?.data.id && (this.stage === "held" || this.stage === "opened")));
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

      // 병이 책상에서 떨어질수록 접지 그림자가 옅어지고 넓게 퍼진다.
      const lift = bottle === this.held ? 1 : Math.min(1, Math.max(0, bottle.group.position.y - bottle.home.y) / 0.06);
      const contact = bottle.contact;
      const targetOpacity = 0.6 * (1 - lift);
      contact.material.opacity += (targetOpacity - contact.material.opacity) * (1 - Math.exp(-dt * 10));
      contact.scale.setScalar(1 + lift * 0.4);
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
