
import {
    forwardRef,
    useCallback,
    useEffect,
    useImperativeHandle,
    useRef,
} from 'react';

import { useExperienceStore } from '../../store/experienceStore';
import { anniversaryData } from '../../data/anniversaryData';

const MUSIC_SOURCE = anniversaryData.settings.audioTrack;
const MUSIC_VOLUME = 0.42;

export const BackgroundMusic = forwardRef(
    function BackgroundMusic({ isLoading }, ref) {
        const audioRef = useRef(null);

        const musicEnabled = useExperienceStore(
            (state) => state.musicEnabled
        );

        const startMusic = useCallback(async () => {
            const audio = audioRef.current;

            if (!audio || !musicEnabled) return;

            try {
                audio.volume = MUSIC_VOLUME;

                if (audio.paused) {
                    await audio.play();
                }

                console.log('[MUSIC] Playing successfully');
            } catch (error) {
                console.warn(
                    '[MUSIC] Browser blocked autoplay:',
                    error.name,
                    error.message
                );
            }
        }, [musicEnabled]);

        useImperativeHandle(ref, () => ({
            start: startMusic,
        }), [startMusic]);

        // Start automatically when loading screen disappears.
        useEffect(() => {
            if (isLoading || !musicEnabled) return;

            const audio = audioRef.current;
            if (!audio) return;

            audio.load();
            startMusic();

        }, [isLoading, musicEnabled, startMusic]);

        // Music toggle
        useEffect(() => {
            const audio = audioRef.current;
            if (!audio) return;

            if (!musicEnabled) {
                audio.pause();
            } else if (!isLoading) {
                startMusic();
            }
        }, [musicEnabled, isLoading, startMusic]);

        useEffect(() => {
            return () => {
                const audio = audioRef.current;
                if (audio) {
                    audio.pause();
                    audio.currentTime = 0;
                }
            };
        }, []);

        return (
            <audio
                ref={audioRef}
                src={MUSIC_SOURCE}
                autoPlay
                loop
                preload="auto"
                playsInline
                onCanPlay={() => {
                    console.log('[MUSIC] Audio ready');
                }}
                onError={() => {
                    console.error(
                        '[MUSIC] File loading error:',
                        MUSIC_SOURCE
                    );
                }}
            />
        );
    }
);

BackgroundMusic.displayName = 'BackgroundMusic';

export default BackgroundMusic;
