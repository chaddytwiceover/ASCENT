import * as T from "three";
import type { Stack } from "./game/catalog";

/** Phones draw fewer pixels to save battery and heat. */
export const pixelRatio = () =>
  Math.min(devicePixelRatio, matchMedia("(pointer: coarse)").matches ? 1.5 : 2);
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
    new T.MeshStandardMaterial({ color, metalness: 0.1, roughness: 0.5 }),
  );
  mesh.position.y = y;
  return mesh;
}
function nose(h: number, y: number, color: string) {
  const curve = Array.from({ length: 17 }, (_, i) => {
    const up = i / 16;
    return new T.Vector2(
      0.83 * Math.sqrt(Math.max(0, 1 - Math.max(0, (up - 0.25) / 0.75) ** 2)),
      (up - 0.5) * h,
    );
  });
  const mesh = new T.Mesh(
    new T.LatheGeometry(curve, 48),
    new T.MeshStandardMaterial({ color, metalness: 0.1, roughness: 0.5 }),
  );
  mesh.position.y = y;
  return mesh;
}
export const stackHeight = (parts: Stack) =>
  parts.reduce((n, p) => n + p.height, 0);

/** The tracking band as paint: split blocks around the hull, one row lit. */
function liveryMap(rank: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 80;
  canvas.height = 50;
  const pen = canvas.getContext("2d")!;
  for (let row = 0; row < 5; row++)
    for (let col = 0; col < 8; col++) {
      const lit = 4 - row === rank;
      pen.fillStyle = lit ? "#a0148c" : (row + col) % 2 ? "#ffffff" : "#14222b";
      pen.fillRect(col * 10, row * 10, 10, 10);
    }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.magFilter = T.NearestFilter;
  return map;
}
/** Procedural stack centred on the origin. Shared by the hangar and flight views. */
export function buildVehicle(parts: Stack, rank: number) {
  const model = new T.Group();
  let y = stackHeight(parts) / 2;
  parts.forEach(({ height: h, color }, i) => {
    const mid = y - h / 2;
    if (i === 4) {
      model.add(
        cylinder(0.83, 0.57, h * 0.45, y - h * 0.225, color),
        cylinder(0.34, 0.67, h * 0.55, y - h * 0.725, "#3a464e"),
      );
    } else {
      model.add(
        i === 0 ? nose(h, mid, color) : cylinder(0.83, 0.83, h, mid, color),
        cylinder(0.84, 0.84, 0.07, y - h + 0.035, "#14222b"),
      );
      if (i === 2) {
        const paint = cylinder(0.837, 0.837, h * 0.64, mid, "#ffffff");
        paint.material.map = liveryMap(rank);
        model.add(paint);
      }
      if (i === 1 || i === 3)
        for (let j = 0; j < 12; j++) {
          const a = (j * Math.PI) / 6;
          const panel = cylinder(
            0.053,
            0.053,
            h * 0.56,
            mid,
            i === 1 ? "#14222b" : "#dfe9e6",
          );
          panel.position.set(0.83 * Math.sin(a), mid, 0.83 * Math.cos(a));
          model.add(panel);
        }
    }
    y -= h;
  });
  return model;
}
