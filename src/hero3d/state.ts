/**
 * Shared, mutable animation state for the 3D hero.
 * GSAP tweens these numbers; the scene reads them every frame (no React re-renders).
 */
export const energy = {
  sun: 0, // 0 = pre-dawn, 1 = sunrise
  diesel: 0, // generator sets running
  solar: 0, // panels catching light, solar flowing
  storage: 0, // batteries charging (also their fill level)
  grid: 0, // switchgear → transformer → overhead lines
  mine: 0, // mine lights
  town: 0, // town lights
  water: 0, // water plant running
  labels: 0, // floating callouts
  frozen: false // reduced motion: no movement, final state
};

export type EnergyKey = 'diesel' | 'solar' | 'storage' | 'grid' | 'water';

/** Camera state: intro dolly and page scroll through the hero. */
export const cam = { dolly: 0, scroll: 0 };

/** Each kind of energy has its own colour, everywhere on the site. */
export const COLORS = {
  diesel: '#ff9a2e',
  solar: '#ffd23f',
  storage: '#1fe0c0',
  grid: '#3d9bff',
  water: '#59d6ff'
} as const;

export function resetEnergy(final: boolean) {
  const v = final ? 1 : 0;
  Object.assign(energy, { sun: v, diesel: v, solar: v, storage: v, grid: v, mine: v, town: v, water: v, labels: v, frozen: final });
  cam.dolly = v;
  cam.scroll = 0;
}
