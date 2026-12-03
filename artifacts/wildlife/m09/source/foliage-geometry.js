import * as THREE from "three";

// Curved texture-bearing sprays remain a real-time approximation: these are
// not separately modelled leaves or recovered botanical geometry.
export function curvedSprayGeometry(spruce = false) {
  const geometry = new THREE.PlaneGeometry(
    1,
    1,
    spruce ? 3 : 4,
    spruce ? 6 : 4,
  );
  const p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i);
    p.setZ(
      i,
      0.1 * Math.cos(Math.PI * x) * Math.cos(Math.PI * y) +
        0.035 * x * Math.sin(2 * Math.PI * y),
    );
  }
  geometry.computeVertexNormals();
  return geometry;
}

export function foldFernGeometry(geometry) {
  const p = geometry.attributes.position,
    uv = geometry.attributes.uv;
  for (let i = 0; i < p.count; i++)
    p.setZ(
      i,
      p.getZ(i) + 0.13 * Math.abs(p.getX(i)) * Math.sin(Math.PI * uv.getY(i)),
    );
  geometry.computeVertexNormals();
  return geometry;
}
