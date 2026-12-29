import { loveLetterData } from '../../../data/loveLetterData';

/**
 * Compact touch-friendly footer controls for the revealed love letter reader.
 */
export function LetterControls({ onReplay, onViewRoom }) {
  return (
    <div className="mt-7 pt-5 border-t border-[#C6A15B]/35 flex flex-wrap items-center justify-center gap-3">
      <button
        type="button"
        onClick={onReplay}
        className="min-h-[42px] px-5 py-2.5 rounded-full border border-[#8E6D35]/55 bg-[#24160e]/8 text-[10px] sm:text-[11px] font-display uppercase tracking-[0.22em] text-[#5C4120] transition-colors duration-200 hover:bg-[#C6A15B]/16 hover:border-[#8E6D35] active:scale-[0.98]"
      >
        {loveLetterData.actions.replay}
      </button>

      <button
        type="button"
        onClick={onViewRoom}
        className="min-h-[42px] px-5 py-2.5 rounded-full border border-[#641D2C]/45 bg-[#641D2C]/10 text-[10px] sm:text-[11px] font-display uppercase tracking-[0.22em] text-[#641D2C] transition-colors duration-200 hover:bg-[#641D2C]/18 hover:border-[#641D2C]/80 active:scale-[0.98]"
      >
        {loveLetterData.actions.viewRoom}
      </button>
    </div>
  );
}
