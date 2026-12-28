
/**
 * Scene architecture configuration for the 8 connected chapters
 * inside one persistent 3D Canvas.
 */

// ======================================================
// CHAPTER CONFIGURATION
// ======================================================

export const CHAPTERS = [
  {
    id: 'invitation',
    index: 0,
    number: 'I',
    key: 'Invitation',
    title: 'Invitation',
    subtitle: 'A Private Beginning',
  },
  {
    id: 'grand-entrance',
    index: 1,
    number: 'II',
    key: 'GrandEntrance',
    title: 'Grand Entrance',
    subtitle: 'Beyond the Threshold',
  },
  {
    id: 'special-message',
    index: 2,
    number: 'III',
    key: 'SpecialMessage',
    title: 'Special Message',
    subtitle: 'Words in Silence',
  },
  {
    id: 'love-story',
    index: 3,
    number: 'IV',
    key: 'LoveStory',
    title: 'Love Story',
    subtitle: 'Every Turning Page',
  },
  {
    id: 'memories',
    index: 4,
    number: 'V',
    key: 'Memories',
    title: 'Memories',
    subtitle: 'Frames Held in Light',
  },
  {
    id: 'love-letter',
    index: 5,
    number: 'VI',
    key: 'LoveLetter',
    title: 'Love Letter',
    subtitle: 'Written for Always',
  },
  {
    id: 'hidden-surprise',
    index: 6,
    number: 'VII',
    key: 'HiddenSurprise',
    title: 'Hidden Surprise',
    subtitle: 'An Unspoken Reveal',
  },
  {
    id: 'forever',
    index: 7,
    number: 'VIII',
    key: 'Forever',
    title: 'Forever',
    subtitle: 'Still Only the Start',
  },
];

// ======================================================
// CAMERA MODES
// ======================================================

export const CAMERA_MODES = [
  { id: 'hybrid', label: 'Hybrid' },
  { id: 'cinematic', label: 'Cinematic' },
  { id: 'explore', label: 'Explore' },
];

// ======================================================
// CANVAS PERFORMANCE CONFIGURATION
// ======================================================

export const CANVAS_CONFIG = {
  // Limit maximum rendering resolution to reduce GPU workload.
  // R3F clamps device pixel ratio between 1 and 1.5.
  dpr: [1, 1.5],

  camera: {
    fov: 38,
    near: 0.1,
    far: 120,
    position: [0, 0.25, 7.5],
  },

  gl: {
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  },

  background: '#070708',
};
