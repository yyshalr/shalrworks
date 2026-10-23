import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const reduceMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;

if (!reduceMotion) {
  animatePage();
}

setupVideoDialog();

if (reduceMotion) {
  document.querySelectorAll(".video-tile video").forEach((video) => {
    video.pause();
  });
}

function animatePage() {
  const home = document.querySelector(".page-home");
  const video = document.querySelector(".page-video");
  const contact = document.querySelector(".page-contact");

  if (home) {
    gsap
      .timeline({ defaults: { ease: "expo.out" } })
      .from(".home-brand span", {
        yPercent: 110,
        autoAlpha: 0,
        duration: 0.8,
        stagger: 0.035,
      })
      .from(
        ".home-nav a",
        { y: -10, autoAlpha: 0, duration: 0.6, stagger: 0.07 },
        0.18,
      )
      .from(
        ".home-mark",
        { scale: 0.96, autoAlpha: 0, duration: 1.1 },
        0.25,
      );
  }

  if (video) {
    gsap
      .timeline({
        defaults: { ease: "expo.out" },
        scrollTrigger: {
          trigger: video,
          start: "top 78%",
          once: true,
        },
      })
      .from(".split-header > *", {
        y: -10,
        autoAlpha: 0,
        duration: 0.55,
        stagger: 0.08,
      })
      .from(
        ".video-title",
        { y: 18, autoAlpha: 0, duration: 0.8 },
        0.12,
      )
      .from(
        ".video-tile",
        {
          y: (index) => 24 + index * 7,
          autoAlpha: 0,
          duration: 1,
          stagger: 0.08,
        },
        0.22,
      )
      .from(
        ".video-play",
        {
          scale: 0.8,
          autoAlpha: 0,
          duration: 0.55,
          stagger: 0.06,
        },
        0.42,
      );
  }

  if (contact) {
    const intro = document.querySelectorAll(
      ".contact-intro > *, .contact-details .detail-row, .contact-footer",
    );
    gsap.from(intro, {
      y: 20,
      autoAlpha: 0,
      duration: 0.85,
      ease: "expo.out",
      stagger: 0.07,
      scrollTrigger: {
        trigger: contact,
        start: "top 82%",
        once: true,
      },
    });
  }
}

function setupVideoDialog() {
  const dialog = document.querySelector("[data-video-dialog]");
  const player = dialog?.querySelector("[data-video-player]");
  const heading = dialog?.querySelector("[data-video-heading]");
  const closeButton = dialog?.querySelector("[data-video-close]");

  if (!dialog || !player) return;

  const stopVideo = () => {
    player.pause();
    player.removeAttribute("src");
    player.load();
  };

  document.querySelectorAll("[data-video-src]").forEach((button) => {
    button.addEventListener("click", () => {
      player.src = button.dataset.videoSrc;
      if (heading) heading.textContent = button.dataset.videoTitle || "Flow";
      dialog.showModal();
      player.play().catch(() => {});
    });
  });

  closeButton?.addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", stopVideo);
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
}
