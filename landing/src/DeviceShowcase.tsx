import { FLOATING } from "./styles";

/**
 * The eye-catcher of the hero: the app on a tablet, with the phone view in front of it showing
 * that it runs on every device. Flat screenshots lifted off the paper, like cards on a desk;
 * still, so they can be read.
 */
export function DeviceShowcase() {
  return (
    <div className="relative w-full max-w-2xl pb-12 sm:pr-14">
      <img
        src="/img/grading.jpg"
        alt="Sitzplan einer Klasse beim Bewerten"
        className={`aspect-[1180/820] w-full rounded-card bg-surface object-cover ${FLOATING}`}
      />
      <img
        src="/img/phone.jpg"
        alt="Der Stundenplan auf dem Handy"
        className={`absolute right-0 bottom-0 hidden w-[23%] rotate-2 rounded-card border-4 border-surface bg-surface sm:block ${FLOATING}`}
      />
    </div>
  );
}
