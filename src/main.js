import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const works = [
  {
    title: "林荫入口",
    image: "/assets/work-01.jpg",
    alt: "绿叶与白色雕塑共同构成的入口",
    kind: "影像与路径",
    description:
      "树影把入口切成明暗两层，白色雕塑从枝叶之间探出，像一段尚未开始的故事。",
  },
  {
    title: "回廊回声",
    image: "/assets/work-02.jpg",
    alt: "林间人群与深色回廊",
    kind: "人物与建筑",
    description:
      "行人沿深色回廊散开，彩色的地面成为唯一方向，远处的树冠收住了视线。",
  },
  {
    title: "水面留白",
    image: "/assets/work-03.jpg",
    alt: "树影之间延伸的白色步道",
    kind: "步道与水面",
    description:
      "白色步道贴着水面向前，人物被压缩成细小的标点，留出大片呼吸的空白。",
  },
  {
    title: "长廊尽头",
    image: "/assets/work-04.jpg",
    alt: "白色长廊掠过深绿色的水面",
    kind: "结构与环境",
    description:
      "长廊以重复的柱列穿过画面，水把结构拉长，抵达的终点反而被藏进了倒影。",
  },
  {
    title: "红瓦倒影",
    image: "/assets/work-05.jpg",
    alt: "红色瓦片与水面反射交叠",
    kind: "材质与光线",
    description:
      "红瓦与浅水互相吞并，建筑只剩折线，颜色成为辨认现场的唯一线索。",
  },
  {
    title: "松林边界",
    image: "/assets/work-06.jpg",
    alt: "松林与草地的开阔边界",
    kind: "林地与边界",
    description:
      "一条浅色小路把草地和松林隔开，细微的坡度让地平线显得比实际更远。",
  },
];

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;
const stage = document.querySelector(".stage");
const sceneState = {
  progress: reducedMotion ? 1 : 0,
};

setupDialog();
setupWorkStories();

if (!reducedMotion) {
  setupLoadSequence();
}

bootScene().finally(() => {
  setupScrollMotion();
  window.addEventListener("load", () => ScrollTrigger.refresh());
});

function setupLoadSequence() {
  if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
    return;
  }

  gsap
    .timeline({ defaults: { ease: "expo.out" } })
    .from(
      ".title-line--a",
      { xPercent: -32, autoAlpha: 0, duration: 1.05 },
      0,
    )
    .from(
      ".title-line--b",
      { xPercent: 32, autoAlpha: 0, duration: 1.05 },
      0.08,
    )
    .from(".hero-foot", { autoAlpha: 0, y: 18, duration: 0.75 }, 0.38)
    .from(".topbar > *", { autoAlpha: 0, y: -8, duration: 0.55 }, 0.18);
}

function setupWorkStories() {
  document.querySelectorAll(".work-card").forEach((card) => {
    const work = works[Number(card.dataset.work)];
    const caption = card.querySelector(".work-card__caption");
    if (!work || !caption) return;

    const story = document.createElement("span");
    story.className = "work-card__story";
    story.textContent = `${work.kind}。${work.description}`;
    caption.append(story);
  });
}

function setupScrollMotion() {
  if (reducedMotion) {
    sceneState.progress = 1;
    stage?.classList.add("is-final");
    return;
  }

  gsap.set(".work-card", { autoAlpha: 0, y: 18 });
  gsap.set(".ending-page", { clipPath: "circle(0% at 82% 65%)" });
  gsap.set(".final-grid", { y: 12 });
  gsap.set(".final-copy > *", {
    y: 18,
  });

  const scrollTimeline = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: ".experience",
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      invalidateOnRefresh: true,
      onUpdate(self) {
        stage?.classList.toggle("is-final", self.progress > 0.96);
      },
    },
  });

  scrollTimeline
    .to(sceneState, { progress: 1, duration: 10 }, 0)
    .to(".title-line--a", { xPercent: 156, duration: 3.05 }, 0.3)
    .to(".title-line--b", { xPercent: -156, duration: 3.05 }, 0.3)
    .to(".display-title", { autoAlpha: 0, duration: 0.7 }, 2.8)
    .to(".hero-foot", { autoAlpha: 0, y: 18, duration: 1.2 }, 0)
    .to(
      ".ending-page",
      {
        clipPath: "circle(150% at 82% 65%)",
        duration: 1.5,
      },
      8.15,
    )
    .to(
      ".final-copy > *",
      { y: 0, duration: 0.9, stagger: 0.08, ease: "expo.out" },
      7.8,
    )
    .to(".final-grid", { y: 0, duration: 0.9, ease: "expo.out" }, 7.8)
    .to(
      ".work-card",
      { autoAlpha: 1, y: 0, duration: 1, stagger: 0.03 },
      7.9,
    );
}

