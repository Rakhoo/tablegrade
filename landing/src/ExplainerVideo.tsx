import { PlayIcon } from "../../src/components/icons";
import { FLOATING, PRIMARY_BUTTON } from "./styles";

/**
 * The explainer video with sound and its text shown in the picture. It starts only on a tap,
 * because it has a voice; the poster shows a play button until then. `main.ts` starts it
 * (`data-play`).
 */
export function ExplainerVideo() {
  return (
    <div className={`relative overflow-hidden rounded-card ${FLOATING}`}>
      <video
        src="/img/explainer.mp4"
        poster="/img/explainer.jpg"
        playsInline
        preload="metadata"
        className="block aspect-video w-full bg-ink"
      />
      <button
        type="button"
        data-play
        aria-label="Video mit Ton abspielen"
        className="group absolute inset-0 flex items-center justify-center bg-ink/20"
      >
        <span className={`${PRIMARY_BUTTON} group-hover:bg-brand-700`}>
          <PlayIcon />
          Video ansehen
        </span>
      </button>
    </div>
  );
}
