import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const reduceMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;

if (!reduceMotion) {
  animatePage();
}

if (reduceMotion) {
  document.querySelectorAll(".home-video").forEach((video) => {
    video.pause();
  });
}

function animatePage() {
  const home = document.querySelector(".page-home");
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

  if (contact) {
    const intro = document.querySelectorAll(
      ".contact-intro > *, .contact-details, .contact-footer",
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

