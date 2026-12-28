
import { Suspense, useEffect, useState } from 'react';

import { useExperienceStore } from '../../store/experienceStore';
import { CHAPTERS } from '../../data/sceneConfig';
import { SCENE_REGISTRY } from './sceneRegistry';

export function SceneManager() {
    const currentChapter = useExperienceStore(
        (state) => state.currentChapter
    );

    const chapter = CHAPTERS[currentChapter] ?? CHAPTERS[0];

    const isLoveStoryChapter =
        chapter.id === 'love-story';

    const isMemoriesChapter =
        chapter.id === 'memories';

    const [hasVisitedLoveStory, setHasVisitedLoveStory] =
        useState(false);

    const [hasVisitedMemories, setHasVisitedMemories] =
        useState(false);

    // Remember Chapter IV after its first visit.
    useEffect(() => {
        if (isLoveStoryChapter) {
            setHasVisitedLoveStory(true);
        }
    }, [isLoveStoryChapter]);

    // Remember Chapter V after its first visit.
    useEffect(() => {
        if (isMemoriesChapter) {
            setHasVisitedMemories(true);
        }
    }, [isMemoriesChapter]);

    const isPersistentChapter =
        isLoveStoryChapter || isMemoriesChapter;

    const sceneConfig = SCENE_REGISTRY[chapter.id];

    if (!sceneConfig) {
        console.warn(
            `Scene not registered for chapter: ${chapter.id}`
        );

        return null;
    }

    const ActiveScene = sceneConfig.component;

    const LoveStoryScene =
        SCENE_REGISTRY['love-story']?.component;

    const MemoriesScene =
        SCENE_REGISTRY['memories']?.component;

    return (
        <>
            {/* ======================================
                ORDINARY CHAPTER SCENES
            ====================================== */}

            {!isPersistentChapter && (
                <group
                    key={chapter.id}
                    name={`scene-${chapter.id}`}
                >
                    <Suspense fallback={null}>
                        <ActiveScene
                            chapter={chapter}
                        />
                    </Suspense>
                </group>
            )}

            {/* ======================================
                CHAPTER IV — LOVE STORY
                Persistent after first visit.
            ====================================== */}

            {(isLoveStoryChapter || hasVisitedLoveStory) &&
                LoveStoryScene && (
                    <group
                        key="love-story-keep-alive"
                        name="scene-love-story-persistent"
                        visible={isLoveStoryChapter}
                    >
                        <Suspense fallback={null}>
                            <LoveStoryScene
                                chapter={CHAPTERS[3]}
                                active={isLoveStoryChapter}
                            />
                        </Suspense>
                    </group>
                )}

            {/* ======================================
                CHAPTER V — GOLDEN HELIX MEMORIES
                Persistent after first visit.
            ====================================== */}

            {(isMemoriesChapter || hasVisitedMemories) &&
                MemoriesScene && (
                    <group
                        key="memories-keep-alive"
                        name="scene-memories-persistent"
                        visible={isMemoriesChapter}
                    >
                        <Suspense fallback={null}>
                            <MemoriesScene
                                chapter={CHAPTERS[4]}
                                active={isMemoriesChapter}
                            />
                        </Suspense>
                    </group>
                )}
        </>
    );
}

export default SceneManager;
