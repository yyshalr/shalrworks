# morphicons 2.0.0 — React runtime

来源：[guillermolg00/morphicons](https://github.com/guillermolg00/morphicons)，获取日期 2026-10-29。按用户指定，从本机 `/Users/yaoyaoshallr/node_modules/morphicons` 2.0.0 复用 React 入口及其完整运行依赖图，保留原始 JavaScript 与 MIT LICENSE。

文件为原包 dist/ 中的 react.js、dom.js、controller--7SSBggk.js、normalize-CYnN3Npw.js、resample-CXlaZ5ZQ.js、spring-B_P92nf6.js、region.js、region-BjECuWZR.js。包含原包的动态 region 分块，未复制未使用的其他框架绑定。package.json 仅记录版本、ESM 和 tree shaking 元数据，不作为独立组件包发布。

Vite 将 `morphicons/react` 映射到本目录，React 统一解析为 main/ 已安装版本，运行与部署不依赖用户目录中的 node_modules。业务接入在 `main/src/photo-works.jsx`：自有的播放、暂停、上一幅和下一幅短 SVG 路径由 MorphIcon 渲染，中间图标随轮播状态变形；不引入其他图标库，`reducedMotion="user"` 跟随系统偏好，原生按钮负责名称及键盘访问。

更新方式：手动重拷。从官方包选定版本后，以 dist/react.js 为入口递归核对静态和动态的相对模块引用，更新整组依赖及 LICENSE，记录版本和获取来源；构建并验证暂停/继续形变、前后切换、减少动态效果与销毁清理。当前代码与用户指定本地包逐文件比对一致。

视频详情模板在 `main/src/video-detail.js` 复用同一入口：播放/暂停、快退/快进、静音、变速入口和全屏状态使用 MorphIcon，原生按钮保持无障碍名称；`reducedMotion="user"`，无需重复拷贝或新增依赖。

视频详情的变速入口在默认图标与 0.5× / 1.5× / 2× 的 思源黑体 字体 SVG 轮廓之间变形（通过本机 CoreText 一次性生成、运行时不依赖系统字体或新增包）；中央播放反馈改为无底色、非按钮的 MorphIcon，播放后显示 1 秒再渐隐。