function setupDialog() {
  const dialog = document.querySelector("#work-dialog");
  if (!dialog) return;

  const image = document.querySelector("#dialog-image");
  const title = document.querySelector("#dialog-title");
  const description = document.querySelector("#dialog-description");
  const tabs = [...document.querySelectorAll("[data-dialog-work]")];
  const closeButton = dialog.querySelector("[data-dialog-close]");

  const selectWork = (index) => {
    const work = works[index];
    if (!work) return;

    tabs.forEach((tab, tabIndex) => {
      tab.setAttribute("aria-selected", String(tabIndex === index));
      tab.tabIndex = tabIndex === index ? 0 : -1;
    });

    image.src = work.image;
    image.alt = work.alt;
    title.textContent = `${work.title} / ${work.kind}`;
    description.textContent = work.description;
  };

  const openDialog = (index = 0) => {
    selectWork(index);
    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
  };

  document.querySelectorAll("[data-dialog-open]").forEach((button) => {
    button.addEventListener("click", () => openDialog(0));
  });

  document.querySelectorAll("[data-work]").forEach((button) => {
    button.addEventListener("click", () => {
      openDialog(Number(button.dataset.work));
    });
  });

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectWork(index));
  });

  dialog.querySelector(".dialog-list")?.addEventListener("keydown", (event) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
      return;
    }

    event.preventDefault();
    const current = tabs.findIndex((tab) => tab.tabIndex === 0);
    let next = current;

    if (event.key === "ArrowDown") next = (current + 1) % tabs.length;
    if (event.key === "ArrowUp") next = (current - 1 + tabs.length) % tabs.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = tabs.length - 1;

    selectWork(next);
    tabs[next].focus();
  });

  closeButton?.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
}

