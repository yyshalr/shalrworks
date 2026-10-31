import { createElement } from "react";
import { createRoot } from "react-dom/client";
import PhotoWorks from "./photo-works.jsx";
import VideoWorks from "./video-works.jsx";
import GradientWaves from "react-bits/GradientWaves";

const videoWorks = document.querySelector("#home-video-projects");
if (videoWorks) createRoot(videoWorks).render(createElement(VideoWorks));

const container = document.querySelector("#photo-bounce-cards");
createRoot(container).render(createElement(PhotoWorks));

const contactBackground = document.querySelector("#contact-waves");
if (contactBackground) {
  createRoot(contactBackground).render(createElement(GradientWaves, {
    lightMode: true,
    horizonColor: "#a0a0a0",
    waveColor: "#a0a0a0",
    crestColor: "#ffffff",
    backgroundColor: "#f7f7f6",
    opacity: 1,
    brightness: 2,
    speed: 0.25,
    dpr: 1,
    mouseInteraction: false,
    swellOnClick: false,
    intro: false,
  }));
}
