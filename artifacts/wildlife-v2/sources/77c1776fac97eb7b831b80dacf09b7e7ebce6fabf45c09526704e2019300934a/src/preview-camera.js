// One authored path for rendered frames and the offline sound observer.
export function previewCameraPose(seconds, duration = 12) {
  if (!Number.isFinite(seconds) || !Number.isFinite(duration) || duration <= 0)
    throw new RangeError(
      "Preview camera requires finite time and positive duration",
    );
  const u = Math.max(0, Math.min(1, seconds / duration));
  const eased = u * u * (3 - 2 * u);
  return {
    position: [0.4 + 0.6 * eased, 3.56 - 0.1 * eased, 14.4 - 1.8 * eased],
    target: [0, 2.4, -13],
  };
}

// Use a PerspectiveCamera: ordinary Object3D.lookAt points its +Z toward the
// target, while a camera looks along -Z. A generic object would reverse pan.
export function positionPreviewListener(camera, seconds, duration) {
  const pose = previewCameraPose(seconds, duration);
  camera.position.set(...pose.position);
  camera.lookAt(...pose.target);
  camera.updateMatrixWorld();
  return camera;
}