async function bootScene() {
  const canvas = document.querySelector("#webgl");
  if (!(canvas instanceof HTMLCanvasElement)) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: "high-performance",
    });
  } catch {
    document.documentElement.classList.add("no-webgl");
    throw new Error("WebGL is unavailable");
  }

  renderer.setClearColor(0xffffff, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0xffffff, 0.026);

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 80);
  camera.position.set(0, 0.4, 16);

  const root = new THREE.Group();
  root.rotation.set(0.1, -0.18, -0.055);
  scene.add(root);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x8f8f8f, 1.65));

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.7);
  keyLight.position.set(4, 7, 10);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(0xd8d8d8, 16, 30, 1.8);
  rimLight.position.set(-5, -3, 6);
  scene.add(rimLight);

  const ribbonColors = [0x151515, 0x707070, 0xb0b0b0];
  const ribbonCurves = ribbonColors.map((_, index) => makeSpiral(index));
  const centerCurve = makeSpiral(1);
  const ribbonMeshes = [];
  const runnerMeshes = [];

  centerCurve && addCoreSpiral(root, centerCurve);

  ribbonCurves.forEach((curve, index) => {
    const geometry = makeRibbonGeometry(curve, 0.2 + index * 0.018, 260);
    const material = new THREE.MeshStandardMaterial({
      color: ribbonColors[index],
      emissive: ribbonColors[index],
      emissiveIntensity: 0.07,
      metalness: 0.16,
      roughness: 0.42,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.frustumCulled = false;
    root.add(mesh);
    ribbonMeshes.push(mesh);

    for (let runnerIndex = 0; runnerIndex < 3; runnerIndex += 1) {
      const runnerMaterial = new THREE.MeshBasicMaterial({
        color: ribbonColors[index],
      });
      const runner = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.052, 0),
        runnerMaterial,
      );
      runner.userData = {
        curve,
        offset: runnerIndex / 3 + index * 0.045,
      };
      root.add(runner);
      runnerMeshes.push(runner);
    }
  });

  await document.fonts.ready;
  const imageElements = await Promise.all(
    works.map((work) => loadImage(work.image)),
  );

  const cardGeometry = new THREE.PlaneGeometry(1.82, 2.427);
  const cardAnchors = [0.11, 0.245, 0.37, 0.505, 0.65, 0.795];
  const cards = works.map((work, index) => {
    const texture = makeCardTexture(
      imageElements[index],
      work,
      index,
      renderer.capabilities.getMaxAnisotropy(),
    );
    const material = new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      toneMapped: false,
    });
    const mesh = new THREE.Mesh(cardGeometry, material);
    const pathPoint = centerCurve.getPointAt(cardAnchors[index]);
    const pathTangent = centerCurve.getTangentAt(cardAnchors[index]);
    const outward = new THREE.Vector3(0, 1, 0)
      .cross(pathTangent)
      .normalize();

    pathPoint.add(outward.multiplyScalar(index % 2 === 0 ? 0.38 : -0.38));
    mesh.position.copy(pathPoint);
    mesh.rotation.set(
      (index % 2 ? 1 : -1) * 0.08,
      (index % 2 ? 1 : -1) * 0.1,
      (index - 2.5) * 0.018,
    );
    mesh.userData.pathPoint = pathPoint;
    mesh.userData.spawnPoint = pathPoint
      .clone()
      .add(
        new THREE.Vector3(
          index % 2 === 0 ? -4.5 : 4.5,
          -11.5,
          -1.5,
        ),
      );
    mesh.frustumCulled = false;
    root.add(mesh);
    return mesh;
  });

  const sizes = {
    width: window.innerWidth,
    height: window.innerHeight,
    pixelRatio: Math.min(window.devicePixelRatio, 1.75),
  };

  const resize = () => {
    sizes.width = window.innerWidth;
    sizes.height = window.innerHeight;
    sizes.pixelRatio = Math.min(window.devicePixelRatio, 1.75);
    renderer.setPixelRatio(sizes.pixelRatio);
    renderer.setSize(sizes.width, sizes.height, false);
    camera.aspect = sizes.width / sizes.height;
    camera.updateProjectionMatrix();
  };

  resize();
  window.addEventListener("resize", resize);

  const clock = new THREE.Clock();
  const stagedPosition = new THREE.Vector3();
  let animationFrame = 0;

  const render = () => {
    animationFrame = requestAnimationFrame(render);
    const elapsed = clock.getElapsedTime();
    const progress = THREE.MathUtils.clamp(sceneState.progress, 0, 1);
    const compact = window.innerWidth < 760;

    const spiralTurn = easeInOut(clamp01((progress - 0.025) / 0.69));
    root.rotation.y = -0.18 + spiralTurn * Math.PI * 2;
    root.rotation.x = THREE.MathUtils.lerp(0.1, 0, clamp01(progress / 0.72));
    root.rotation.z = THREE.MathUtils.lerp(-0.055, 0, progress / 0.72);
    root.position.y = Math.sin(progress * Math.PI) * 0.45;
    root.position.z = -0.85 * easeInOut(clamp01((progress - 0.2) / 0.55));
    const exit = easeInOut(clamp01((progress - 0.78) / 0.18));
    root.position.x = exit * 9.5;
    root.position.y -= exit * 6.2;
    root.position.z += exit * 1.2;
    root.rotation.z -= exit * 0.72;

    const travel = easeInOut(clamp01(progress / 0.66));
    const settle = easeInOut(clamp01((progress - 0.64) / 0.34));
    camera.position.x =
      Math.sin(travel * Math.PI * 2.2) * 0.62 * (1 - settle);
    camera.position.y =
      0.35 +
      Math.sin(travel * Math.PI) * 0.58 * (1 - settle) +
      settle * 0.18;
    camera.position.z = compact
      ? THREE.MathUtils.lerp(18.5, 16.2, settle)
      : THREE.MathUtils.lerp(16.2, 12.2, settle);
    camera.lookAt(compact ? 0 : settle * 0.35, 0, -1.5);

    runnerMeshes.forEach((runner, runnerIndex) => {
      const { curve, offset } = runner.userData;
      const pointT = (0.06 + progress * 1.85 + offset) % 1;
      const point = curve.getPointAt(pointT);
      runner.position.copy(point);
      const pulse = 0.72 + Math.sin(pointT * Math.PI * 8) * 0.24;
      runner.scale.setScalar(pulse);
      runner.rotation.y = elapsed * 0.2 + runnerIndex * 0.4;
    });

    const finalTargets = makeFinalTargets(compact);

    cards.forEach((card, index) => {
      const emerge = easeOut(
        clamp01(
          (progress - (0.29 + index * 0.024)) / (0.21 + index * 0.007),
        ),
      );
      const fly = easeInOut(
        clamp01(
          (progress - (0.62 + index * 0.006)) / (0.18 + index * 0.004),
        ),
      );
      const pathPoint = card.userData.pathPoint;
      const float = Math.sin(elapsed * 0.55 + index * 0.9) * 0.018;

      stagedPosition
        .copy(card.userData.spawnPoint)
        .lerp(pathPoint, emerge);
      card.position.lerpVectors(stagedPosition, finalTargets[index], fly);
      card.position.y += float * (1 - fly);
      card.position.z += Math.sin(index * Math.PI) * 0.055 * fly;

      const pathScale = THREE.MathUtils.lerp(0.08, 0.62, emerge);
      const finalScale = 1;
      card.scale.setScalar(THREE.MathUtils.lerp(pathScale, finalScale, fly));
      card.rotation.x = THREE.MathUtils.lerp(
        (index % 2 ? 1 : -1) * 0.08,
        0,
        fly,
      );
      card.rotation.y = THREE.MathUtils.lerp(
        (index % 2 ? 1 : -1) * 0.1,
        0,
        fly,
      );
      card.rotation.z = THREE.MathUtils.lerp(
        (index - 2.5) * 0.018,
        (index % 3 - 1) * 0.006,
        fly,
      );

      const fadeForDom = 1 - easeInOut(clamp01((progress - 0.89) / 0.06));
      card.material.opacity = emerge * fadeForDom;
    });

    renderer.render(scene, camera);
  };

  render();

  window.addEventListener("pagehide", () => {
    cancelAnimationFrame(animationFrame);
    window.removeEventListener("resize", resize);
  });
}

