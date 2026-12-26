import * as T from "three";
import type { Stack } from "./game/catalog";

export function disposeTree(root: T.Object3D) {
  root.traverse((obj) => {
    if (
      obj instanceof T.Mesh ||
      obj instanceof T.Line ||
      obj instanceof T.Sprite
    ) {
      // Sprites share one module-level geometry inside Three.js.
      if (!(obj instanceof T.Sprite)) obj.geometry.dispose();
      obj.material.map?.dispose();
      obj.material.dispose();
    }
    if (obj instanceof T.InstancedMesh) obj.dispose();
  });
  root.clear();
}
export function cylinder(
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
  return mesh;
}
export const stackHeight = (parts: Stack) =>
  parts.reduce((n, p) => n + p.height, 0);

/** Procedural stack centred on the origin. Shared by the hangar and flight views. */
export function buildVehicle(parts: Stack) {
  const model = new T.Group();
  let y = stackHeight(parts) / 2;
  parts.forEach(({ height: h, color }, i) => {
    const mid = y - h / 2;
    if (i === 4) {
      model.add(
        cylinder(0.83, 0.57, h * 0.45, y - h * 0.225, color),
        cylinder(0.34, 0.67, h * 0.55, y - h * 0.725, "#2b3745"),
      );
    } else {
      model.add(
        cylinder(i === 0 ? 0.04 : 0.83, 0.83, h, mid, color),
        cylinder(0.84, 0.84, 0.07, y - h + 0.035, "#25374a"),
      );
      if (i === 2)
        model.add(
          cylinder(0.835, 0.835, 0.17, y - 0.25, "#1a405e"),
          cylinder(0.835, 0.835, 0.09, y - 0.43, "#21c0db"),
        );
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
          model.add(panel);
        }
    }
    y -= h;
  });
  return model;
}
