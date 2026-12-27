
export const CAMERA_CONFIG = {
    defaultMode: 'hybrid',

    cinematic: {
        enabled: true,
        transitionDuration: 2.5,
        movementSpeed: 0.8,
        smoothness: 0.08,
    },

    manual: {
        enabled: true,
        enableRotate: true,
        enableZoom: true,
        enablePan: false,

        minDistance: 3,
        maxDistance: 12,

        minPolarAngle: 0.45,
        maxPolarAngle: 2.1,

        rotateSpeed: 0.6,
        zoomSpeed: 0.7,
    },

    hybrid: {
        automaticByDefault: true,
        manualOverride: true,
        resumeAfterInteraction: true,
        resumeDelay: 5000,
    },
};
