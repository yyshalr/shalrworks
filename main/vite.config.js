import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";
import { basename, dirname, join, resolve } from "node:path";
import { escapeHtml, loadVideoProjects, prepareVideoProjects, renderVideoDetail, templatePath, videoCatalog } from "./scripts/video-projects.js";
import { imageCatalog, imageTemplatePath, loadImageProjects, prepareImageProjects, renderImageDetail } from "./scripts/image-projects.js";
import { cleanBuildOutput, writeBuildAssets } from "./scripts/build-assets.js";

const sharedLibraries = fileURLToPath(new URL("../src/", import.meta.url));
const homeEntry = fileURLToPath(new URL("./index.html", import.meta.url));
const imagesEntry = fileURLToPath(new URL("./images contents/index.html", import.meta.url));
const videosEntry = fileURLToPath(new URL("./videos contents/index.html", import.meta.url));
const repository = fileURLToPath(new URL("../", import.meta.url));
const videoTemplate = fileURLToPath(new URL(`../${templatePath}`, import.meta.url));
const imageTemplate = fileURLToPath(new URL(`../${imageTemplatePath}`, import.meta.url));
const projects = loadVideoProjects(repository);
const catalog = videoCatalog(projects);
const artProjects = loadImageProjects(repository);
const artCatalog = imageCatalog(artProjects);
const detailEntries = Object.fromEntries([...projects, ...artProjects].map((project) => [
  `${project.type}-${project.id}`,
  fileURLToPath(new URL(`./.generated/${project.type === "video" ? "videos" : "images"}/${encodeURIComponent(project.id)}/index.html`, import.meta.url)),
]));

function projectForPath(pathname, trailingSlash = true) {
  try {
    const decoded = decodeURIComponent(pathname);
    return [...projects, ...artProjects].find((project) => {
      const url = decodeURIComponent(project.url);
      return decoded === (trailingSlash ? url : url.slice(0, -1)) || (trailingSlash && decoded === `${url}index.html`);
    });
  } catch { return undefined; }
}

function redirectCatalog(request, response, next) {
  const pathname = request.url.split("?")[0];
  if (pathname === "/images" || pathname === "/videos" || projectForPath(pathname, false)) {
    response.writeHead(308, { Location: request.url.replace(pathname, `${pathname}/`) });
    response.end();
    return;
  }
  next();
}

