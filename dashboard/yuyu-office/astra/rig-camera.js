// Orthographic lesson framing, centimetres. All eight user-selectable angles
// use this transform. The tests project capsule endpoints with radius and
// expand boxes at all corners, independently of the WebGL depth buffer.
export function fitCamera(camera, id, yaw) {
  const theta = yaw + (id === 'fly' || id === 'stretch' ? 1.23 : 0.35);
  Object.assign(camera, { left: -193, right: 193, top: 137, bottom: -137, near: 1, far: 840 });
  camera.position.set(400 * Math.sin(theta), 173, 400 * Math.cos(theta));
  camera.lookAt(0, 98, 0);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}
