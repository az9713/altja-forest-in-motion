import assert from "node:assert/strict";
import { PerspectiveCamera, Vector3 } from "three";
import {
  previewCameraPose,
  positionPreviewListener,
} from "../src/preview-camera.js";
import { WILDLIFE } from "../src/wildlife-state.js";
const near = (a, b) =>
  assert(new Vector3(...a).distanceTo(new Vector3(...b)) < 1e-11);
for (const duration of [12, 40]) {
  near(previewCameraPose(0, duration).position, [0.4, 3.56, 14.4]);
  near(previewCameraPose(duration / 2, duration).position, [0.7, 3.51, 13.5]);
  near(previewCameraPose(duration, duration).position, [1, 3.46, 12.6]);
  near(
    previewCameraPose(-1, duration).position,
    previewCameraPose(0, duration).position,
  );
  near(
    previewCameraPose(duration + 1, duration).position,
    previewCameraPose(duration, duration).position,
  );
  for (const end of [0, duration]) {
    const h = 1e-4,
      inside = end === 0 ? h : duration - h;
    const speed =
      new Vector3(...previewCameraPose(end, duration).position).distanceTo(
        new Vector3(...previewCameraPose(inside, duration).position),
      ) / h;
    assert(speed < 1e-5, "No endpoint velocity snap");
  }
  const camera = new PerspectiveCamera();
  for (let i = 0; i <= 400; i++) {
    positionPreviewListener(camera, (duration * i) / 400, duration);
    const e = camera.matrixWorld.elements;
    near(
      [e[0], e[1], e[2]],
      [...new Vector3(e[0], e[1], e[2]).normalize().toArray()],
    );
    const forward = new Vector3(0, 2.4, -13).sub(camera.position).normalize();
    assert(Math.abs(forward.dot(new Vector3(e[0], e[1], e[2]))) < 1e-12);
    for (const actor of WILDLIFE) {
      const pan =
        (actor.x - camera.position.x) * e[0] +
        (actor.z - camera.position.z) * e[2];
      assert(
        actor.species === "deer" ? pan < 0 : pan > 0,
        "Bank pan must not reverse",
      );
    }
  }
}
assert.throws(() => previewCameraPose(0, 0), RangeError);
assert.throws(() => previewCameraPose(NaN, 12), RangeError);
console.log(
  "Preview path endpoints, endpoint speed, listener basis and left/right bank orientation verified.",
);
