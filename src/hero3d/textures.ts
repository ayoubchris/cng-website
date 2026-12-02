import * as THREE from 'three';

/** Small procedural textures drawn on a canvas, so the scene needs no image downloads. */
const cache = new Map<string, THREE.CanvasTexture>();

function canvasTex(key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, srgb = false) {
  const hit = cache.get(key);
  if (hit) return hit;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  draw(cv.getContext('2d')!);
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, t);
  return t;
}

/** Trapezoid corrugation profile (bump map) for container walls. */
export const corrugation = () =>
  canvasTex('corrugation', 64, 4, c => {
    const g = c.createLinearGradient(0, 0, 64, 0);
    g.addColorStop(0, '#000');
    g.addColorStop(0.18, '#000');
    g.addColorStop(0.32, '#fff');
    g.addColorStop(0.62, '#fff');
    g.addColorStop(0.76, '#000');
    g.addColorStop(1, '#000');
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 4);
  });

/** Horizontal louvre slats (colour map). */
export const louvre = () =>
  canvasTex(
    'louvre',
    8,
    128,
    c => {
      c.fillStyle = '#737c85';
      c.fillRect(0, 0, 8, 128);
      for (let y = 0; y < 128; y += 8) {
        c.fillStyle = '#454c54';
        c.fillRect(0, y, 8, 3);
        c.fillStyle = '#9aa2aa';
        c.fillRect(0, y + 3, 8, 1);
      }
    },
    true
  );

/** Solar module: dark blue cells, thin silver grid and frame. */
export const cells = () =>
  canvasTex(
    'cells',
    256,
    128,
    c => {
      c.fillStyle = '#0e1d36';
      c.fillRect(0, 0, 256, 128);
      c.strokeStyle = '#33507e';
      c.lineWidth = 1;
      for (let x = 0; x <= 256; x += 21.33) {
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x, 128);
        c.stroke();
      }
      for (let y = 0; y <= 128; y += 21.33) {
        c.beginPath();
        c.moveTo(0, y);
        c.lineTo(256, y);
        c.stroke();
      }
      c.strokeStyle = '#c9ced4';
      c.lineWidth = 4;
      c.strokeRect(0, 0, 256, 128);
      c.beginPath();
      c.moveTo(128, 0);
      c.lineTo(128, 128);
      c.stroke();
    },
    true
  );

/** Fine speckle for earth and gravel (multiplied with the material colour). */
export const speckle = () =>
  canvasTex(
    'speckle',
    256,
    256,
    c => {
      c.fillStyle = '#d8d8d8';
      c.fillRect(0, 0, 256, 256);
      let seed = 3;
      const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      for (let i = 0; i < 2600; i++) {
        const v = 150 + Math.floor(rnd() * 105);
        c.fillStyle = `rgb(${v},${v},${v})`;
        const s = 1 + rnd() * 3;
        c.fillRect(rnd() * 256, rnd() * 256, s, s);
      }
    },
    true
  );

function windows(lit: boolean) {
  return () =>
    canvasTex(
      lit ? 'windows-glow' : 'windows',
      128,
      128,
      c => {
        c.fillStyle = lit ? '#000' : '#5c5852';
        c.fillRect(0, 0, 128, 128);
        let seed = 7;
        const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
        for (let y = 10; y < 120; y += 16) {
          for (let x = 8; x < 124; x += 14) {
            const on = rnd() > 0.35;
            c.fillStyle = lit ? (on ? '#fff' : '#000') : '#23272c';
            c.fillRect(x, y, 7, 8);
          }
        }
      },
      true
    );
}
export const windowsColor = windows(false);
export const windowsGlow = windows(true);
