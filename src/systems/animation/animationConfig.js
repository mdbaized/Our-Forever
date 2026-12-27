
export const ANIMATION_CONFIG = {
    // Global animation settings
    global: {
        defaultDuration: 1.2,
        defaultEase: 'power3.inOut',
        defaultDelay: 0,
    },

    // Chapter transition animations
    chapter: {
        enterDuration: 1.8,
        exitDuration: 0.8,
        stagger: 0.15,
        ease: 'power3.out',
    },

    // 3D object animations
    object: {
        entranceDuration: 2.0,
        floatingDuration: 4.0,
        rotationDuration: 8.0,
        ease: 'sine.inOut',
    },

    // UI animations
    ui: {
        fadeDuration: 0.8,
        slideDuration: 1.0,
        scaleDuration: 0.7,
        ease: 'power2.out',
    },

    // Romantic cinematic animations
    cinematic: {
        revealDuration: 3.0,
        slowMotionDuration: 5.0,
        dramaticPause: 1.5,
        ease: 'power4.inOut',
    },

    // Decorative effects
    effects: {
        sparkleDuration: 2.5,
        particleDuration: 6.0,
        glowDuration: 2.0,
        ease: 'sine.inOut',
    },
};
