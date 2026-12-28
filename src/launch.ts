import * as T from "three";
import type { Stack } from "./game/catalog";
import {
  buildVehicle,
  cylinder,
  disposeTree,
  pixelRatio,
  stackHeight,
} from "./vehicle";

export type Camera = "pad" | "chase" | "onboard";
type Frame = {
  height: number;
  time: number;
  lit: boolean;
  /** The recovery chute is open. */
  chute?: boolean;
  mode: Camera;
  call?: number;
};
const deck = 1.2;
const rulerTop = 700;
const horizon = 0xd5e9df;
const padAngle = 0.32;

function noise(i: number) {
  const n = Math.sin(i * 78.233 + 43) * 43758.545;
  return n - Math.floor(n);
}
function box(w: number, h: number, d: number, color: string) {
  return new T.Mesh(
    new T.BoxGeometry(w, h, d),
    new T.MeshStandardMaterial({ color, roughness: 0.8 }),
  );
}
function label(text: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 64;
  const pen = canvas.getContext("2d")!;
  pen.font = "bold 44px monospace";
  pen.textBaseline = "middle";
  pen.lineWidth = 8;
  pen.strokeStyle = "#14222b";
  pen.strokeText(text, 8, 34);
  pen.fillStyle = "#ffffff";
  pen.fillText(text, 8, 34);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  const sprite = new T.Sprite(new T.SpriteMaterial({ map, fog: false }));
  sprite.scale.set(8, 2, 1);
  return sprite;
}
/** Marks true metres above the pad, so distance travelled can be read off. */
function ruler() {
  const group = new T.Group();
  const mast = box(0.18, rulerTop, 0.18, "#f7faf8");
  mast.position.y = rulerTop / 2;
  group.add(mast);
  for (let h = 0; h <= rulerTop; h += 10) {
    const major = h % 50 === 0;
    const tick = box(
      major ? 2.4 : 1.2,
      0.16,
      0.16,
      major ? "#14222b" : "#f7faf8",
    );
    tick.position.set(major ? 1.2 : 0.6, h, 0);
    group.add(tick);
    const mark = label(h + " m");
    mark.position.set(major ? 6.6 : 5.4, h, 0);
    group.add(mark);
  }
  return group;
}
function sky() {
  const geometry = new T.SphereGeometry(9000, 32, 32);
  const low = new T.Color(horizon),
    mid = new T.Color(0x7fb8be),
    high = new T.Color(0x3f8b98);
  const at = geometry.attributes.position;
  const colors: number[] = [];
  for (let i = 0; i < at.count; i++) {
    const y = Math.max(0, at.getY(i) / 9000);
    const c =
      y < 0.25
        ? low.clone().lerp(mid, y / 0.25)
        : mid.clone().lerp(high, (y - 0.25) / 0.75);
    colors.push(c.r, c.g, c.b);
  }
  geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  return new T.Mesh(
    geometry,
    new T.MeshBasicMaterial({
      vertexColors: true,
      side: T.BackSide,
      fog: false,
      depthWrite: false,
    }),
  );
}
function site() {
  const group = new T.Group();
  const ground = new T.Mesh(
    new T.CircleGeometry(8800, 64),
    new T.MeshStandardMaterial({ color: "#639f8e", roughness: 1 }),
  );
  ground.rotation.x = -Math.PI / 2;
  const apron = cylinder(24, 24, 0.3, 0.15, "#c3d0cb");
  const pad = cylinder(4.5, 5.4, deck, deck / 2, "#4a5a63");
  const ring = cylinder(4.3, 4.3, 0.04, deck, "#f7faf8");
  const plate = cylinder(3.9, 3.9, 0.06, deck, "#14222b");
  const road = box(9, 0.2, 700, "#93a8a4");
  road.position.set(0, 0.1, -370);
  group.add(ground, apron, pad, ring, plate, road);

  const tower = new T.Group();
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      const leg = box(0.25, 17, 0.25, "#a84a2a");
      leg.position.set(x, 8.5, z);
      tower.add(leg);
    }
  for (let y = 1; y <= 17; y += 2) {
    const floor = box(2.4, 0.16, 2.4, "#8a3b20");
    floor.position.y = y;
    tower.add(floor);
  }
  tower.position.set(-6.8, 0, -2);
  group.add(tower);

  const place = new T.Matrix4();
  const hills = new T.InstancedMesh(
    new T.ConeGeometry(1, 1, 7),
    new T.MeshStandardMaterial({ color: "#3a7a6b", flatShading: true }),
    70,
  );
  for (let i = 0; i < hills.count; i++) {
    const a = (i / hills.count) * Math.PI * 2,
      far = 2300 + noise(i) * 1700,
      wide = 330 + noise(i + 90) * 420,
      tall = 110 + noise(i + 200) * 260;
    place.makeScale(wide, tall, wide);
    place.setPosition(Math.sin(a) * far, tall / 2 - 5, Math.cos(a) * far);
    hills.setMatrixAt(i, place);
  }
  const buildings = new T.InstancedMesh(
    new T.BoxGeometry(1, 1, 1),
    new T.MeshStandardMaterial({ color: "#dde4e0", roughness: 0.9 }),
    90,
  );
  for (let i = 0; i < buildings.count; i++) {
    const a = noise(i + 11) * Math.PI * 2,
      // Keep the pad camera's line of sight clear.
      near = Math.abs(a - padAngle) < 0.4,
      far = (near ? 900 : 130) + noise(i + 400) * 620,
      tall = 5 + noise(i + 700) * 14;
    place.makeScale(10 + noise(i + 50) * 26, tall, 10 + noise(i + 70) * 26);
    place.setPosition(Math.sin(a) * far, tall / 2, Math.cos(a) * far);
    buildings.setMatrixAt(i, place);
  }
  hills.frustumCulled = buildings.frustumCulled = false;
  group.add(hills, buildings);
  return group;
}