const contentsPages = {
  name: "contents-pages",
  enforce: "post",
  configResolved(config) {
    if (config.command === "build" && (resolve(config.root, config.build.outDir) !== resolve(repository, "main/dist") || config.build.emptyOutDir !== false || config.build.copyPublicDir !== false)) {
      throw new Error("dist 包含唯一作品素材：不得更改输出目录、启用 emptyOutDir 或默认 public 复制");
    }
  },
  config() {
    prepareVideoProjects(repository, projects);
    prepareImageProjects(repository, artProjects);
  },
  writeBundle(options) {
    writeBuildAssets(repository, options.dir);
  },
  resolveId(id) {
    if (id === "virtual:video-catalog") return "\0virtual:video-catalog";
    if (id === "virtual:image-catalog") return "\0virtual:image-catalog";
  },
  load(id) {
    if (id === "\0virtual:video-catalog") return `export default ${JSON.stringify(catalog)};`;
    if (id === "\0virtual:image-catalog") return `export default ${JSON.stringify(artCatalog)};`;
  },
  configureServer(server) {
    const materials = ["videos", "images"].map((category) => join(repository, "Material", category));
    server.watcher.add(materials);
    server.watcher.on("all", (event, file) => {
      if (["add", "change", "unlink"].includes(event) && basename(file) === "project.json" && materials.includes(dirname(dirname(resolve(file))))) {
        // Reuse Vite's restart to refresh the catalog, routes and generated assets together.
        return server.restart().catch((error) => server.config.logger.error(error.stack || error.message));
      }
    });
    server.middlewares.use(redirectCatalog);
    server.middlewares.use((request, response, next) => {
      const pathname = request.url.split("?")[0];
      const category = pathname.split("/")[1];
      const project = projectForPath(pathname);
      if (project) {
        request.url = request.url.replace(pathname, `/.generated/${project.type === "video" ? "videos" : "images"}/${encodeURIComponent(project.id)}/index.html`);
      }
      if (["images", "videos"].includes(category) &&
          (pathname === `/${category}/` || pathname === `/${category}/index.html`)) {
        request.url = request.url.replace(`/${category}`, `/${category}%20contents`);
      }
      next();
    });
  },
  configurePreviewServer(server) {
    server.middlewares.use(redirectCatalog);
  },
  transformIndexHtml(html, context) {
    if (context.filename === videoTemplate && projects[0]) {
      return renderVideoDetail(html, projects[0], projects, true);
    }
    if (context.filename === imageTemplate) {
      if (artProjects[0]) return renderImageDetail(html, artProjects[0], artProjects, true);
      return html.replace(/<main>[\s\S]*?<\/main>/, '<main class="art-heading"><h1>暂无可预览的美术项目</h1><p>请先完成素材和 project.json 入库。</p></main>')
        .replaceAll("{{title}}", "美术作品模板").replaceAll("{{description}}", "SHALR 美术作品模板。")
        .replaceAll("{{robots}}", '<meta name="robots" content="noindex" />');
    }
    if (context.filename === homeEntry) {
      const firstVideo = catalog[0];
      const videoInfo = firstVideo ? `
        <p class="video-work-eyebrow">VIDEO WORKS / ${firstVideo.year}</p>
        <h3 class="video-work-title">${escapeHtml(firstVideo.title)}</h3>
        <p class="video-work-about"><span>${firstVideo.duration}</span><span>ABOUT THE FILM</span></p>
        <p class="video-work-description">${escapeHtml(firstVideo.description)}</p>
        <dl class="video-work-metadata">
          <div><dt>类别</dt><dd>${escapeHtml(firstVideo.kind)}</dd></div>
          <div><dt>软件</dt><dd>${escapeHtml(firstVideo.software)}</dd></div>
        </dl>` : "";
      return html.replace("<!-- home-image-works -->", artCatalog.length ? artCatalog.map((work) => `
        <a class="work-card" href="${escapeHtml(work.url)}">
          <img src="${escapeHtml(work.image)}" alt="${escapeHtml(work.title)}" width="${work.width}" height="${work.height}" loading="lazy" />
          <span class="work-card__caption"><strong>${escapeHtml(work.title)}</strong><span>${work.year}</span></span>
        </a>`).join("") : '<p class="photo-empty">暂无美术作品</p>').replace("<!-- home-video-info -->", videoInfo)
        .replace("<!-- home-video-works -->", catalog.length ? catalog.map((work) => `
          <a class="home-video-card" href="${escapeHtml(work.url)}">
            <span class="home-video-card__cover"><img src="${escapeHtml(work.poster)}" alt="${escapeHtml(work.title)} 视频封面" width="${work.width}" height="${work.height}" loading="lazy" /></span>
            <span>${escapeHtml(work.title)} · ${work.duration}</span>
          </a>`).join("") : '<p class="home-video-empty">暂无视频作品</p>');
    }
    if (context.filename === videosEntry) {
      const cards = catalog.map((work) => `
        <article class="image-work" data-category="${work.category}">
          <a class="image-work__preview video-tile" href="${escapeHtml(work.url)}" aria-label="查看视频 ${escapeHtml(work.title)}">
            <div class="image-work__cover">
              <img src="${escapeHtml(work.poster)}" alt="${escapeHtml(work.title)} 视频封面" width="${work.width}" height="${work.height}" loading="lazy" />
              <span class="video-work__play" aria-hidden="true"></span>
              <span class="video-work__duration" data-video-duration>${work.duration}</span>
            </div>
            <div class="image-work__heading">
              <h2>${escapeHtml(work.title)}</h2>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18 18 6M7 6h11v11" /></svg>
            </div>
            <p data-video-meta="${escapeHtml(work.id)}">${escapeHtml(work.kind)} / ${work.year} · ${work.duration}</p>
          </a>
        </article>`).join("");
      return html.replace("<!-- video-works -->", cards)
        .replace("<!-- video-count -->", `${String(catalog.length).padStart(2, "0")} 部作品`);
    }
    if (context.filename !== imagesEntry) return html;
    // 在开发与构建时生成完整 HTML，让无脚本浏览也能显示作品。
    const cards = artCatalog.map((work, index) => `
      <article class="image-work" data-category="${work.category}">
        <a class="image-work__preview" href="${escapeHtml(work.url)}" aria-label="查看${escapeHtml(work.title)}">
          <div class="image-work__cover" style="aspect-ratio: ${work.width} / ${work.height}">
            <img src="${escapeHtml(work.image)}" alt="${escapeHtml(work.title)} 美术作品" width="${work.width}" height="${work.height}" ${index < 2 ? 'fetchpriority="high"' : 'loading="lazy"'} />
          </div>
          <div class="image-work__heading">
            <h2>${escapeHtml(work.title)}</h2>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18 18 6M7 6h11v11" /></svg>
          </div>
          <p>${escapeHtml(work.kind)} / ${work.year}</p>
        </a>
      </article>`).join("");
    return html.replace("<!-- image-works -->", cards)
      .replace("<!-- image-count -->", `${String(artCatalog.length).padStart(2, "0")} 组作品`)
      .replace('class="images-empty" hidden', `class="images-empty"${artCatalog.length ? " hidden" : ""}`)
      .replace('class="images-pagination"', `class="images-pagination"${artCatalog.length ? "" : " hidden"}`);
  },
  generateBundle(options, bundle, isWrite) {
    if (isWrite) {
      if (resolve(options.dir) !== resolve(repository, "main/dist")) throw new Error("作品素材库固定在 main/dist，不支持其他构建输出目录");
      cleanBuildOutput(options.dir);
    }
    for (const category of ["images", "videos"]) {
      const page = bundle[`${category} contents/index.html`];
      if (!page) continue;
      delete bundle[page.fileName];
      page.fileName = `${category}/index.html`;
      bundle[page.fileName] = page;
    }
    for (const page of Object.values(bundle)) {
      if (!/^\.generated\/(?:videos|images)\/.+\/index\.html$/.test(page.fileName)) continue;
      delete bundle[page.fileName];
      page.fileName = page.fileName.replace(/^\.generated\//, "");
      bundle[page.fileName] = page;
    }
  },
};

export default defineConfig({
  base: "/",
  appType: "mpa",
  plugins: [contentsPages],
  build: {
    // dist/assets/generated-* is the persistent media store, never an emptyable cache.
    emptyOutDir: false,
    copyPublicDir: false,
    rollupOptions: {
      input: {
        main: homeEntry,
        images: imagesEntry,
        videos: videosEntry,
        ...detailEntries,
      },
    },
  },
  resolve: {
    dedupe: ["react", "react-dom"],
    alias: [
      {
        find: /^react-bits\/DepthCarousel$/,
        replacement: `${sharedLibraries}react-bits/DepthCarousel.jsx`,
      },
      {
        find: /^react-bits\/BounceCards$/,
        replacement: `${sharedLibraries}react-bits/BounceCards.jsx`,
      },
      {
        find: /^react-bits\/CardSwap$/,
        replacement: `${sharedLibraries}react-bits/CardSwap.jsx`,
      },
      {
        find: /^react-bits\/GlassSurface$/,
        replacement: `${sharedLibraries}react-bits/GlassSurface.jsx`,
      },
      {
        find: /^react-bits\/FluxLines$/,
        replacement: `${sharedLibraries}react-bits/FluxLines.jsx`,
      },
      {
        find: /^react-bits\/Particles$/,
        replacement: `${sharedLibraries}react-bits/Particles.jsx`,
      },
      {
        find: /^morphicons\/react$/,
        replacement: `${sharedLibraries}morphicons/react.js`,
      },
      {
        find: /^react-bits\/GradientWaves$/,
        replacement: `${sharedLibraries}react-bits/GradientWaves.jsx`,
      },
      {
        find: /^react-bits\/Masonry$/,
        replacement: `${sharedLibraries}react-bits/Masonry.jsx`,
      },
      {
        find: /^react-bits\/InfiniteMenu$/,
        replacement: `${sharedLibraries}react-bits/InfiniteMenu.jsx`,
      },
      { find: /^react-bits\/ElasticSlider$/, replacement: `${sharedLibraries}react-bits/ElasticSlider.jsx` },
      { find: /^gsap$/, replacement: `${sharedLibraries}gsap/index.js` },
      {
        find: /^gsap\/ScrollTrigger$/,
        replacement: `${sharedLibraries}gsap/ScrollTrigger.js`,
      },
    ],
  },
  server: {
    fs: {
      allow: [fileURLToPath(new URL("./", import.meta.url)), sharedLibraries],
    },
  },
});
