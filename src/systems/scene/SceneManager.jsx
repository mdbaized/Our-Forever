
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

    const isLoveLetterChapter =
        chapter.id === 'love-letter';

    const isHiddenSurpriseChapter =
        chapter.id === 'hidden-surprise';

    const [hasVisitedLoveStory, setHasVisitedLoveStory] =
        useState(false);

    const [hasVisitedMemories, setHasVisitedMemories] =
        useState(false);

    const [hasVisitedLoveLetter, setHasVisitedLoveLetter] =
        useState(false);

    const [hasVisitedHiddenSurprise, setHasVisitedHiddenSurprise] =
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

    // Remember Chapter VI after its first visit.
    useEffect(() => {
        if (isLoveLetterChapter) {
            setHasVisitedLoveLetter(true);
        }
    }, [isLoveLetterChapter]);

    // Remember Chapter VII after its first visit.
    useEffect(() => {
        if (isHiddenSurpriseChapter) {
            setHasVisitedHiddenSurprise(true);
        }
    }, [isHiddenSurpriseChapter]);

    const isPersistentChapter =
        isLoveStoryChapter ||
        isMemoriesChapter ||
        isLoveLetterChapter ||
        isHiddenSurpriseChapter;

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

    const LoveLetterScene =
        SCENE_REGISTRY['love-letter']?.component;

    const HiddenSurpriseScene =
        SCENE_REGISTRY['hidden-surprise']?.component;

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

            {/* ======================================
                CHAPTER VI — LOVE LETTER
                Persistent after first visit.
            ====================================== */}

            {(isLoveLetterChapter || hasVisitedLoveLetter) &&
                LoveLetterScene && (
                    <group
                        key="love-letter-keep-alive"
                        name="scene-love-letter-persistent"
                        visible={isLoveLetterChapter}
                    >
                        <Suspense fallback={null}>
                            <LoveLetterScene
                                chapter={CHAPTERS[5]}
                                active={isLoveLetterChapter}
                            />
                        </Suspense>
                    </group>
                )}

            {/* ======================================
                CHAPTER VII — HIDDEN SURPRISE
                Persistent after first visit.
            ====================================== */}

            {(isHiddenSurpriseChapter || hasVisitedHiddenSurprise) &&
                HiddenSurpriseScene && (
                    <group
                        key="hidden-surprise-keep-alive"
                        name="scene-hidden-surprise-persistent"
                        visible={isHiddenSurpriseChapter}
                    >
                        <Suspense fallback={null}>
                            <HiddenSurpriseScene
                                chapter={CHAPTERS[6]}
                                active={isHiddenSurpriseChapter}
                            />
                        </Suspense>
                    </group>
                )}
        </>
    );
}

export default SceneManager;
