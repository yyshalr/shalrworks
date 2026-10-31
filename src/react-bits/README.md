# React Bits 组件

来源：[官方组件](https://reactbits.dev/components/card-swap)，仓库 `DavidHDev/react-bits`。

固定上游提交：`e12c22192ac7b4b452c5e2feb9b586d74765d696`（2026-10-19）。获取日期：2026-10-29。

文件来源：

- `src/content/Components/CardSwap/CardSwap.jsx`
- `src/content/Components/CardSwap/CardSwap.css`
- 仓库根目录 `LICENSE.md`，完整保留 MIT + Commons Clause 条款与版权声明。

本地调整仅包括：移除 Next.js 的 `use client` 指令；增加 React 默认导入以使用 Vite 的 JSX 转换；移除默认演示图片及 Hugeicons 导入，改由站点传入真实作品数据；将组件区域标签改为中文。新增可选 `layoutRef`：用布局占位测量叠卡大小、位置和指针坐标，让交互根节点铺满整个 Photo Works 区段；同时观察占位尺寸变化。占位上的 `--swap-align-top: 1` 将静止叠卡顶角对齐占位顶边，并输出 `--swap-rest-bottom` 供占位内的控制条保持 27px 间距；窄屏保持居中定位。弹簧、换卡顺序、拖拽判定和暂停逻辑沿用原版。

站点接入在 `main/src/photo-works.jsx`：控制轮播暂停与键盘焦点，背景独立运行，减少动态效果时改为静态六图，保留无脚本 HTML。React / ReactDOM 由 `main/package.json` 与锁文件管理；不引入 React 路由。

更新方式：手动从官方仓库选定提交，成组检查并更新 JSX、CSS 和 LICENSE，对照上述本地差异重新合并，更新本文件的提交和日期；执行构建并验证自动轮播、拖拽、暂停、键盘、卡片选择、响应式、减少动态效果和跨页返回。不要将本目录单独作为组件包分发。

## Glass Surface

来源：[官方组件](https://reactbits.dev/components/glass-surface)，同一固定提交 `e12c22192ac7b4b452c5e2feb9b586d74765d696`，2026-10-29 手动获取 `src/content/Components/GlassSurface/GlassSurface.jsx` 与 `GlassSurface.css`。共用本目录完整 `LICENSE.md`。

本地仅移除 Next.js 的 `use client`，补充 React 默认导入和来源注释。站点用原版面板包裹三个原生轮播按钮；不指定外部背景或形状，不增加依赖。支持时采用 SVG 折射，否则由组件自身回退为毛玻璃；不启用可选 WebGL 背景渲染。

更新方式：手动从上述官方目录成组重拷 JSX/CSS，核对同提交许可与本地差异；与 Card Swap 一起验证按钮、焦点、暂停和响应式。全屏边缘羽化及高斯模糊由 `main/src/styles.css` 控制，控制条和标题不进入边缘遮罩。

## Flux Lines

来源：[官方背景](https://reactbits.dev/backgrounds/flux-lines)，同一固定提交 `e12c22192ac7b4b452c5e2feb9b586d74765d696`；2026-10-29 手动获取 `src/content/Backgrounds/FluxLines/FluxLines.jsx` 与 `FluxLines.css`。共用本目录 LICENSE。

本地仅移除 Next.js 的 `use client`，补充 React 默认导入和来源注释。原生 WebGL2 背景无其他库依赖；站点使用白底浅灰线条，仅减少动态效果暂停时间推进，轮播的暂停和键盘焦点不影响背景；离屏或页面不可见时由原组件自行停止渲染；系统偏好变化时重新挂载以更新原版的静态 reduce 值。无 WebGL2 时保留页面白底与内容。

更新方式：手动从上述官方目录同提交成组重拷 JSX/CSS，核对许可与有限本地差异，检查背景实际像素、离屏/暂停、系统减少动态效果及资源清理。

## Particles

来源：[官方背景](https://reactbits.dev/backgrounds/particles)，同一固定提交 `e12c22192ac7b4b452c5e2feb9b586d74765d696`；2026-10-29 手动获取 `src/content/Backgrounds/Particles/Particles.jsx` 与 `Particles.css`，共用本目录 LICENSE。

本地移除 Next.js 的 `use client`，补充 React 默认导入和来源注释；可见性判定使用 `intersectionRatio >= 0.001` 并同步设置观察阈值，避免零面积边界运行，并确保从边界进入时重新启动。原生 WebGL2 无其他运行库依赖。

站点接入在 `main/src/video-background.jsx`，在 Video Works 下层渲染，lightMode、默认 200 粒子、opacity 0.55、pixelRatio 1；不接收指针点击，关闭鼠标位移和点击爆发，保留视频卡片操作。减少动态效果时静止，偏好变化重新挂载。无 WebGL2 或禁用脚本时保留原浅色底与视频内容。

更新方式：从上述固定官方目录手动成组重拷 JSX/CSS，核对 LICENSE 和本地差异；验证真实粒子像素、入屏/离屏、减少动态效果、视频点击与 GPU 资源清理。

## Gradient Waves

来源：[官方背景](https://reactbits.dev/backgrounds/gradient-waves)，同一固定提交 `e12c22192ac7b4b452c5e2feb9b586d74765d696`；2026-10-29 手动获取 `src/content/Backgrounds/GradientWaves/GradientWaves.jsx` 与 `GradientWaves.css`，共用本目录 LICENSE。

本地移除 Next.js 的 `use client`，补充 React 默认导入和来源注释；与 Particles 一样以 `intersectionRatio >= 0.001` 和对应观察阈值判断可见性；增加系统减少动态效果的变化监听与卸载清理，让静止后切回正常模式能重新启动。着色器及其波浪、光照逻辑保持原版。原生 WebGL2，无新增 npm 依赖、外部服务或凭据，浏览器内渲染，不发送页面数据。许可沿用 MIT + Commons Clause，作为网站的一部分使用，不单独分发组件。

站点在 `main/src/main.js` 局部挂载到 `#contact-waves`，中性灰波浪、`lightMode`、`horizonColor` 与 `waveColor` 均为 `#a0a0a0`、`opacity: 1`、`brightness: 2`、`speed: 0.25`、`dpr: 1`；以原版光照与不透明度参数让最深处达到 `#A0A0A0`；关闭鼠标交互、点击涌浪及入场动画，背景不拦截链接。组件自行在离屏、页面不可见时停止，减少动态效果时静止；无 WebGL2 或无脚本时保留 Contact 的浅色底、完整文案及邮件链接。

复用结论：adapt。沿用指定官方组件及现有局部挂载、资源管理方式，不新增背景引擎或安装包。更新方式为从上述固定官方目录手动整组重拷 JSX/CSS，核对许可与本地差异；验证真实波浪像素、离屏暂停、系统偏好动态切换、键盘链接和卸载资源清理。后续升级先核对上游可见性和减少动态效果处理是否已包含本地修正。

## Masonry

来源：[官方组件](https://reactbits.dev/components/masonry)，同一固定提交 `e12c22192ac7b4b452c5e2feb9b586d74765d696`；2026-10-29 手动获取 `src/content/Components/Masonry/Masonry.jsx` 与 `Masonry.css`，共用本目录 MIT + Commons Clause LICENSE，仅作为网站的一部分使用。

本地移除 Next.js 的 `use client`，补充 React 默认导入和来源注释；四处 Hugeicons 改为内联 SVG，避免为图标新增两项运行依赖；卡片普通链接移除原版固定的 `_blank`，沿用站内当前页导航。排布、图片比例测量、弹簧入场、滚动显现与悬停逻辑沿用原版。仅依赖现有 React / ReactDOM 与浏览器 API，无服务、凭据或数据外发。

站点在 `main/src/images.js` 挂载到 `#images-masonry`：共用 `works.js`，目标列宽 300px、间距 24px、默认 12px 圆角，标题及类别年份常显；图片按实际比例测量。关闭拖拽排序与内置灯箱，不传 `onItemClick`，通过条目 `url` 保留普通链接；当前指向作品原图，在当前页导航，详情建立后再替换目标。原站点图片 dialog、脚本及样式已删除。公共分类筛选通过可选回调更新组件条目；原静态 HTML 列表保留供无脚本回退。减少动态效果沿用原版静态排布，页面 CSS 禁用过渡。

视频目录在 `main/src/videos.js` 复用同一组件，挂载到 `#videos-masonry`，相同列宽与间距；以现有视频封面和实际 16:9 比例展示，标题、类别、年份、已核对时长与复用说明常显。视频目录不再传 `onItemClick`，弹窗及拦截已移除；`url` 保留当前页 MP4 普通链接，后续详情接入时替换目标。`lightbox: false`、`draggable: false`，继续使用公共筛选回调及无脚本原列表；无圆底白色圆角三角形由目录样式提供。首页播放器保留，没有对组件新增视频引擎或另建副本。

复用结论：adapt。直接装配指定组件、现有筛选与普通链接，不自建瀑布流引擎或替换全页框架。手动重拷上述固定提交 JSX/CSS 是更新方式；保留许可证并重合并有限本地差异，核对响应式列数、图片真实比例、无重叠、分类清空/恢复、滚动显现、键盘链接与当前页导航，以及无脚本回退和视频筛选回归。

## Infinite Menu

来源：[官方组件](https://reactbits.dev/components/infinite-menu)，同一固定提交 `e12c22192ac7b4b452c5e2feb9b586d74765d696`；2026-10-29 手动获取 `src/content/Components/InfiniteMenu/InfiniteMenu.jsx` 与 `InfiniteMenu.css`。共用本目录完整 MIT + Commons Clause LICENSE，作为网站的一部分使用。

复用结论：adapt。沿用官方 WebGL2 球面、惯性拖拽、自动吸附、方向键选择和点击回调；React 已安装，无额外依赖、账号、费用、外部请求或数据外发。相邻候选 Circular Gallery（弧形横向画廊）及 Flying Posters（纵向海报列）均核对官方 JSX/CSS 文件与相同许可证；两者使用浏览器 WebGL2 与 React、无密钥要求，手动更新的维护成本相近，但布局不符合此次指定的球面菜单，未采用。三者均只用于站点内本地交互，可自主运行；发布仍沿用项目流程。

本地调整：移除 `use client`、补 React 默认导入和来源注释；中文无障碍标签、隐藏装饰画布；成功初始化设置 `data-ready` 供页面隐藏文字回退，卸载时清除；入屏阈值为 0.001；指针按下聚焦菜单以支持播放器关闭后焦点返回，取消指针操作不触发播放。其余引擎与 CSS 沿用原版。

站点 `main/src/video-menu.jsx` 共用四部 `videoWorks` 的封面、类别、时长与源文件，浅色主题、关闭自动切换和旋转入场，`onItemClick` 调用既有视频 dialog。显示与裁切区域铺满 Video Works 区段，标题位于动画上层，缩放 1.05 避免中央封面压住标题。无脚本、无 WebGL2、初始化失败或减少动态效果时显示四条视频文字直链；偏好变化卸载/重挂组件。旧四视频卡片和对应 GSAP 滚动动画已删除，背景 Particles 保留。

更新方式：从上述固定官方目录手动成组重拷 JSX/CSS，核对许可证与有限本地差异，并更新提交和日期；验证真实球面像素、拖拽、键盘、点击播放、关闭停止与焦点返回、三档宽度、无脚本/无 WebGL2/减少动态效果回退及卸载资源清理。上游可变化，更新时重核这些行为。

## Elastic Slider

来源：[官方组件](https://reactbits.dev/components/elastic-slider)，同一固定提交 `e12c22192ac7b4b452c5e2feb9b586d74765d696`；2026-10-29 获取 `src/content/Components/ElasticSlider/ElasticSlider.jsx` 与 `ElasticSlider.css`。共用本目录 MIT + Commons Clause LICENSE，仅作为网站组件使用。

复用结论：adapt。沿用受控数值、指针捕获、键盘、减少动态效果和弹簧回弹；无新增依赖或外部服务。本地仅移除 `use client`、补 React 默认导入与来源注释，将默认图标改为 null 并移除 Hugeicons 导入；算法与 CSS 保持上游。

`main/src/video-detail.js` 局部挂载进度和音量滑杆，媒体操作沿用原生 API。更新时成组重拷 JSX/CSS，核对许可与以上差异；验证时间/音量同步、拖拽越界回弹、键盘、窄屏及无脚本回退。

视频详情模板的 Glass Surface 接入在 `main/src/video-detail.js`，复用现有组件作为视频内底部控制条、右上角音量及展开变速面板的背景；不启用 WebGL backdrop。控件底层独立挂载，视频内 RGB 偏移均为 0 以去除色散；变速面板始终保留测量尺寸，以固定玻璃层和裁切显隐保持动画前后的采样一致，页面样式负责弹入、隐藏及暗色玻璃，媒体与图标操作不进入背景层。

## Bounce Cards

来源：[官方组件](https://reactbits.dev/components/bounce-cards)，仓库 `DavidHDev/react-bits`，固定提交 `e12c22192ac7b4b452c5e2feb9b586d74765d696`；2026-10-31 手动获取 `src/content/Components/BounceCards/BounceCards.jsx` 与 `BounceCards.css`。完整文件组仅含这两份源码，共用本目录 MIT + Commons Clause LICENSE，作为本站组成部分使用，不单独分发组件。

复用结论：adapt。保留官方原生弹簧、弹入、展开、焦点和卸载清理，不新增依赖、外部服务、密钥、费用或数据外发。相邻官方候选 Circular Gallery 和 Flying Posters 在同提交均为 React / WebGL2 实现，许可与手动更新边界相同；前者是弧形画廊，后者是纵向海报，均不符合本次指定的弹跳卡片，未采用。三者浏览器交互可自行运行，发布不在此次范围。

本地差异：移除 `use client`、补 React 默认导入；条目保留 `href`、真实尺寸，提供原生 `<a>`、懒加载及标题替代文本；点击按实际目标卡片判定，原生链接保留 Enter、修饰键及浏览器导航。站点 `main/src/photo-works.jsx` 复用 `virtual:image-catalog` 的全部本体和 Contents 顺序；首次入屏才挂载组件，ResizeObserver 调整卡片间距，边框 0、圆角 12px；卡片保留当前响应式宽度，高度按图片原始比例生成，不设方形留白；悬停命中范围使用实际卡片高度。600px 及以下、减少动态效果或无脚本使用 HTML 静态网格，不再挂载旧 Card Swap、Glass Surface、morphicons 轮播控制或左侧信息。

维护风险是手动副本与上游产生差异；更新方式为从上述官方路径选定提交手动成组重拷 JSX/CSS，保留 LICENSE，重新合并有限差异并更新记录。验证弹入、悬停、焦点、真实点击目的地、响应式、减少动态效果切换、无脚本及卸载清理；无外部权限或无人值守发布动作。前文 Card Swap 的首页接入说明为历史记录，以本节当前实现为准。

## Depth Carousel

来源：[官方组件](https://reactbits.dev/components/depth-carousel)，仓库 `DavidHDev/react-bits`，固定提交 `e12c22192ac7b4b452c5e2feb9b586d74765d696`；2026-10-31 手动获取 `src/content/Components/DepthCarousel/DepthCarousel.jsx` 与 `DepthCarousel.css`。完整文件组为 JSX/CSS，共用本目录 MIT + Commons Clause LICENSE，作为网站的一部分使用，不单独分发组件。

复用结论：adapt。使用指定组件的 CSS 3D 深度轨道、GSAP 缓动、拖拽吸附、左右键、按钮及指示器。现有 Infinite Menu 是球面菜单，Card Swap 为轮换叠卡，均不符合此次右侧深度轮播布局，因此不复用其布局引擎；旧共享源码保留。只依赖现有 React 与 GSAP，无新增包、服务、密钥、费用或数据外发；本地交互可自主运行，本次不发布。

本地调整：移除 `use client`、添加 React 默认导入，去掉外部演示图片；封面带真实宽高并保留自然比例和懒加载。保持首卡位置与大小，后层每层露出约一成，并在 ±10° 内随机旋转，角度在本次挂载中固定；窄屏按可用空间收敛展开量。循环衔接在完全透明的队尾进行，补入卡片随滑动渐显，补位期间不额外向外展开。条目提供原生详情链接，后层点击先选中，当前卡片点击／Enter 进入详情；保留修饰键导航并阻止拖拽误跳转，隐藏卡片不进入 Tab 顺序。中文无障碍标签；首页隐藏左右箭头，指示器点击区域为 32×44px。纵向滚动留给页面，横向滚轮切换；监听系统减少动态效果变化，切换时杀掉移动 tween 并静止在当前项，卸载清理 tween、观察器和计时器。

`main/src/video-works.jsx` 与首页无脚本回退均从 `virtual:video-catalog` 读取全部项目与 Contents 顺序；catalog 新增公开的 software、audio 两字段，不交付视频本体、许可、总结或制作。当前排版依据 `design-previews/shalrworks-main-02.png` 与 Illustrator 同名 AI 的字体、字号、坐标及分隔线；同名旧 SVG 仍是此前四卡稿，不作为此次新版排版依据。左侧保留类别与软件，音频继续保存在项目资料和详情；右侧仅调整组件尺寸与圆角，交互保留，资料由当前项目提供，不覆盖 JSON。旧首页球面菜单、Flow 数据、视频 dialog 及对应弹窗用例已移除，时长格式化函数的既有导入地址保留。前文首页播放器和 Infinite Menu 接入说明为历史记录，以本节为准。

更新方式：手动从上述官方路径按选定提交成组重拷 JSX/CSS，保留 LICENSE，核对并重新合并有限差异，同时更新记录。手动副本可能与上游产生差异；更新后验证换卡／左侧同步、原生链接、拖拽不跳转、纵向滚动、封面比例、键盘、三档宽度、减少动态效果动态切换、无脚本与卸载清理。无需额外权限或无人值守发布流程。