function makeSpiral(index) {
  const points = [];
  const phase = (index - 1) * 0.065;
  const radiusOffset = (index - 1) * 0.085;

  for (let step = 0; step <= 72; step += 1) {
    const t = step / 72;
    const angle = -Math.PI * 0.18 + t * Math.PI * 4.12 + phase;
    const radius =
      4.35 + Math.sin(t * Math.PI * 1.7) * 0.42 + radiusOffset;

    points.push(
      new THREE.Vector3(
        Math.cos(angle) * radius,
        -6.15 + t * 12.3,
        -1.15 + Math.sin(angle) * radius * 0.62,
      ),
    );
  }

  return new THREE.CatmullRomCurve3(points, false, "catmullrom", 0.48);
}

function makeRibbonGeometry(curve, width, segments) {
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let step = 0; step <= segments; step += 1) {
    const t = step / segments;
    const point = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t).normalize();
    const across = new THREE.Vector3(0, 1, 0).cross(tangent).normalize();

    if (across.lengthSq() < 0.001) across.set(1, 0, 0);

    const taper = 0.82 + Math.sin(t * Math.PI) * 0.25;
    const halfWidth = width * taper * 0.5;
    positions.push(
      point.x - across.x * halfWidth,
      point.y - across.y * halfWidth,
      point.z - across.z * halfWidth,
      point.x + across.x * halfWidth,
      point.y + across.y * halfWidth,
      point.z + across.z * halfWidth,
    );
    uvs.push(t, 0, t, 1);

    if (step < segments) {
      const base = step * 2;
      indices.push(base, base + 2, base + 1, base + 2, base + 3, base + 1);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function addCoreSpiral(root, curve) {
  const geometry = new THREE.TubeGeometry(curve, 280, 0.011, 5, false);
  const material = new THREE.MeshBasicMaterial({
    color: 0x1b1b1b,
    transparent: true,
    opacity: 0.34,
  });
  root.add(new THREE.Mesh(geometry, material));
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

function makeCardTexture(image, work, index, maxAnisotropy) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 1600;
  const context = canvas.getContext("2d");

  context.fillStyle = "#151515";
  context.fillRect(0, 0, canvas.width, canvas.height);
  drawImageCover(context, image, 0, 0, 1200, 1290);

  const panelTop = 1290;
  context.fillStyle = "#151515";
  context.fillRect(0, panelTop, 1200, 310);

  context.fillStyle =
    ["#f7f7f7", "#b8b8b8", "#777777"][index % 3] ?? "#f7f7f7";
  context.fillRect(0, panelTop, 16, 310);

  context.fillStyle = "#f7f7f7";
  context.font =
    '700 64px "General Sans", "PingFang SC", "Hiragino Sans GB", sans-serif';
  context.fillText(work.title, 50, panelTop + 105);

  context.fillStyle = "#b8b8b8";
  context.font = '500 30px "General Sans", "PingFang SC", sans-serif';
  context.fillText(work.kind, 52, panelTop + 164);

  context.fillStyle = "#f7f7f7";
  context.font = '500 30px "General Sans", "Helvetica Neue", sans-serif';
  context.textAlign = "right";
  context.fillText("2026", 1148, panelTop + 105);
  context.textAlign = "left";

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy);
  return texture;
}

