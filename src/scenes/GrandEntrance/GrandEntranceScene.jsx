
import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';

import { EntranceLighting } from './components/EntranceLighting';
import { GoldenParticles } from './components/GoldenParticles';
import { GoldenCrest } from './components/GoldenCrest';

import { RoyalArchitecture } from './components/RoyalArchitecture';
import { RoyalChandeliers } from './components/RoyalChandeliers';
import { RoyalHurricaneCandles } from './components/RoyalHurricaneCandles';
import { RoyalMarbleFloor } from './components/RoyalMarbleFloor';
import { CouplePortrait } from './components/CouplePortrait';

import { createEntranceAnimation } from './animations/entranceAnimation';

export function GrandEntranceScene({ chapter }) {
    const animationStateRef = useRef(null);
    const { size } = useThree();

    // Responsive scaling for mobile and desktop
    const aspectRatio = size.height > 0
        ? size.width / size.height
        : 1;

    const sceneScale = Math.min(
        1,
        Math.max(0.65, aspectRatio / 0.85)
    );

    // Start and clean up the entrance animation
    useEffect(() => {
        const entranceAnimation = createEntranceAnimation();

        animationStateRef.current = entranceAnimation.state;

        entranceAnimation.play();

        return () => {
            entranceAnimation.kill();
            animationStateRef.current = null;
        };
    }, []);

    return (
        <group
            name={`scene-${chapter?.id ?? 'grand-entrance'}`}
            position={[0, -2.35, 0]}
            scale={sceneScale}
        >
            {/* Cinematic golden illumination */}
            <EntranceLighting
                animationStateRef={animationStateRef}
            />

            {/* Royal black marble architectural corridor */}
            <RoyalArchitecture />

            {/* Grand tiered crystal chandeliers */}
            <RoyalChandeliers />

            {/* Symmetrical glass hurricane candles */}
            <RoyalHurricaneCandles />

            {/* B & M luxury golden monogram */}
            <GoldenCrest />


            {/* Floating golden particles */}
            <GoldenParticles
                count={55}
                animationStateRef={animationStateRef}
            />

            {/* Reflective black-and-gold marble aisle */}
            <RoyalMarbleFloor />

            {/* Foreground couple portrait */}
            <CouplePortrait />

        </group>
    );
}

export default GrandEntranceScene;
