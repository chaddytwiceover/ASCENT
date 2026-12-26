import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { Stack } from "./game/catalog";

export function createHangar(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("webgl2", { antialias: true, alpha: true });
  if (!context) throw Error("WebGL unavailable");
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(6, 2, 17);
  const controls = new OrbitControls(camera, canvas);
  controls.listenToKeyEvents(canvas);
  controls.minDistance = 5;
  controls.maxDistance = 30;
  const key = new T.DirectionalLight(0xfff4df, 3);
  key.position.set(-5, 7, 5);
  scene.add(key, new T.HemisphereLight(0xeefaff, 0x97b1d1, 1.9));
  const model = new T.Group();
  scene.add(model);
  const grid = new T.GridHelper(60, 50, 0x738b9d, 0x99aebd);
  grid.position.y = -5.3;
  scene.add(grid);
  function draw() {
    renderer.render(scene, camera);
  }
  controls.addEventListener("change", draw);
  const resize = new ResizeObserver(() => {
    if (!canvas.clientHeight) return;
    camera.aspect = canvas.clientWidth / canvas.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    draw();
  });
  resize.observe(canvas);
  function clear() {
    model.traverse((obj) => {
      if (obj instanceof T.Mesh) {
        obj.geometry.dispose();
        obj.material.dispose();
      }
    });
    model.clear();
  }
  function update(parts: Stack) {
    clear();
    function cylinder(
      top: number,
      base: number,
      h: number,
      y: number,
      color: string,
    ) {
      const mesh = new T.Mesh(
        new T.CylinderGeometry(top, base, h, 64),
        new T.MeshStandardMaterial({ color, metalness: 0.24, roughness: 0.39 }),
      );
      mesh.position.y = y;
      model.add(mesh);
      return mesh;
    }
    let y = parts.reduce((n, p) => n + p.height, 0) / 2;
    grid.position.y = -y - 0.28;
    cylinder(1.85, 2, 0.22, -y - 0.16, "#374957");
    cylinder(1.86, 1.86, 0.05, -y - 0.025, "#1bbecf");
    parts.forEach(({ height: h, color }, i) => {
      const mid = y - h / 2;
      if (i === 4) {
        cylinder(0.83, 0.57, h * 0.45, y - h * 0.225, color);
        cylinder(0.34, 0.67, h * 0.55, y - h * 0.725, "#2b3745");
      } else {
        cylinder(i === 0 ? 0.04 : 0.83, 0.83, h, mid, color);
        cylinder(0.84, 0.84, 0.07, y - h + 0.035, "#25374a");
        if (i === 2) {
          cylinder(0.835, 0.835, 0.17, y - 0.25, "#1a405e");
          cylinder(0.835, 0.835, 0.09, y - 0.43, "#21c0db");
        }
        if (i === 1 || i === 3)
          for (let j = 0; j < 12; j++) {
            const a = (j * Math.PI) / 6;
            const panel = cylinder(
              0.053,
              0.053,
              h * 0.56,
              mid,
              i === 1 ? "#76ecff" : "#c2d0da",
            );
            panel.position.set(0.83 * Math.sin(a), mid, 0.83 * Math.cos(a));
          }
      }
      y -= h;
    });
    draw();
  }
  return {
    update,
    reset: () => controls.reset(),
    zoom: (factor: number) => {
      const delta = camera.position.clone().sub(controls.target);
      camera.position.copy(controls.target).addScaledVector(delta, factor);
      controls.update();
    },
    dispose() {
      resize.disconnect();
      controls.dispose();
      clear();
      grid.dispose();
      renderer.dispose();
    },
  };
}
