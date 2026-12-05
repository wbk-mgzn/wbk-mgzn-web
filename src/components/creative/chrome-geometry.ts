import { BufferGeometry, Float32BufferAttribute, Vector3 } from 'three';

const turn = Math.PI * 2;

function spine(t: number, inner: boolean) {
  const phase = inner ? t + 0.62 : t;
  const radius =
    1.24 + 0.39 * Math.cos(phase * 3 + 0.2) + 0.09 * Math.sin(phase * 5);
  const scale = inner ? 0.66 : 1;
  return new Vector3(
    scale * radius * Math.cos(phase),
    scale * radius * Math.sin(phase) * 1.05,
    scale * (0.53 * Math.sin(phase * 2 + 0.35) + 0.16 * Math.cos(phase * 3)) +
      (inner ? 0.22 : 0),
  );
}

export function foldedRibbon(inner = false) {
  const length = 176;
  const sides = 26;
  const positions: number[] = [];
  const indices: number[] = [];
  const axis = new Vector3(0, 0, 1);

  for (let step = 0; step < length; step++) {
    const t = (step / length) * turn;
    const center = spine(t, inner);
    const tangent = spine(t + 0.001, inner)
      .sub(center)
      .normalize();
    const across = axis.clone().cross(tangent).normalize();
    const up = tangent.clone().cross(across).normalize();
    const twist = t * (inner ? -2 : 2) + 0.56 * Math.sin(t * 3 + 0.4);
    across.applyAxisAngle(tangent, twist);
    up.applyAxisAngle(tangent, twist);
    const width = (inner ? 0.23 : 0.43) + 0.09 * Math.sin(t * 3 - 0.8);
    for (let side = 0; side < sides; side++) {
      const angle = (side / sides) * turn;
      const edge = Math.cos(angle);
      const vertical = Math.sin(angle);
      const point = center
        .clone()
        .addScaledVector(across, edge * width)
        .addScaledVector(up, 0.085 * vertical + 0.11 * edge * edge);
      positions.push(point.x, point.y, point.z);
      const a = step * sides + side;
      const b = step * sides + ((side + 1) % sides);
      const c = ((step + 1) % length) * sides + side;
      const d = ((step + 1) % length) * sides + ((side + 1) % sides);
      indices.push(a, c, b, b, c, d);
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  // Reserve room for the shader deformation during frustum culling.
  geometry.computeBoundingSphere();
  if (geometry.boundingSphere) geometry.boundingSphere.radius += 0.16;
  return geometry;
}
