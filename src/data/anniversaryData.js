/**
 * Centralized editable configuration for OUR FOREVER.
 * Replace placeholder values below with your personalized content.
 */

export const anniversaryData = {
  projectName: 'OUR FOREVER',
  tagline: 'A Love Story Beyond Time',
  recipientName: '[RECIPIENT_NAME]',
  anniversaryDate: '[ANNIVERSARY_DATE]',

  messages: {
    opening: '[OPENING_MESSAGE_PLACEHOLDER]',
    special: '[SPECIAL_MESSAGE_PLACEHOLDER]',
    final: '[FINAL_MESSAGE_PLACEHOLDER]',
  },

  memories: [
    {
      id: 'memory-01',
      image: '/images/memories/placeholder-01.jpg',
      caption: '[MEMORY_01_CAPTION]',
      date: '[MEMORY_01_DATE]',
    },
    {
      id: 'memory-02',
      image: '/images/memories/placeholder-02.jpg',
      caption: '[MEMORY_02_CAPTION]',
      date: '[MEMORY_02_DATE]',
    },
    {
      id: 'memory-03',
      image: '/images/memories/placeholder-03.jpg',
      caption: '[MEMORY_03_CAPTION]',
      date: '[MEMORY_03_DATE]',
    },
  ],

  settings: {
    cameraMode: 'hybrid',
    automaticProgression: true,
    music: true,
    audioTrack: '/audio/background-theme.mp3',
  },
};

export default anniversaryData;