function drawImageCover(context, image, x, y, width, height) {
  const sourceRatio = image.naturalWidth / image.naturalHeight;
  const targetRatio = width / height;
  let sourceWidth = image.naturalWidth;
  let sourceHeight = image.naturalHeight;
  let sourceX = 0;
  let sourceY = 0;

  if (sourceRatio > targetRatio) {
    sourceWidth = image.naturalHeight * targetRatio;
    sourceX = (image.naturalWidth - sourceWidth) * 0.5;
  } else {
    sourceHeight = image.naturalWidth / targetRatio;
    sourceY = (image.naturalHeight - sourceHeight) * 0.5;
  }

  context.drawImage(
    image,
    sourceX,
    sourceY,
    sourceWidth,
    sourceHeight,
    x,
    y,
    width,
    height,
  );
}

function makeFinalTargets(compact) {
  const width = 1.82;
  const height = 2.427;
  const gap = compact ? 0.1 : 0.12;
  const centerX = compact ? 0 : 1.88;
  const centerY = compact ? 0.05 : 0;
  const targets = [];

  for (let index = 0; index < 6; index += 1) {
    const column = index % 3;
    const row = Math.floor(index / 3);
    targets.push(
      new THREE.Vector3(
        centerX + (column - 1) * (width + gap),
        centerY + (0.5 - row) * (height + gap),
        3.48,
      ),
    );
  }

  return targets;
}

function clamp01(value) {
  return Math.min(1, Math.max(0, value));
}

function easeOut(value) {
  return 1 - Math.pow(1 - value, 4);
}

function easeInOut(value) {
  return value < 0.5
    ? 4 * value * value * value
    : 1 - Math.pow(-2 * value + 2, 3) / 2;
}