/** Draws the launch site. Altitude and time always come from the simulator. */
export function createLaunch(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("webgl2", { antialias: true });
  if (!context) throw Error("WebGL unavailable");
  const renderer = new T.WebGLRenderer({ canvas, context });
  renderer.setPixelRatio(pixelRatio());
  const scene = new T.Scene();
  scene.fog = new T.Fog(horizon, 700, 8000);
  const camera = new T.PerspectiveCamera(45, 1, 0.3, 20000);
  const sun = new T.DirectionalLight(0xfff6e8, 2.6);
  sun.position.set(-5, 6, 7);
  scene.add(sun, new T.HemisphereLight(0xe8f6f8, 0x7f9d92, 1.9));
  const dome = sky(),
    scale = ruler();
  scale.position.set(7, deck, -3);
  scene.add(dome, site(), scale);

  const vehicle = new T.Group();
  scene.add(vehicle);
  const flame = new T.Group();
  for (const [r, h, color, opacity] of [
    [0.62, 5.5, 0xff7a2a, 0.55],
    [0.36, 3.4, 0xfff0b0, 0.95],
  ]) {
    const cone = new T.Mesh(
      new T.ConeGeometry(r, h, 24, 1, true),
      new T.MeshBasicMaterial({
        color,
        opacity,
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        fog: false,
      }),
    );
    cone.rotation.x = Math.PI;
    cone.position.y = -h / 2;
    flame.add(cone);
  }
  scene.add(flame);
  // Recovery chute: a striped canopy on four lines, opened at the peak.
  const chute = new T.Group();
  const canopy = new T.Mesh(
    new T.SphereGeometry(3.6, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2.6),
    new T.MeshStandardMaterial({
      color: "#f7faf8",
      side: T.DoubleSide,
      roughness: 0.9,
    }),
  );
  canopy.scale.y = 0.55;
  canopy.position.y = 7;
  const band = new T.Mesh(
    new T.CylinderGeometry(2.9, 3.15, 0.5, 24, 1, true),
    new T.MeshStandardMaterial({ color: "#a0148c", side: T.DoubleSide }),
  );
  band.position.y = 7.5;
  chute.add(canopy, band);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const end = new T.Vector3(Math.cos(a) * 3, 7.3, Math.sin(a) * 3);
    const line = new T.Line(
      new T.BufferGeometry().setFromPoints([new T.Vector3(0, 0, 0), end]),
      new T.LineBasicMaterial({ color: "#2a3a3f" }),
    );
    chute.add(line);
  }
  chute.visible = false;
  scene.add(chute);
  const fog = scene.fog;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Exhaust rolling off the deck, which shows the engine burning on the pad.
  const steam = Array.from({ length: 26 }, (_, i) => {
    const puff = new T.Mesh(
      new T.IcosahedronGeometry(1, 2),
      new T.MeshStandardMaterial({
        color: i % 4 ? "#f7faf8" : "#ffd9a0",
        transparent: true,
        roughness: 1,
      }),
    );
    scene.add(puff);
    return puff;
  });

  // The player's called altitude, as a line across the sky behind the vehicle.
  const callLine = new T.Group();
  for (const [color, y, h] of [
    [0xa0148c, 0, 1],
    [0xffffff, 0.7, 0.4],
  ]) {
    const bar = new T.Mesh(
      new T.PlaneGeometry(6000, h),
      new T.MeshBasicMaterial({ color, side: T.DoubleSide, fog: false }),
    );
    bar.position.y = y;
    callLine.add(bar);
  }
  callLine.visible = false;
  scene.add(callLine);
  let size = 1;
  let last: Frame = { height: 0, time: 0, lit: false, mode: "pad" };
  function draw(next = last) {
    last = next;
    const base = deck + next.height,
      mid = base + size / 2;
    vehicle.position.y = mid;
    chute.visible = !!next.chute;
    chute.position.y = base + size;
    // High flights would vanish into the haze, so it follows the climb.
    fog.near = 700 + next.height;
    fog.far = 8000 + next.height * 2;
    flame.visible = next.lit;
    flame.position.y = base + 0.05;
    // Flicker depends on simulation time, so a paused run is a frozen frame.
    flame.scale.y = 0.92 + 0.08 * Math.sin(next.time * 47);
    const thick = Math.max(0, 1 - next.height / 60);
    steam.forEach((puff, i) => {
      puff.visible = next.lit && thick > 0 && next.time > 0;
      const age = (next.time * 0.45 + i * 0.382) % 1;
      const angle = i * 2.399;
      const out = 1.6 + age * 7;
      puff.position.set(
        Math.cos(angle) * out,
        deck + 0.2 + age * 1.3,
        Math.sin(angle) * out,
      );
      puff.scale.setScalar((0.4 + age * 1.3) * Math.min(1, next.time * 2));
      puff.material.opacity = 0.85 * thick * (1 - age);
    });
    // The pad camera backs away and zooms as the vehicle climbs, which keeps
    // the vehicle side-on and the same size.
    const back = 28 + next.height;
    const range = Math.hypot(back, mid - 3);
    const fov =
      next.mode === "pad" ? (Math.atan(12 / range) * 360) / Math.PI : 45;
    if (camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    if (next.mode === "pad") {
      camera.position.set(
        Math.sin(padAngle) * back,
        3,
        Math.cos(padAngle) * back,
      );
      camera.lookAt(0, mid + 1, 0);
    } else if (next.mode === "chase") {
      camera.position.set(13, mid + 5, 21);
      camera.lookAt(1.5, mid - 0.5, 0);
    } else {
      camera.position.set(1.7, base + size * 0.72, 1.7);
      camera.lookAt(-0.3, base - 9, -1.6);
    }
    const shake = next.lit && !calm ? Math.max(0, 1 - next.height / 120) : 0;
    if (shake) {
      // Follows simulation time, so a paused run holds still.
      const turn = ((camera.fov * Math.PI) / 180) * 0.005 * shake;
      camera.rotateX(turn * Math.sin(next.time * 71));
      camera.rotateY(turn * Math.sin(next.time * 53 + 1));
    }
    callLine.visible = next.call !== undefined;
    if (next.call !== undefined) {
      // Kept behind the vehicle, facing the camera and about 5 pixels thick.
      const away = new T.Vector3(camera.position.x, 0, camera.position.z)
        .normalize()
        .multiplyScalar(-3);
      callLine.position.set(away.x, deck + next.call, away.z);
      callLine.rotation.y = Math.atan2(-away.x, -away.z);
      const distance = camera.position.distanceTo(callLine.position);
      const tall = 2 * distance * Math.tan((camera.fov * Math.PI) / 360);
      callLine.scale.y = (6 * tall) / Math.max(1, canvas.clientHeight);
    }
    dome.position.copy(camera.position);
    // Lets browser tests compare the drawn vehicle with the telemetry.
    canvas.dataset.altitude = (vehicle.position.y - size / 2 - deck).toFixed(2);
    if (canvas.clientHeight) renderer.render(scene, camera);
  }
  const resize = new ResizeObserver(() => {
    if (!canvas.clientHeight) return;
    camera.aspect = canvas.clientWidth / canvas.clientHeight;
    // The altitude scale covers the right edge, most of all on tall screens.
    const { clientWidth: w, clientHeight: h } = canvas;
    camera.setViewOffset(w, h, w * (w < h ? 0.16 : 0.05), 0, w, h);
    camera.updateProjectionMatrix();
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    draw();
  });
  resize.observe(canvas);
  return {
    draw,
    setVehicle(parts: Stack, rank: number) {
      disposeTree(vehicle);
      size = stackHeight(parts);
      vehicle.add(buildVehicle(parts, rank));
      draw();
    },
    dispose() {
      resize.disconnect();
      disposeTree(scene);
      renderer.dispose();
    },
  };
}
