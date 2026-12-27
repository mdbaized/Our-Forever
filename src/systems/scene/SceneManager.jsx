
import { useExperienceStore } from '../../store/experienceStore';
import { CHAPTERS } from '../../data/sceneConfig';
import { SCENE_REGISTRY } from './sceneRegistry';

/**
 * OUR FOREVER - Scene Manager
 *
 * Responsibilities:
 * - Read active chapter from Zustand
 * - Find the corresponding scene
 * - Render the selected 3D environment
 * - Keep the main Canvas persistent
 */

export function SceneManager() {
    const currentChapter = useExperienceStore(
        (state) => state.currentChapter
    );

    const chapter = CHAPTERS[currentChapter] ?? CHAPTERS[0];

    const sceneConfig = SCENE_REGISTRY[chapter.id];

    if (!sceneConfig) {
        console.warn(
            `Scene not registered for chapter: ${chapter.id}`
        );

        return null;
    }

    const ActiveScene = sceneConfig.component;

    return (
        <group key={chapter.id} name={`scene-${chapter.id}`}>
            <ActiveScene chapter={chapter} />
        </group>
    );
}
