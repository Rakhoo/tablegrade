/**
 * The little behavior of the static landing pages: fade-in on scroll, the topic carousel, the
 * video start and the start dialog. Without JavaScript all content stays visible.
 */

/** Time a topic stays before the next one, while nobody has clicked. */
const TOPIC_MS = 6000;

/** Fades sections in the first time they scroll into view (`.landing-reveal`). */
function revealOnScroll() {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.15 },
  );
  for (const element of document.querySelectorAll(".landing-reveal"))
    observer.observe(element);
}

/**
 * Shows one topic at a time and moves on by itself until someone picks a topic, then it stays.
 * Chips (`data-topic`), arrows and the screenshot (`data-step`) all lead through the topics.
 */
function setUpCarousel(carousel: HTMLElement) {
  const slides = [...carousel.querySelectorAll<HTMLElement>("[data-slide]")];
  const chips = [...carousel.querySelectorAll<HTMLElement>("[data-topic]")];
  const dots = [...carousel.querySelectorAll<HTMLElement>("[data-dot]")];
  let index = 0;
  let timer = 0;

  /** Shows the topic at `next`, wrapping around at both ends. */
  const show = (next: number) => {
    index = (next + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.toggleAttribute("data-active", i == index);
      slide.setAttribute("aria-hidden", String(i != index));
    });
    chips.forEach((chip, i) =>
      chip.setAttribute("aria-pressed", String(i == index)),
    );
    dots.forEach((dot, i) => dot.toggleAttribute("data-active", i == index));
  };

  /** Moves on after a while, until someone picks a topic. */
  const schedule = () => {
    timer = window.setTimeout(() => {
      show(index + 1);
      schedule();
    }, TOPIC_MS);
  };

  carousel.addEventListener("click", (event) => {
    const target = (event.target as HTMLElement).closest<HTMLElement>(
      "[data-topic], [data-step]",
    );
    if (!target) return;
    window.clearTimeout(timer);
    show(
      target.dataset.topic != null
        ? Number(target.dataset.topic)
        : index + Number(target.dataset.step),
    );
  });
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) schedule();
}

/**
 * Opens the start dialog from every `data-open-start` button and from a link to `#start`;
 * a tap on the backdrop or on `data-close` closes it.
 */
function setUpStartDialog(dialog: HTMLDialogElement) {
  for (const button of document.querySelectorAll("[data-open-start]"))
    button.addEventListener("click", () => dialog.showModal());
  dialog.addEventListener("click", (event) => {
    // A click on the backdrop lands on the dialog element itself
    const target = event.target as HTMLElement;
    if (target == dialog || target.closest("[data-close]")) dialog.close();
  });
  if (location.hash == "#start") dialog.showModal();
}

/** Starts the explainer video with sound on the first tap and hands over to its controls. */
function setUpVideo(button: HTMLElement) {
  const video = button.parentElement?.querySelector("video");
  if (!video) return;
  button.addEventListener("click", () => {
    video.controls = true;
    button.remove();
    void video.play();
  });
}

revealOnScroll();
for (const carousel of document.querySelectorAll<HTMLElement>(
  "[data-carousel]",
))
  setUpCarousel(carousel);
for (const button of document.querySelectorAll<HTMLElement>("[data-play]"))
  setUpVideo(button);
const startDialog = document.querySelector<HTMLDialogElement>("dialog#start");
if (startDialog) setUpStartDialog(startDialog);
