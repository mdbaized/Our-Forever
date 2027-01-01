import { Suspense, useEffect, useRef, useState } from 'react';
import { useThree } from '@react-three/fiber';

import { useExperienceStore } from '../../store/experienceStore';
import { CHAPTERS } from '../../data/sceneConfig';
import { SCENE_REGISTRY } from './sceneRegistry';

import { AnniversaryIntroScene } from '../../scenes/Welcome/AnniversaryIntroScene';

// ======================================================
// SCENE MANAGER
// One persistent Canvas for Welcome + Chapters I–VIII
// ======================================================

export function SceneManager() {
    // ==================================================
    // ZUSTAND STATES
    // ==================================================

    const currentChapter = useExperienceStore(
        (state) => state.currentChapter
    );

    const isLoading = useExperienceStore(
        (state) => state.isLoading
    );

    const hasEnteredStory = useExperienceStore(
        (state) => state.hasEnteredStory
    );

    // ==================================================
    // THREE.JS CONTEXT
    // ==================================================

    const { gl, scene, camera } = useThree();

    const activeChapter =
        CHAPTERS[currentChapter] ?? CHAPTERS[0];

    // ==================================================
    // CHAPTER MOUNTING SYSTEM
    // ==================================================

    const [mountedChapters, setMountedChapters] = useState(
        () => new Set([activeChapter.id])
    );

    const [warmingChapters, setWarmingChapters] = useState(
        () => new Set()
    );

    // Remember chapters whose shaders have been warmed.
    const warmedRef = useRef(new Set([activeChapter.id]));

    // ==================================================
    // ENSURE ACTIVE CHAPTER IS MOUNTED
    // ==================================================

    useEffect(() => {
        // Do not activate chapter scenes during welcome.
        if (!hasEnteredStory) return;

        setMountedChapters((prev) => {
            if (prev.has(activeChapter.id)) {
                return prev;
            }

            const next = new Set(prev);
            next.add(activeChapter.id);

            return next;
        });

        warmedRef.current.add(activeChapter.id);

    }, [
        activeChapter.id,
        hasEnteredStory,
    ]);

    // ==================================================
    // GPU SHADER PRE-COMPILATION
    // Start only after entering the story.
    // ==================================================

    useEffect(() => {
        // Prevent chapter preloading during welcome/loading.
        if (isLoading || !hasEnteredStory) {
            return;
        }

        const timers = [];

        CHAPTERS.forEach((chap, idx) => {
            // Skip already warmed chapters.
            if (warmedRef.current.has(chap.id)) {
                return;
            }

            // ------------------------------------------
            // STEP 1: Mount chapter for shader warmup
            // ------------------------------------------

            const mountTimer = window.setTimeout(() => {
                setMountedChapters((prev) => {
                    const next = new Set(prev);
                    next.add(chap.id);

                    return next;
                });

                setWarmingChapters((prev) => {
                    const next = new Set(prev);
                    next.add(chap.id);

                    return next;
                });

                // --------------------------------------
                // STEP 2: Compile shaders
                // --------------------------------------

                const finishTimer = window.setTimeout(() => {
                    try {
                        gl.compile(scene, camera);
                    } catch (error) {
                        // Ignore shader compilation errors
                        // if textures are still loading.
                        console.warn(
                            `Shader warmup skipped: ${chap.id}`,
                            error
                        );
                    }

                    warmedRef.current.add(chap.id);

                    setWarmingChapters((prev) => {
                        const next = new Set(prev);
                        next.delete(chap.id);

                        return next;
                    });

                }, 120);

                timers.push(finishTimer);

            }, (idx + 1) * 350);

            timers.push(mountTimer);
        });

        // ----------------------------------------------
        // CLEANUP PENDING TIMERS
        // ----------------------------------------------

        return () => {
            timers.forEach((timerId) => {
                window.clearTimeout(timerId);
            });
        };

    }, [
        isLoading,
        hasEnteredStory,
        gl,
        scene,
        camera,
    ]);

    // ==================================================
    // GRAND OPENING — ANNIVERSARY WELCOME SCENE
    // ==================================================

    if (!hasEnteredStory) {
        return (
            <group
                key="anniversary-welcome-scene"
                name="scene-anniversary-welcome"
            >
                <Suspense fallback={null}>
                    <AnniversaryIntroScene active />
                </Suspense>
            </group>
        );
    }

    // ==================================================
    // MAIN STORY — CHAPTERS I–VIII
    // ==================================================

    return (
        <>
            {CHAPTERS.map((chap) => {
                // Skip chapters not mounted yet.
                if (!mountedChapters.has(chap.id)) {
                    return null;
                }

                // Get registered scene component.
                const entry = SCENE_REGISTRY[chap.id];

                if (!entry?.component) {
                    return null;
                }

                const SceneComponent = entry.component;

                // Determine active chapter.
                const isActive =
                    activeChapter.id === chap.id;

                // Determine GPU warmup state.
                const isWarming =
                    !isActive &&
                    warmingChapters.has(chap.id);

                return (
                    <group
                        key={`${chap.id}-keep-alive`}
                        name={`scene-${chap.id}-persistent`}
                        visible={isActive || isWarming}
                        scale={isWarming ? 0.0001 : 1}
                    >
                        <Suspense fallback={null}>
                            <SceneComponent
                                chapter={chap}
                                active={isActive}
                            />
                        </Suspense>
                    </group>
                );
            })}
        </>
    );
}

export default SceneManager;