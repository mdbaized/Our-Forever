
import { Suspense, useEffect, useState } from 'react';

import { useExperienceStore } from '../../store/experienceStore';
import { CHAPTERS } from '../../data/sceneConfig';
import { SCENE_REGISTRY } from './sceneRegistry';

export function SceneManager() {
    const currentChapter = useExperienceStore(
        (state) => state.currentChapter
    );

    const chapter = CHAPTERS[currentChapter] ?? CHAPTERS[0];

    const isLoveStoryChapter = chapter.id === 'love-story';

    const [hasVisitedLoveStory, setHasVisitedLoveStory] =
        useState(false);

    useEffect(() => {
        if (isLoveStoryChapter) {
            setHasVisitedLoveStory(true);
        }
    }, [isLoveStoryChapter]);

    const sceneConfig = SCENE_REGISTRY[chapter.id];

    if (!sceneConfig) {
        console.warn(
            `Scene not registered for chapter: ${chapter.id}`
        );

        return null;
    }

    const ActiveScene = sceneConfig.component;

    // Lazy-loaded Love Story component
    const LoveStoryScene =
        SCENE_REGISTRY['love-story']?.component;

    return (
        <>
            {/* All ordinary chapter scenes */}

            {!isLoveStoryChapter && (
                <group
                    key={chapter.id}
                    name={`scene-${chapter.id}`}
                >
                    <Suspense fallback={null}>
                        <ActiveScene chapter={chapter} />
                    </Suspense>
                </group>
            )}

            {/* 
                Chapter IV mounts on first visit.
                It stays mounted but invisible on other chapters.
                Its useFrame loops check the active prop.
            */}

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
        </>
    );
}

export default SceneManager;
