import { useEffect, useState } from "react";

/** Screenshots that take turns in the tablet of the hero. */
const SLIDES = [
  { src: "/landing/timetable.jpg", alt: "Stundenplan einer Woche" },
  { src: "/landing/grading.jpg", alt: "Sitzplan beim Bewerten" },
  { src: "/landing/table.jpg", alt: "Notenübersicht einer Klasse" },
];

/** Time each screenshot stays before the next fades in. */
const SLIDE_MS = 4000;

/**
 * A floating tablet with screenshots of the app that fade into each other, as the eye-catcher
 * of the hero.
 */
export function DeviceShowcase() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(
      () => setIndex((current) => (current + 1) % SLIDES.length),
      SLIDE_MS,
    );
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="landing-float relative w-full max-w-xl">
      <div className="rounded-[2rem] bg-[#1f1b2e] p-3 shadow-[0_30px_80px_-20px_rgb(92_63_174/0.55)]">
        <div className="relative aspect-[1180/820] overflow-hidden rounded-[1.4rem] bg-surface">
          {SLIDES.map((slide, slideIndex) => (
            <img
              key={slide.src}
              src={slide.src}
              alt={slide.alt}
              className={
                "absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 " +
                (slideIndex == index ? "opacity-100" : "opacity-0")
              }
            />
          ))}
        </div>
      </div>
    </div>
  );
}
