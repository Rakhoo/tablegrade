/**
 * The eye-catcher of the hero: the app on a tablet, with a phone in front of it showing that
 * it runs on every device. Still, so the screenshots can be read.
 */
export function DeviceShowcase() {
  return (
    <div className="relative w-full max-w-2xl pb-10 sm:pr-16">
      <div className="rounded-[1.8rem] bg-ink p-2.5 shadow-[0_30px_70px_-25px_rgb(43_37_64/0.55)]">
        <img
          src="/landing/grading.jpg"
          alt="Sitzplan einer Klasse beim Bewerten"
          className="aspect-[1180/820] w-full rounded-[1.3rem] object-cover"
        />
      </div>
      <div className="absolute right-0 bottom-0 hidden w-[24%] rounded-[1.4rem] bg-ink p-1.5 shadow-[0_20px_50px_-15px_rgb(43_37_64/0.6)] sm:block">
        <img
          src="/landing/phone.jpg"
          alt="Die App auf dem Handy"
          className="w-full rounded-[1.1rem]"
        />
      </div>
    </div>
  );
}
