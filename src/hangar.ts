import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { Stack } from "./game/catalog";
import { buildVehicle, cylinder, disposeTree, stackHeight } from "./vehicle";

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
  function update(parts: Stack) {
    disposeTree(model);
    const base = -stackHeight(parts) / 2;
    grid.position.y = base - 0.28;
    model.add(
      cylinder(1.85, 2, 0.22, base - 0.16, "#374957"),
      cylinder(1.86, 1.86, 0.05, base - 0.025, "#1bbecf"),
      buildVehicle(parts),
    );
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
      disposeTree(model);
      grid.dispose();
      renderer.dispose();
    },
  };
}
