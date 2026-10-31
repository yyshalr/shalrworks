# 第三方库

本目录按《文件管理.xmind》集中保存手动维护的第三方库与组件源码。页面业务脚本和样式仍在 `main/src/`；Vite 和已确认使用的 React / ReactDOM 运行依赖由 `main/package.json` 与 npm 锁文件管理。

## 当前文件与来源

| 库 | 版本 | 文件 | 来源 |
| --- | --- | --- | --- |
| Three.js（旧文件保留，当前不加载） | 0.180.0 | `three.js/three.module.min.js`、`three.js/three.core.min.js`、`three.js/LICENSE` | [官方 npm 发布包](https://registry.npmjs.org/three/-/three-0.180.0.tgz) |
| GSAP | 3.15.0 | `gsap/index.js`、`gsap/gsap-core.js`、`gsap/CSSPlugin.js`、`gsap/ScrollTrigger.js`、`gsap/Observer.js` | [官方 npm 发布包](https://registry.npmjs.org/gsap/-/gsap-3.15.0.tgz) |
| React Bits Depth Carousel / Bounce Cards / Card Swap / Glass Surface / Flux Lines / Particles / Gradient Waves / Masonry / Infinite Menu / Elastic Slider | 提交 `e12c22192ac7b4b452c5e2feb9b586d74765d696` | `react-bits/DepthCarousel.jsx`、`react-bits/DepthCarousel.css`、`react-bits/BounceCards.jsx`、`react-bits/BounceCards.css`、`react-bits/CardSwap.jsx`、`react-bits/CardSwap.css`、`react-bits/GlassSurface.jsx`、`react-bits/GlassSurface.css`、`react-bits/FluxLines.jsx`、`react-bits/FluxLines.css`、`react-bits/Particles.jsx`、`react-bits/Particles.css`、`react-bits/GradientWaves.jsx`、`react-bits/GradientWaves.css`、`react-bits/Masonry.jsx`、`react-bits/Masonry.css`、`react-bits/InfiniteMenu.jsx`、`react-bits/InfiniteMenu.css`、`react-bits/ElasticSlider.jsx`、`react-bits/ElasticSlider.css`、`react-bits/LICENSE.md` | [官方仓库](https://github.com/DavidHDev/react-bits)，本地改动与更新方式见 [组件说明](react-bits/README.md) |
| morphicons | 2.0.0 | `morphicons/react.js` 及依赖分块、LICENSE | [作者仓库](https://github.com/guillermolg00/morphicons)，从用户指定本地包复用，更新方式见 [组件说明](morphicons/README.md) |

Three.js 与 GSAP 文件直接复制自整理前已经安装的对应版本，未修改第三方源码。Three.js 保留 MIT 许可证，GSAP 保留各源文件原有版权和[许可声明](https://gsap.com/standard-license)。

## 引用与更新

`main/vite.config.js` 将 `gsap`、`gsap/ScrollTrigger`、`react-bits/DepthCarousel`、`react-bits/BounceCards`、`react-bits/CardSwap`、`react-bits/GlassSurface`、`react-bits/FluxLines`、`react-bits/Particles`、`react-bits/GradientWaves`、`react-bits/Masonry`、`react-bits/InfiniteMenu`、`react-bits/ElasticSlider`、`morphicons/react` 导入映射到本目录；React / ReactDOM 统一解析到 `main/node_modules/`。旧 Three.js 场景已经移除，文件暂保留，不再提供当前页面导入。构建时由 Vite 一起打包，无需线上另行加载 CDN。

除暂留的旧 Three.js 文件外，本目录只收录当前页面需要的手动维护模块及其完整内部依赖，不包含 Three.js addons 或其他 GSAP 插件。需要额外模块时，从同版本官方发布包补齐依赖并增加对应入口映射。

更新方式为手动替换官方发布包中的整组对应文件，同时更新本表版本与来源，并运行生产构建及浏览器检查。Three.js 的 module/core 文件、GSAP 核心与插件应分别保持同版本，不逐个混用。`npm ci` 安装锁定的构建工具与 React 运行依赖，不更新这里手动维护的源码。
