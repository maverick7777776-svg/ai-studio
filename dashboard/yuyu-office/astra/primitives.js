// Keep navigation measurements and browser meshes on the very same tessellation.
export function officeShapes(T) {
  return {
    box: new T.BoxGeometry(),
    ball: new T.SphereGeometry(0.5, 12, 8),
    tube: new T.CylinderGeometry(0.5, 0.5, 1, 14),
    flat: new T.PlaneGeometry()
  };
}
