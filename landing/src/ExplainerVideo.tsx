/**
 * The explainer video with sound. It starts only on a tap, because it has a voice; the poster
 * shows a big play button until then. `main.ts` starts it (`data-play`).
 */
export function ExplainerVideo() {
  return (
    <div className="relative overflow-hidden rounded-3xl shadow-[0_30px_70px_-25px_rgb(43_37_64/0.5)] ring-1 ring-black/5">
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
        className="group absolute inset-0 flex items-center justify-center bg-ink/25"
      >
        <span className="flex items-center gap-3 rounded-full bg-white py-3 pr-6 pl-4 text-lg font-bold text-brand-700 shadow-card transition-transform group-hover:scale-105">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-600 text-white">
            ▶
          </span>
          Video ansehen
        </span>
      </button>
    </div>
  );
}
