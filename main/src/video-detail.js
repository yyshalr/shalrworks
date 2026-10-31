import { formatDuration } from "./video-preview.js";
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import ElasticSlider from "react-bits/ElasticSlider";
import GlassSurface from "react-bits/GlassSurface";
import { MorphIcon } from "morphicons/react";

const root = document.querySelector("[data-film-player]");

if (root) {
  const video = root.querySelector("video");
  const controls = root.querySelector("[data-film-controls]");
  const volumeControls = root.querySelector("[data-film-volume-controls]");
  const ui = [controls, volumeControls];
  const speed = root.querySelector("[data-film-speed]");
  const speedPanel = root.querySelector("[data-film-speed-panel]");
  const rates = root.querySelectorAll("[data-film-rate]");
  const closeSpeed = () => {
    speedPanel.dataset.open = "false";
    speedPanel.inert = true;
    speed.setAttribute("aria-expanded", "false");
  };
  const play = root.querySelector("[data-film-play]");
  const feedback = root.querySelector("[data-film-feedback]");
  let feedbackTimer;
  const time = root.querySelector("[data-film-time]");
  const remaining = root.querySelector("[data-film-remaining]");
  const seek = createRoot(root.querySelector("[data-film-seek]"));
  const volume = createRoot(root.querySelector("[data-film-volume]"));
  const projects = root.querySelectorAll("[data-film-project]");
  const mute = root.querySelector("[data-film-mute]");
  const fullscreen = root.querySelector("[data-film-fullscreen]");
  const error = root.querySelector("[data-film-error]");
  const screen = root.querySelector(".film-screen");
  const fitSpeedPanel = () => speedPanel.style.setProperty("--film-speed-space", `${Math.max(44, controls.offsetTop + speed.parentElement.offsetTop - 12)}px`);
  const icons = new Map([play, feedback, mute, speed, fullscreen, ...projects].map((button) => [button, createRoot(button)]));
  const drawIcon = (button, icon) => icons.get(button).render(createElement(MorphIcon, {
    icon, size: button === feedback ? 36 : 20, strokeWidth: 2, reducedMotion: "user", spring: "smooth",
  }));
  for (const host of root.querySelectorAll("[data-film-glass]")) createRoot(host).render(createElement(GlassSurface, {
    width: "100%", height: "100%", borderRadius: Number(host.dataset.radius), backgroundOpacity: 0.22,
    distortionScale: -120, redOffset: 0, greenOffset: 0, blueOffset: 0,
  }));
  const speedIcons = {
    1: "M4 18a9 9 0 1 1 16 0M12 13l4-4M7 9 6 8m6-3V4m5 5 1-1M3 14h1m16 0h1",
    // 思源黑体字形轮廓，与全站字体保持一致并保留 morphicons 变形。
    0.5: [["path",{"d":"M3.561 17.12 C4.842 17.12 5.662 15.959 5.662 13.601 C5.662 11.26 4.842 10.127 3.561 10.127 C2.271 10.127 1.461 11.26 1.461 13.601 C1.461 15.959 2.271 17.12 3.561 17.12 Z M3.561 16.438 C2.796 16.438 2.271 15.581 2.271 13.601 C2.271 11.629 2.796 10.791 3.561 10.791 C4.326 10.791 4.851 11.629 4.851 13.601 C4.851 15.581 4.326 16.438 3.561 16.438 Z M7.394 17.12 C7.725 17.12 8.002 16.862 8.002 16.484 C8.002 16.097 7.725 15.839 7.394 15.839 C7.053 15.839 6.786 16.097 6.786 16.484 C6.786 16.862 7.053 17.12 7.394 17.12 Z M11.088 17.12 C12.221 17.12 13.299 16.281 13.299 14.807 C13.299 13.315 12.378 12.652 11.263 12.652 C10.858 12.652 10.554 12.753 10.25 12.919 L10.425 10.966 L12.967 10.966 L12.967 10.247 L9.688 10.247 L9.466 13.398 L9.918 13.683 C10.305 13.425 10.59 13.287 11.042 13.287 C11.889 13.287 12.442 13.858 12.442 14.826 C12.442 15.812 11.807 16.42 11.005 16.42 C10.222 16.42 9.724 16.06 9.347 15.673 L8.923 16.226 C9.384 16.678 10.028 17.12 11.088 17.12 Z M15.879 16.503 L18.394 13.978 L20.918 16.503 L21.36 16.06 L18.845 13.536 L21.36 11.012 L20.918 10.57 L18.394 13.094 L15.879 10.57 L15.427 11.021 L17.951 13.536 L15.427 16.06 Z","fill":"currentColor","stroke":"none"}]],
    1.5: [["path",{"d":"M1.811 17 L5.514 17 L5.514 16.3 L4.16 16.3 L4.16 10.247 L3.515 10.247 C3.147 10.459 2.714 10.616 2.115 10.726 L2.115 11.26 L3.322 11.26 L3.322 16.3 L1.811 16.3 Z M7.394 17.12 C7.725 17.12 8.002 16.862 8.002 16.484 C8.002 16.097 7.725 15.839 7.394 15.839 C7.053 15.839 6.786 16.097 6.786 16.484 C6.786 16.862 7.053 17.12 7.394 17.12 Z M11.088 17.12 C12.221 17.12 13.299 16.281 13.299 14.807 C13.299 13.315 12.378 12.652 11.263 12.652 C10.858 12.652 10.554 12.753 10.25 12.919 L10.425 10.966 L12.967 10.966 L12.967 10.247 L9.688 10.247 L9.466 13.398 L9.918 13.683 C10.305 13.425 10.59 13.287 11.042 13.287 C11.889 13.287 12.442 13.858 12.442 14.826 C12.442 15.812 11.807 16.42 11.005 16.42 C10.222 16.42 9.724 16.06 9.347 15.673 L8.923 16.226 C9.384 16.678 10.028 17.12 11.088 17.12 Z M15.879 16.503 L18.394 13.978 L20.918 16.503 L21.36 16.06 L18.845 13.536 L21.36 11.012 L20.918 10.57 L18.394 13.094 L15.879 10.57 L15.427 11.021 L17.951 13.536 L15.427 16.06 Z","fill":"currentColor","stroke":"none"}]],
    2: [["path",{"d":"M5.242 17 L9.49 17 L9.49 16.272 L7.564 16.272 C7.223 16.272 6.818 16.309 6.459 16.337 C8.062 14.835 9.167 13.481 9.167 12.108 C9.167 10.91 8.402 10.127 7.196 10.127 C6.348 10.127 5.768 10.533 5.224 11.131 L5.694 11.592 C6.072 11.141 6.541 10.809 7.094 10.809 C7.933 10.809 8.338 11.371 8.338 12.145 C8.338 13.296 7.389 14.651 5.242 16.466 Z M12.041 16.503 L14.557 13.978 L17.081 16.503 L17.523 16.06 L15.008 13.536 L17.523 11.012 L17.081 10.57 L14.557 13.094 L12.041 10.57 L11.59 11.021 L14.114 13.536 L11.59 16.06 Z","fill":"currentColor","stroke":"none"}]],
  };
  for (const button of projects) drawIcon(button, Number(button.dataset.filmProject) < 0
    ? "M19 5 9 12 19 19ZM5 5v14" : "M5 5 15 12 5 19ZM19 5v14");
  let hideTimer;
  let boost = null;
  let keyHold = null;
  let pointerHold = null;
  let suppressClick = false;
  const boostTip = root.querySelector("[data-film-boost-tip]");
  let keyboardActive = false;
  const hideControls = () => {
    if ((keyboardActive && ui.some((node) => node.contains(document.activeElement))) || screen.querySelector("[data-dragging]")) {
      hideTimer = setTimeout(hideControls, 5000);
      return;
    }
    root.dataset.controlsVisible = "false";
    for (const node of ui) node.inert = true;
    closeSpeed();
  };
  screen.addEventListener("keydown", () => { keyboardActive = true; });
  screen.addEventListener("pointerdown", () => { keyboardActive = false; });
  const showControls = () => {
    if (boost || pointerHold?.axis) return;
    clearTimeout(hideTimer);
    root.dataset.gesture = "";
    fitSpeedPanel();
    root.dataset.controlsVisible = "true";
    for (const node of ui) node.inert = false;
    hideTimer = setTimeout(hideControls, 5000);
  };
  const endBoost = (source) => {
    if (!boost || (source && boost.source !== source)) return;
    const previous = boost;
    boost = null;
    root.dataset.accelerating = "false";
    boostTip.dataset.visible = "false";
    boostTip.setAttribute("aria-hidden", "true");
    video.playbackRate = previous.rate;
    if (previous.paused) video.pause();
    showControls();
  };
  const beginBoost = async (source) => {
    if (boost || video.readyState < 1) return;
    const previous = { source, rate: video.playbackRate, paused: video.paused };
    boost = previous;
    clearTimeout(hideTimer);
    closeSpeed();
    root.dataset.controlsVisible = "false";
    root.dataset.accelerating = "true";
    for (const node of ui) node.inert = true;
    boostTip.dataset.visible = "true";
    boostTip.setAttribute("aria-hidden", "false");
    video.playbackRate = 2;
    try {
      await video.play();
      error.hidden = true;
    } catch {
      if (boost === previous) { endBoost(); error.hidden = false; }
    }
  };
  const cancelKeyHold = () => {
    if (keyHold) clearTimeout(keyHold.timer);
    keyHold = null;
  };
  const seekBy = (seconds) => {
    if (Number.isFinite(video.duration) && video.duration > 0) {
      video.currentTime = Math.min(video.duration, Math.max(0, video.currentTime + seconds));
    }
  };
  document.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest?.("input, textarea, select, [contenteditable]:not([contenteditable='false'])")) return;
    if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    keyboardActive = true;
    if (event.key === "ArrowRight") {
      if (!event.repeat && !keyHold && !boost) {
        const hold = { activated: false };
        hold.timer = setTimeout(() => {
          hold.activated = true;
          beginBoost("key");
        }, 1000);
        keyHold = hold;
      }
    } else if (event.key === " ") {
      if (!event.repeat) {
        if (boost) { cancelPreview(); video.pause(); }
        else { cancelKeyHold(); togglePlayback(); }
        showControls();
      }
    } else if (event.key === "ArrowLeft") {
      if (!boost && !event.repeat) { showControls(); seekBy(-1); }
    } else {
      video.volume = Math.min(1, Math.max(0, (video.muted ? 0 : video.volume) + (event.key === "ArrowUp" ? 0.1 : -0.1)));
      video.muted = false;
      showControls();
    }
  }, true);
  document.addEventListener("keyup", (event) => {
    if (event.key === " " && !event.target.closest?.("input, textarea, select, [contenteditable]:not([contenteditable='false'])")) {
      event.preventDefault();
      event.stopPropagation();
    }
    if (event.key !== "ArrowRight") return;
    const hold = keyHold;
    cancelKeyHold();
    if (hold && !hold.activated && !boost) {
      showControls();
      seekBy(1);
    } else endBoost("key");
  }, true);
  const cancelHold = () => {
    if (pointerHold) clearTimeout(pointerHold.timer);
    pointerHold = null;
    // 保留手势种类，避免浮层收起时闪现其他控件。
    root.dataset.gestureActive = "false";
  };
  screen.addEventListener("pointerdown", (event) => {
    suppressClick = false;
    if (event.pointerType === "mouse" || event.button !== 0 || event.target.closest("[data-film-ui]")) return;
    if (pointerHold) { suppressClick = true; cancelHold(); endBoost("pointer"); return; }
    const hold = {
      id: event.pointerId, x: event.clientX, y: event.clientY,
      time: video.currentTime, duration: video.duration, volume: video.muted ? 0 : video.volume,
      width: screen.clientWidth, height: screen.clientHeight, axis: null,
    };
    hold.timer = setTimeout(() => {
      if (pointerHold !== hold) return;
      suppressClick = true;
      beginBoost("pointer");
    }, 1000);
    pointerHold = hold;
  });
  document.addEventListener("pointermove", (event) => {
    const hold = pointerHold;
    if (!hold || hold.id !== event.pointerId || boost) return;
    const dx = event.clientX - hold.x;
    const dy = event.clientY - hold.y;
    if (!hold.axis) {
      if (Math.hypot(dx, dy) <= 10) return;
      suppressClick = true;
      clearTimeout(hold.timer);
      hold.axis = Math.abs(dx) >= Math.abs(dy) ? "seek" : "volume";
      if (hold.axis === "seek" && (!Number.isFinite(hold.duration) || hold.duration <= 0)) { cancelHold(); return; }
      screen.setPointerCapture(event.pointerId);
      clearTimeout(hideTimer);
      closeSpeed();
      root.dataset.controlsVisible = "false";
      root.dataset.gesture = hold.axis;
      root.dataset.gestureActive = "true";
      for (const node of ui) node.inert = true;
    }
    event.preventDefault();
    if (hold.axis === "seek") {
      video.currentTime = Math.min(hold.duration, Math.max(0, hold.time + dx / hold.width * hold.duration));
      updateTime();
    } else {
      video.volume = Math.min(1, Math.max(0, hold.volume - dy / hold.height));
      video.muted = false;
    }
  });
  const releaseHold = (event) => {
    if (pointerHold?.id !== event.pointerId) return;
    cancelHold();
    endBoost("pointer");
  };
  document.addEventListener("pointerup", releaseHold);
  document.addEventListener("pointercancel", releaseHold);
  screen.addEventListener("contextmenu", (event) => {
    if (pointerHold || boost) event.preventDefault();
  });
  const cancelPreview = () => { cancelKeyHold(); cancelHold(); endBoost(); };
  window.addEventListener("blur", cancelPreview);
  document.addEventListener("visibilitychange", () => { if (document.hidden) cancelPreview(); });
  video.addEventListener("ended", cancelPreview);
  video.addEventListener("pause", () => { if (boost && video.paused) cancelPreview(); });
  for (const event of ["pointerenter", "pointermove", "pointerdown", "pointerup", "focusin", "keydown"])
    screen.addEventListener(event, showControls);
  speed.addEventListener("click", () => {
    const open = speed.getAttribute("aria-expanded") !== "true";
    fitSpeedPanel();
    speedPanel.dataset.open = String(open);
    speedPanel.inert = !open;
    speed.setAttribute("aria-expanded", String(open));
  });
  for (const button of rates) button.addEventListener("click", () => {
    video.playbackRate = Number(button.dataset.filmRate);
    closeSpeed();
    speed.focus();
  });
  const updateRate = () => {
    speed.dataset.rate = video.playbackRate === 1 ? "" : `${video.playbackRate}×`;
    speed.setAttribute("aria-label", `播放速度，${video.playbackRate} 倍`);
    drawIcon(speed, speedIcons[video.playbackRate] || speedIcons[1]);
    for (const button of rates) button.setAttribute("aria-pressed", String(Number(button.dataset.filmRate) === video.playbackRate));
  };
  video.addEventListener("ratechange", updateRate);
  window.addEventListener("resize", fitSpeedPanel);
  document.addEventListener("pointerdown", (event) => {
    if (!speed.parentElement.contains(event.target)) closeSpeed();
  });
  screen.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && speed.getAttribute("aria-expanded") === "true") {
      event.preventDefault();
      closeSpeed();
      speed.focus();
    }
  });
  const sliderProps = {
    valuePosition: "none", thickness: 4, activeThickness: 8,
    restOpacity: 1, maxStretch: 12,
    trackColor: "#ffffff40", rangeColor: "#f7f7f7",
  };

  const updatePlayback = () => {
    root.dataset.paused = String(video.paused);
    play.setAttribute("aria-label", video.paused ? "播放" : "暂停");
    const icon = video.paused ? "M8 5 19 12 8 19Z" : "M8 5v14M16 5v14";
    drawIcon(play, icon);
    drawIcon(feedback, icon);
    clearTimeout(feedbackTimer);
    feedback.dataset.visible = "true";
    if (!video.paused) feedbackTimer = setTimeout(() => { feedback.dataset.visible = "false"; }, 1000);
  };

  const togglePlayback = async () => {
    if (!video.paused) {
      video.pause();
      return;
    }
    try {
      await video.play();
      error.hidden = true;
    } catch {
      error.hidden = false;
    }
  };

  const updateTime = () => {
    const duration = formatDuration(video.duration);
    time.textContent = formatDuration(video.currentTime) || "00:00";
    remaining.textContent = `−${formatDuration(Math.max(0, video.duration - video.currentTime)) || "00:00"}`;
    seek.render(createElement(ElasticSlider, {
      ...sliderProps, ariaLabel: "播放进度", value: video.currentTime,
      maxValue: duration ? video.duration : 0, disabled: !duration || video.duration <= 0,
      formatValue: (value) => `${formatDuration(value) || "00:00"} / ${duration || "00:00"}`,
      onChange: (value) => {
        if (Number.isFinite(video.duration)) video.currentTime = value;
      },
    }));
    if (duration) document.querySelector("[data-film-duration]").textContent = duration;
  };

  play.addEventListener("click", togglePlayback);
  screen.addEventListener("click", (event) => {
    if (suppressClick) { suppressClick = false; return; }
    if (boost) return;
    if (!event.target.closest("[data-film-ui]")) {
      showControls();
      togglePlayback();
    }
  });
  video.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      togglePlayback();
    }
  });
  for (const event of ["play", "pause", "ended"]) video.addEventListener(event, updatePlayback);
  for (const event of ["loadedmetadata", "durationchange", "timeupdate"]) video.addEventListener(event, updateTime);
  video.addEventListener("error", () => { error.hidden = false; });

  for (const button of projects) {
    button.addEventListener("click", () => {
      if (!button.disabled && button.dataset.filmUrl) location.assign(button.dataset.filmUrl);
    });
  }
  mute.addEventListener("click", () => {
    if (video.volume === 0) { video.volume = 1; video.muted = false; }
    else video.muted = !video.muted;
  });
  const updateVolume = () => {
    const silent = video.muted || video.volume === 0;
    root.dataset.muted = String(silent);
    mute.setAttribute("aria-pressed", String(silent));
    mute.setAttribute("aria-label", silent ? "取消静音" : "静音");
    drawIcon(mute, silent
      ? "M3 9h4l5-4v14l-5-4H3ZM16 9l6 6m0-6-6 6"
      : "M3 9h4l5-4v14l-5-4H3ZM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14");
    volume.render(createElement(ElasticSlider, {
      ...sliderProps, ariaLabel: "音量", value: silent ? 0 : video.volume,
      maxValue: 1, maxStretch: 8,
      formatValue: (value) => `${Math.round(value * 100)}%`,
      onChange: (value) => { video.muted = false; video.volume = value; },
    }));
  };
  video.addEventListener("volumechange", updateVolume);

  fullscreen.hidden = !document.fullscreenEnabled || typeof root.requestFullscreen !== "function";
  const updateFullscreen = () => {
    const active = document.fullscreenElement === root;
    fullscreen.setAttribute("aria-pressed", String(active));
    fullscreen.setAttribute("aria-label", active ? "退出全屏" : "全屏播放");
    drawIcon(fullscreen, active
      ? "M9 3v6H3m12-6v6h6m0 6h-6v6M3 15h6v6"
      : "M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6");
  };
  fullscreen.addEventListener("click", async () => {
    try {
      if (document.fullscreenElement === root) await document.exitFullscreen();
      else await root.requestFullscreen();
    } catch {
      error.textContent = "暂时无法切换全屏，请使用浏览器的全屏功能。";
      error.hidden = false;
    }
  });
  document.addEventListener("fullscreenchange", () => { updateFullscreen(); showControls(); });
  window.addEventListener("pagehide", () => { cancelPreview(); clearTimeout(hideTimer); clearTimeout(feedbackTimer); video.pause(); });

  speedPanel.hidden = false;
  closeSpeed();
  boostTip.hidden = false;
  boostTip.dataset.visible = "false";
  boostTip.setAttribute("aria-hidden", "true");
  feedback.hidden = false;
  video.controls = false;
  root.dataset.touchGestures = "true";
  for (const node of ui) { node.hidden = false; node.inert = true; }
  updatePlayback();
  updateTime();
  updateVolume();
  updateFullscreen();
  updateRate();
}
