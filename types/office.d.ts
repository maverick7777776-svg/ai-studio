declare module '*/vendor/astra/three.module.min.js' {
  export * from 'three';
}
interface Window {
  officeMetrics?: () => {
    calls: number;
    residents: number;
    drawn: number;
    frame: number;
    player: { x: number; z: number };
  };
}
