import { writable } from 'svelte/store';

// Easing model enum
export const Model = {
  BEZIER: 0,
  ELASTIC: 1,
  BOUNCE: 2,
  STEPS: 3,
  CUSTOM: 4
};

export const MODEL_NAMES = ['Bezier', 'Elastic', 'Bounce', 'Steps', 'Custom'];

// Active model selection
export const activeModel = writable(Model.BEZIER);

// Active view tab: 'curve' | 'library' | 'expression'
export const activeView = writable('curve');

// Bezier parameters
export const bezierParams = writable({
  p1x: 0.25, p1y: 0.1,
  p2x: 0.25, p2y: 1.0,
  mode: 'simple',       // 'simple' | 'smart'
  isMirrored: false
});

// Elastic parameters
export const elasticParams = writable({
  amplitude: 1.0,
  frequency: 2.0,
  decay: 4.0,
  isMirrored: false
});

// Bounce parameters
export const bounceParams = writable({
  bounces: 3,
  stiffness: 0.6,
  isMirrored: false
});

// Steps parameters
export const stepsParams = writable({
  count: 6,
  position: 'end',   // 'start' | 'end' | 'both'
  isMirrored: false
});

// Custom path parameters
export const customParams = writable({
  points: [
    { x: 0, y: 0 },
    { x: 0.5, y: 0.5 },
    { x: 1, y: 1 }
  ],
  isMirrored: false
});

// Bake mode: 'bake' | 'expression'
export const bakeMode = writable('bake');

// Playback state
export const isPlaying = writable(false);
export const playhead = writable(null);
