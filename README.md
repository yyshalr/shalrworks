# shalrworks 项目说明

> 更新日期：2026-11-02；当前版本：`v1.0.1`
>
> 正式地址：[https://opus.shalr.asia/](https://opus.shalr.asia/)
>
> 项目架构：单个 Vite 工程、按需扩展多页面、统一构建与发布。

本说明是网站设计、开发和部署的项目依据，整合原部署说明书与已确认的页面规划。文件组织沿用《文件管理.xmind》的约定，`Material/` 只保存作品 JSON，作品媒体持久存放在 `main/dist/assets/generated-images/` 与 `generated-videos/`。导图、许可模板及历史部署资料位于辅助目录 `/Users/yaoyaoshallr/Desktop/shalrjrsh/shalrworks/`，不参与构建与公开发布；当前维护以本文件、[交接说明](新对话交接说明.md)及[部署说明书](部署说明书.md)为准。

## 1. 项目目标与当前状态

shalrworks 是个人作品展示网站。首页通过连续的长页建立整体风格，展示视频和美术精选；分类列表提供完整作品入口；项目详情页呈现单个项目的内容。

| 范围 | 当前实现 | 已确认的目标 |
| --- | --- | --- |
| 首页 | 已有主页、视频、美术、联系四段内容 | 保留长页与精选展示 |
| 顶部导航 | 视频、美术分别进入 `/videos/`、`/images/` | 分别进入 `/videos/`、`/images/` |
| 首页作品 | 视频 Depth Carousel、美术 Bounce Cards 均已接入全部项目，选中作品进入详情 | 点击后直接进入对应项目详情页 |
| 分类列表 | `/images/`、`/videos/` 均已实现，支持分类筛选、数量与空状态，已接入全部项目与详情 | 保持目录与详情数据一致 |
| 项目详情 | 两类均按项目 JSON 自动生成，当前 8 个美术、4 个视频项目均已发布 | 每个项目拥有稳定、可直接访问的地址 |
| 联系方式 | 已有首页底部区块 | 保留，统一通过 `/#contact` 访问 |

美术列表的页头、筛选和页脚按 `design-previews/shalrworks-images-Contents.svg` 实现，作品区使用 React Bits Masonry。现从 `Material/images/*/project.json` 读取本体并进入自动生成的详情，分类为“全部”与许可中的八类；没有有效项目时显示空状态，不再混用旧首页六张演示图。详情分别引用本体、辅助图形及色板，序号与前后导航按完整列表顺序生成。契约与限制见 [美术自动生成说明](<main/images contents/README.md>)。

视频列表保留现有 Masonry、筛选和布局，现已从 `Material/videos/*/project.json` 自动读取已归档作品，使用封面并链接生成的详情页。时长从视频本体读取；新上传在前，同批名称 A–Z；最新一批在未满 72 小时时显示“最新”，到期自动移除。资料契约、DOCX 导入命令、生成目录和限制见 [视频自动生成说明](<main/videos contents/README.md>)。

首页第二段 Video Works 保留“你可能喜欢这些”，以左侧项目信息和右侧 Depth Carousel 展示全部视频；共用 Contents 封面、排序及详情地址，已移除旧球面菜单、演示数据和播放弹窗。第三段 Photo Works 使用居中的 Bounce Cards；具体交互见第 6 节。导航切页使用轻柔淡出淡入。视频与美术详情模板分别按 `design-previews/shalrworks-videos-alpha.svg`、`shalrworks-images-alpha.svg` 在 `main/Template contents/` 实现，模板本身仅供内部预览，正式详情由 JSON 自动生成。网站已通过 Cloudflare Pages 项目 `shrwrk` 发布；当前共 15 个网站页面，另有独立 `404.html`，合计 16 个 HTML 文件。现有名称带“美术测试”的项目仍属于已发布内容，不因名称擅自移除。

## 2. 页面结构与访问规则

### 2.1 页面地址

以下地址均相对于网站根路径；`项目名` 代表该项目实际使用的 URL 标识。

| 页面 | 地址 | 内容职责 |
| --- | --- | --- |
| 首页 | `/` | 主页主视觉、视频精选、美术精选、联系区块 |
| 视频列表 | `/videos/` | 完整视频作品目录 |
| 美术列表 | `/images/` | 完整美术作品目录 |
| 视频详情 | `/videos/项目名/` | 对应视频项目的完整展示 |
| 美术详情 | `/images/项目名/` | 对应美术项目的完整展示 |
| 联系区块 | `/#contact` | 定位至首页底部，无独立联系页面 |

页面逻辑图中的 `Contents` 用于说明作品集合，不增加额外的中间页面。文件管理图中的 `images contents`、`videos contents` 是实际源码目录名，线上地址分别使用 `/images/`、`/videos/`；详情页模板按新图统一归入 `main/Template contents/`，其中 `image Template/` 保存美术详情模板，`video Template/` 保存视频详情模板，均不对应公开页面。`alpha`、`beta` 等名称仅是项目占位示例。

### 2.2 导航与作品入口

下图为当前访问路径。首页视频／美术和两类列表均进入对应项目详情；首页美术区卡片下方“没看够?点我获取更多”进入 `/images/`。

```text
首页 /
├── 顶部导航 Videos → /videos/ → /videos/项目名/
├── 顶部导航 Images → /images/ → /images/项目名/
├── 顶部导航 Contact → /#contact
├── 视频精选中的作品 → /videos/项目名/
└── 美术精选中的作品 → /images/项目名/
```

- 首页与分类列表共用全部项目数据、排序和详情地址。
- 同一项目只有一个详情页；首页与分类列表链接到同一地址。
- 点击首页作品直接进入详情，不强制经过分类列表。
- 所有页面的联系入口均使用 `/#contact`，确保从子页面也能返回首页联系区块。
- 详情页提供对应分类列表的入口；浏览器后退保留原有访问路径，不强制改写为返回列表。
- 列表和详情使用普通页面链接，允许整页跳转，不引入无刷新路由。首页、视频列表与美术列表通过公共样式启用 240ms 原生跨页淡入淡出；首页内的锚点继续按原有方式滚动。
- 跨页转场仅在浏览器支持且未开启“减少动态效果”时启用，其余情况保持普通页面跳转，不拦截链接或延迟导航。实现依据：[浏览器原生跨文档转场](https://developer.chrome.com/docs/web-platform/view-transitions/cross-document)。

### 2.3 项目地址约定

项目显示名称与 URL 标识分开维护。`id` 直接读取许可的“希望展示的域名”，仅允许小写英文字母、数字和单连字符分词（如 `alice-idle`）；不接受中文、空格、完整网址、斜杠、百分号或首尾／连续连字符。缺项、未填写提示或同类型 ID 重名时停止，不按标题兜底、不自动改名。站点域名不变，中文标题和素材目录名不变；ID 确定后保持稳定。例如 `/images/forest-echo/`；许可只填 `forest-echo`，不填完整网址。

同一分类下的项目标识必须唯一。更改标题、封面、首页排序时保持地址不变；已发布地址确需更改时，配置旧地址到新地址的永久重定向。页面链接统一保留末尾斜杠。

## 3. 工程组织

### 3.1 架构约定

所有正式页面在 `main/` 内维护，使用同一份 `package.json`、锁文件与 Vite 配置管理构建。网站引用的第三方库文件集中保存在根目录 `src/`，由 Vite 映射并打包。`main` 是完整网站工程的目录名，其构建产物部署到 `/`，线上不增加 `/main/` 前缀。

项目资料按 `Material/images/许可标题/`、`Material/videos/许可标题/` 管理，每个目录只保留 `project.json`；媒体按英文 ID 存放在 `main/dist/assets/generated-images/` 或 `generated-videos/`。页面源码、第三方库、设计稿与上传素材分别存放，不混在同一目录中。

页面可以分别设计布局、样式与动画。字体、基础变量等一致内容复用现有实现；各页只加载需要的脚本和样式。独立设计页面不要求独立安装依赖或独立发布。

当前使用 HTML、CSS、JavaScript、GSAP 和 Vite 7；首页的背景、Photo Works，以及美术和视频列表的 Masonry 按确认需求使用 React / ReactDOM 19.3.1 局部挂载 React Bits 组件。其余页面继续使用原生实现，不引入 React/Vue 路由、微前端或多工程发布机制。旧 Three.js 文件保留在根目录 `src/three.js/`，不再被当前页面引用或打包。

### 3.2 目录组织

```text
shalrworks/
├── main/
│   ├── index.html                 # 现有首页
│   ├── images contents/           # 美术列表与项目详情源码
│   ├── videos contents/           # 视频列表与项目详情源码
│   ├── Template contents/         # 内部详情模板，不作为公开页面发布
│   │   ├── image Template/        # 美术详情页模板
│   │   └── video Template/        # 视频详情页模板
│   ├── src/                       # 页面业务脚本和样式
│   ├── tests/                     # 作品数据与目录路径检查
│   ├── public/assets/             # 字体、图标、图片与视频
│   ├── public/404.html            # 独立错误页
│   ├── dist/assets/generated-*/   # 入 Git 的持久作品媒体；不可整体清空 dist
│   ├── media/                     # 旧首页素材目录，过时占位说明已清理
│   ├── package.json               # npm 构建依赖与命令
│   ├── package-lock.json
│   ├── vite.config.js             # 构建配置与第三方库入口映射
│   └── README.md
├── src/                           # 网站实际引用的第三方库
│   ├── three.js/
│   ├── gsap/
│   ├── react-bits/                # DepthCarousel、BounceCards、CardSwap、GlassSurface、FluxLines、Particles、GradientWaves、Masonry、InfiniteMenu
│   ├── morphicons/                # 轮播控制图标及其运行模块
│   └── README.md                  # 文件来源、版本与更新方式
├── design-previews/               # 设计稿与参考素材
├── Material/                      # 项目 JSON，保留大写 M
│   ├── images/                    # 美术项目 JSON
│   └── videos/                    # 视频项目 JSON
├── 部署说明书.md
├── README.md                      # 正式项目说明
└── 新对话交接说明.md
```

目录按《文件管理.xmind》组织。根目录 `src/` 存放手动维护的第三方库，`main/src/` 保留页面业务代码；`main/node_modules/` 由 npm 安装构建工具及 React / ReactDOM，不手动修改其中的库文件。

实际模板目录为 `main/Template contents/`。其中 `video Template/` 已按 `shalrworks-videos-alpha.svg` 建立 HTML、播放交互及演示导出帧，复用 `main/src/video-detail.css` 和 `video-detail.js`；`image Template/` 已按 `shalrworks-images-alpha.svg` 建立静态 HTML 与 `main/src/image-detail.css`。两类模板的本地预览、内容填充位置与限制见各自目录 README，模板不加入正式构建入口。

图中的“零散文件”是辅助资料归类，不表示存在同名文件夹。当前根目录保留三份主要 Markdown；操作指令、XMind、许可模板及其他管理资料移至前述辅助目录。`Material/images/`、`Material/videos/` 当前分别有 8 份、4 份项目 JSON；后续上传内容按第 3.4 节存放。`main/media/` 暂时保留，新增媒体直接交付 dist 持久素材库，Material 只写 JSON。

当前源码职责见 [main/README.md](main/README.md)，第三方库清单见 [src/README.md](src/README.md)，本地服务器操作见第 5 节及[本地服务器指令.txt](/Users/yaoyaoshallr/Desktop/shalrjrsh/shalrworks/本地服务器指令.txt)。

### 3.3 页面源码与发布路径

美术列表与视频列表 HTML 已建立，内部视频与美术详情模板均已实现；两类详情都已接入 JSON 自动生成并发布，不生成空项目详情。文件按下表组织，项目子目录使用实际项目标识命名。

| 源码位置 | 构建后的目标位置 | 正式地址 |
| --- | --- | --- |
| `main/index.html` | `main/dist/index.html` | `/` |
| `main/images contents/index.html` | `main/dist/images/index.html` | `/images/` |
| `main/.generated/images/项目名/index.html` | `main/dist/images/项目名/index.html` | `/images/项目名/` |
| `main/videos contents/index.html` | `main/dist/videos/index.html` | `/videos/` |
| `main/.generated/videos/项目名/index.html` | `main/dist/videos/项目名/index.html` | `/videos/项目名/` |
| `main/public/404.html` | `main/dist/404.html` | 未知页面的错误响应 |
| `main/Template contents/image Template/` 内的模板 | 不作为独立页面发布 | 无公开地址 |
| `main/Template contents/video Template/` 内的模板 | 不作为独立页面发布 | 无公开地址 |

带空格的源码目录名用于本地文件管理，不出现在正式 URL 中。两类列表和详情均通过 Vite 插件完成开发访问与构建目录映射。仅修改构建入口对象的键名不能重命名 Vite 输出的 HTML 路径。

美术与视频详情分别由对应模板自动生成到 `main/.generated/images/项目标识/` 和 `main/.generated/videos/项目标识/`，不手动复制模板或逐页登记入口。通过项目 JSON 填充内容并复用对应模板的公共样式与脚本，保持同类详情页界面一致；只有明确的专属设计才调整布局。视频与美术模板均已按对应 SVG 实现。不新建独立联系页。`main/public/assets/images/` 是首页现有图片资源目录，与美术页面源码目录分开管理。

### 3.4 上传素材管理

按用户最新确认，Material 每个项目目录只保留 JSON；媒体唯一存放在 dist 的两个持久目录。旧导图中的“媒体存 Material”不再作为当前存储规则。

```text
Material/
├── images/许可标题/project.json
└── videos/许可标题/project.json
main/dist/assets/
├── generated-images/英文id/        # image、graphic、palette 加真实扩展名
└── generated-videos/英文id/        # video、cover、still-1… 加真实扩展名
```

JSON 中的 `assets` 使用 `/assets/generated-images/id/image.png` 或 `/assets/generated-videos/id/video.mp4` 这类站内地址；读取器校验当前类型、ID、规范文件名、真实媒体与路径边界，不再从 Material 找媒体。页面网址和排序保持既有规则。输入仍按许可及精确前缀识别，缺项／多张美术本体／重名整批停止，不自动兜底。

harness 在隔离批次预检并执行交付校验，正式媒体逐一摘要／解码验证成功后最后写 JSON；确认网站可实际读取后，才清理本次暂存在 Material 的已映射素材。新项目可直接写 dist，无需先复制到 Material。外部上传原件及许可保留，不复制许可到公开目录。完整流程以 [入库 skill](/Users/yaoyaoshallr/.agents/skills/shalrworks-project-intake/SKILL.md) 为准。

`main/public/assets/generated-*` 仅为开发建立指向 dist 媒体的相对符号链接；构建关闭默认整体清空与 public 复制，只清理其他页面及打包资源，保留两个媒体目录。**不得删除整个 dist 或启用 emptyOutDir**；备份／迁移必须保存 Material JSON 和这两个媒体目录。删除项目时将 JSON 项目目录与对应媒体目录一起可恢复地移走，构建不会替你删除素材。

当前 12 份项目 JSON、24 个美术媒体与 20 个视频媒体（共 44 个持久媒体文件）及源代码均已纳入 Git。普通页面与打包构建输出仍由 `.gitignore` 忽略；媒体库是 dist 中明确保留并跟踪的例外，不能因输出目录通常可重建而删除。

首页专用媒体继续使用现有 public 目录，设计稿仍在 design-previews，第三方库仍在根 src。作品入库在本地完成；站点发布由 Cloudflare Pages 的 Git 集成执行。

## 4. 设计与开发协作

1. 按首页、分类列表、项目详情三类页面准备设计，明确桌面与手机端布局。
2. 为每个可点击元素标明目标地址，确保首页与列表中的同一项目指向同一详情。
3. 页面交付包含对应的布局参考、实际素材、文案与交互说明。设计稿放在 `design-previews/`；美术和视频媒体分别交付 `main/dist/assets/generated-images/id/`、`generated-videos/id/`，Material 项目只写 JSON。参考设计稿时，引用 `design-previews/` 中对应的 SVG 文件。
4. 在 `main/` 内逐页实现，仅修改需求涉及的页面、公共代码和构建入口。
5. 核对页面表现、访问路径与生产构建后，再发布整个网站版本。

列表与详情的具体排版以设计稿为准。新详情页按项目 JSON 自动填充 `Template contents/` 中对应的 `image Template/` 或 `video Template/` 模板，并复用公共样式与脚本；如某个项目需要专属排版，按该项目已确认的设计调整。

首页与列表复用同一项目标识、标题、封面和详情地址，避免各自维护出不同链接。具体数据组织沿用项目规模所需的最简方式，当前不增加后台或内容管理系统。

开发前先核对现状与影响范围；存在会改变页面逻辑的歧义时先确认。不自动重构无关代码，不提前添加未要求的功能，不编造密钥或发布凭据。

## 5. 本地运行与构建

环境为 macOS，前端开发需要 Node.js 和 npm。当前安装的 Vite 7.3.7 要求 Node.js `^20.19.0 || >=22.12.0`；生产构建不依赖 Python 或 Java。Node 视频读取器使用 npm 安装的 `ffprobe-static`；DOCX 导入测试需要 Python，并由 Node 测试将包内 ffprobe 加入 PATH，独立运行 Python 视频入库仍需系统提供 `ffprobe`。

以下命令均从仓库根目录执行。

### 5.1 安装与开发

```bash
cd main
npm ci
npm run dev
```

默认访问 `http://127.0.0.1:4173/`，实际地址以终端输出为准。停止前台服务时，在启动它的终端按 `Control + C`。

启动前先核对当前 `4173` 端口是否已有本工程服务；本次文档更新不启动、停止服务，也不将历史端口状态或 PID 当作当前状态。

如果找不到启动终端，先查端口与进程，再停止已确认属于本工程的服务，不复用历史 PID：

```bash
lsof -nP -iTCP:4173 -sTCP:LISTEN
ps -p <PID> -o pid=,command=
lsof -a -p <PID> -d cwd
kill -TERM <PID>
lsof -nP -iTCP:4173 -sTCP:LISTEN
```

将 `<PID>` 替换为第一条命令查到的实际进程号；确认命令与工作目录属于本工程后再发送停止信号。最后一条命令无输出表示该端口已无监听。

`npm ci` 按已有锁文件安装 Vite 等构建依赖，以及已确认接入的 React / ReactDOM 运行依赖，不会覆盖根目录 `src/` 中手动维护的运行库文件。只有主动调整构建依赖时才更新 `package.json` 与锁文件；第三方运行库按 `src/README.md` 手动整组更新，不在普通页面开发中顺手升级。

### 5.2 生产构建与本地预览

```bash
cd main
npm run build
npm run preview -- --port 4176 --strictPort
```

构建产物位于 `main/dist/`。`preview` 用于本地检查构建结果，不作为正式生产服务器；其默认端口也是 `4173`，以上显式使用 `4176`，避免占用现有开发服务。

### 5.3 多页面构建入口

当前 `vite.config.js` 保持 `base: "/"`，入口包含首页 `index.html`、美术列表 `images contents/index.html` 和视频列表 `videos contents/index.html`，并将 `gsap`、`gsap/ScrollTrigger`、`react-bits/DepthCarousel`、`react-bits/BounceCards`、`react-bits/CardSwap`、`react-bits/GlassSurface`、`react-bits/FluxLines`、`react-bits/Particles`、`react-bits/GradientWaves`、`react-bits/Masonry`、`react-bits/InfiniteMenu`、`morphicons/react` 导入映射到根目录 `src/`。React 与 ReactDOM 由本工程 npm 锁文件管理，解析统一使用本工程安装的版本。开发服务仅额外允许访问该库目录。两个列表的开发请求分别映射至带空格的源码目录，构建后输出 `dist/images/index.html`、`dist/videos/index.html`；开发与预览均将无末尾斜杠的目录地址跳转至标准地址；`appType: "mpa"` 避免将未知页面回退至首页。

美术与视频详情的实际 HTML 输入和正式路径均由生成器统一登记与映射。模板目录不加入正式页面入口。

本地开发能打开某个 HTML 文件，不代表生产构建已包含它。新增页面时必须同时检查对应的 `dist/路径/index.html`。整个网站继续部署到域名根路径，`base` 保持 `/`，不为分类页另设 `/videos/` 或 `/images/`。

参考：[Vite 7 多页面构建](https://v7.vite.dev/guide/build#multi-page-app)。

## 6. 资源、样式与动画

### 6.1 素材与网页资源的职责

| 目录 | 存放内容 | 页面使用方式 |
| --- | --- | --- |
| `Material/` | 按作品分类、许可标题存放项目 JSON | 两类自动接入，媒体位于 dist 持久素材库 |
| `design-previews/` | 布局设计稿与视觉参考 | 用于设计、开发核对，不作为整目录发布输入 |
| `main/public/assets/` | 网页实际使用的图片、视频、字体、图标 | 构建后通过 `/assets/…` 访问 |
| `src/` | GSAP、React Bits、morphicons，以及保留的旧 Three.js 文件 | 当前引用的模块由 Vite 映射导入并打包；旧 Three.js 不参与构建 |

上传的作品媒体先核对项目归属，验证后交付 dist 素材库并在 Material 写 JSON；正式页面不引用本机绝对路径，也不把 `/Material/…` 当作已经可用的公开地址。

### 6.2 引用与表现约定

- 网页使用的固定公开资源放在 `main/public/assets/`，构建后通过 `/assets/…` 访问；不在公开 URL 中加入 `public`。
- 随源码导入的资源交给 Vite 管理；Material JSON 和设计参考不作为整目录直接发布。
- 当前部署根路径下，`/assets/…` 可由各页面共用。不要在子页面使用会被解释为当前目录下文件的 `assets/…` 来引用这批公共资源。
- 若未来改变整站部署前缀，需同时检查 JS 字符串、自定义 HTML 属性和运行时拼接地址。`base` 不会自动改写所有路径；必要时使用 `import.meta.env.BASE_URL` 或资源导入。参考：[Vite 7 资源基础路径](https://v7.vite.dev/guide/build#public-base-path)。
- 全站思源黑体与基础样式统一维护在 `main/src/foundation.css`，包括主页、两类目录和两类详情模板；自托管 WOFF2 字体的来源、许可与更新方式见 `main/public/assets/fonts/README.md`。页面样式限制在各自作用范围，避免修改全局规则时意外影响其他页面。
- GSAP 与 React Bits 组件在根目录 `src/`，来源、许可、本地改动及更新方式见该目录说明。React / ReactDOM 按 `main/package-lock.json` 安装；旧 Three.js 文件暂保留，但当前不加载。Vite 只打包被实际引用的模块；Skill 是开发指导，不是网页运行时组件。
- 动画保留“减少动态效果”的可用展示。图片提供合适的替代文本；链接、按钮与视频控制应能通过键盘操作。

图片按展示尺寸准备，视频提供合适的编码、体积与封面。长视频是否使用独立媒体托管，在实际素材与托管平台确定后决定，不提前增加服务。

### 6.3 首页 Photo Works

第三段使用 React Bits Bounce Cards，移除左侧作品信息、旧 Card Swap 叠卡、玻璃控制条及边缘羽化。标题下移自身显示高度的 1.5 倍，卡片组在区段中央弹入，悬停或键盘聚焦时展开；“没看够?点我获取更多”位于卡片组下方，与标题关于卡片组中心上下对称，链接 `/images/`，字号为原入口两倍、颜色 `#a8a8a8`。

首页从与美术 Contents 相同的 `virtual:image-catalog` 读取全部项目，保持上传时间倒序、同批标题 A–Z；卡片引用本体，使用普通链接进入既有详情，不额外维护首页作品数据。卡片保留当前响应式宽度，高度随原图比例变化，不裁切或保留方形白边。无项目时显示空状态。

600px 及以下、减少动态效果或禁用脚本时，使用同一项目集合生成的静态网格，保留全部详情链接。React 挂载在 `#photo-bounce-cards`；页面接入为 `main/src/photo-works.jsx`，组件来源、固定提交、许可证与本地差异见 `src/react-bits/README.md`。主视觉、视频区、Contact 和共享库中仍被其他页面使用的组件保持原有实现。

### 6.4 首页 Video Works

第二段保留“你可能喜欢这些”，旧独立 VIDEO WORKS 标签、Infinite Menu、Flow 演示数据和视频弹窗已移除。版式以 `design-previews/shalrworks-main-02.png` 和当前 Illustrator 同名 AI 为准：顶部居中标题，左侧放大的 VIDEO WORKS／年份、标题、时长、ABOUT THE FILM、简介、类别及软件，右侧放大轮播，底部“没看够?点我获取更多”进入 `/videos/`。文字与两条短分隔线按源稿字号和坐标排布，首页音频栏随新稿移除，详情资料保留。显示内容来自项目 JSON，不复制参考稿中的示例文案、软件或时长。

右侧使用 React Bits Depth Carousel，全部视频按 `virtual:video-catalog` 的 Contents 顺序排列，以真实封面比例显示；切换同步更新左侧资料。点击后层卡片选中，点击当前封面／按 Enter 进入既有详情，保留普通链接与修饰键行为；没有首页直接播放或视频本体预加载。

`v1.0.1` 在首页视频封面中央通过 CSS 叠加静态 SVG 空心播放三角，无脚本回退同样显示。三角仅提示视频内容，不做动画或独立播放按钮，点击仍通过封面原生链接进入详情。视频详情使用原生 `poster` 初始展示对应项目封面，单击播放后显示视频，暂停保留当前帧。

沿用组件拖拽、左右键与指示器，首页不显示左右箭头，关闭自动切换；纵向滚动留给页面，横向滚动切换卡片。减少动态效果时即时切换，系统偏好变化时停止正在进行的移动；无脚本时保留首个项目信息、全部封面与详情链接。窄屏上下排布，不拆分工程或增加依赖。接入在 `main/src/video-works.jsx`，组件来源及本地差异见 `src/react-bits/README.md`。Particles 与 Flux Lines 共享源码及别名仍保留，首页不加载这两种背景。

### 6.5 首页 Contact

第四段按 `design-previews/shalrworks-main-04.svg` 重绘：左侧单列中文标题、四行说明、发送邮件按钮、Email 与 SHALR 回到首页入口；两处邮件链接统一为稿中的 `wq1747316431@163.com`，移除旧地点与通用社交占位链接。保留 `/#contact`，窄屏适配文本及按钮。

背景使用 React Bits Gradient Waves，原版 WebGL2 波浪与光照逻辑，沿用同提交源码和许可证。`main/src/main.js` 将其局部挂载到 `#contact-waves`，使用中性灰（最深处 `#A0A0A0`）、像素比 1 与慢速运动；背景在左侧渐隐，不拦截内容。离屏或页面不可见时暂停，减少动态效果时静止并响应系统偏好变化；无 WebGL2 或禁用脚本时保留浅色底与完整联系内容。

### 6.6 美术列表 Masonry

`/images/` 的作品展示使用 React Bits Masonry；页头、筛选、数量、空状态及单页页脚保持原有结构。`main/src/images.js` 从 `virtual:image-catalog` 读取项目 JSON 派生的全部美术数据，在 `#images-masonry` 局部挂载，按图片实际比例排布，列宽目标 300px、间距 24px，随容器宽度自动调整列数。当前有 8 个美术项目，不通过裁切制造高低差；`works.js` 的旧演示数据不参与当前目录。

保留原版弹簧入场、滚动显现和悬停缩放，标题及类别年份始终显示。关闭拖拽排序与组件内置灯箱，移除原作品预览弹窗及点击拦截，卡片使用当前页跳转的项目详情链接；分类变化由公共筛选函数通知 Masonry 更新数据，视频列表也通过该回调更新同一 Masonry 组件。禁用脚本时显示 Vite 生成的完整双列/手机单列列表，保留全部详情链接；减少动态效果时静态排布。组件来源、本地差异与更新方式见 `src/react-bits/README.md`。

### 6.7 视频列表 Masonry

`/videos/` 继续使用同一个 React Bits Masonry，保留 300px 目标列宽、24px 间距、封面中央的三角形及分类筛选。数据由项目 JSON 派生，封面使用实际尺寸；标题、类别、年份、实际时长常显，“最新”由浏览器按上传时间计算。

点击或 Enter 在当前页进入同一项目详情，列表不加载 MP4；无脚本时也有完整封面与详情链接。详情保留已有播放器，只使用项目本体与三张导出帧。首页同样使用项目封面与详情链接。详见 [视频自动生成说明](<main/videos contents/README.md>)。

## 7. 部署与域名

网站已连接私有仓库 [yyshalr/shalrworks](https://github.com/yyshalr/shalrworks)，由 Cloudflare Pages 项目 `shrwrk` 从 `main` 分支自动部署，正式地址为 [opus.shalr.asia](https://opus.shalr.asia/)。当前版本为 `v1.0.1`，仓库已有 `v1.0`、`v1.0.1` 标签与 Release。本文不将 `www.shalr.asia` 或裸域重定向视为已配置。

Pages 根目录设置留空，构建命令为 `npm --prefix main ci && node --test main/tests/*.test.js && npm --prefix main run build`，输出目录为 `main/dist`。完整发布流程见 [部署说明书.md](部署说明书.md)；发布输入始终是完整 `main/dist/`，按整个网站版本校验、发布与回退。文档维护本身不包含提交、推送或部署。

## 8. 验收与故障排查

### 8.1 自动检查

在仓库根目录执行：

```bash
node --test main/tests/*.test.js
npm --prefix main run build
git diff --check
```

现有自动测试检查作品数据同步、媒体文件引用、分类、列表路径重写及构建输出映射，并确认首页与美术列表均已移除旧图片弹窗，美术列表保留普通作品链接。测试不覆盖 WebGL 画面和浏览器交互，需继续人工检查。

### 8.2 发布前检查

- 首页仍包含四段内容；导航 Videos、Images 分别进入列表，Contact 定位首页底部。
- 首页与列表的同一作品进入同一详情；未展示在首页的作品仍可通过列表访问。
- 直接粘贴详情 URL、刷新、浏览器前进后退均可使用。
- 所有正式页面都存在于构建产物中；未知页面与缺失资源正常返回 404。
- 深层详情页中的图片、字体、视频与脚本无错误路径，视频详情初始封面、单击播放与暂停当前帧行为正常。
- 桌面和手机端无内容溢出；键盘操作与减少动态效果模式可用。
- 首页 Bounce Cards 居中，入屏弹入、悬停／键盘展开；首页美术与列表顺序一致，并进入同一详情，窄屏／减少动态效果／无脚本回退可用。
- Video Works 不再挂载 Particles，Photo Works 不再挂载 Flux Lines；作品展示及详情导航继续正常工作，Contact 的 Gradient Waves 保留。
- `npm run build` 通过，检查控制台与网络请求。构建通过不等于视觉与交互验收完成。
- 核对 Git 差异，只交付本次任务涉及的改动，不覆盖其他尚未提交的工作。

以上在涉及对应页面的变更后执行。本地检查不代表已部署，也不代表所有浏览器与真实设备均已验证。

既有 `v1.0.1` 验证记录包括：本地相关 18 项测试与构建通过，4 个视频在媒体请求阻塞时显示封面及单击播放检查通过；Cloudflare 发布流水线成功，线上 4 个视频详情及封面 HTTP 200，其中 1 个详情经 Chrome 播放和无 JavaScript 检查。本次（2026-11-02）仅更新文档，未重跑上述测试、构建或浏览器验收；Safari 与真实设备未复验。这些记录分别说明本地、云端与线上检查范围，不能互相替代。

### 8.3 常见问题

| 现象 | 优先核对 |
| --- | --- |
| 本地正常，上线缺少分类或详情页 | HTML 是否加入构建入口，完整 `dist/` 是否被发布 |
| 素材已交付，网页仍不显示 | 检查 Material 的 JSON、dist 目标媒体、校验结果及重新启动／构建 |
| 深层页面图片、字体或视频 404 | 公共资源是否误用了目录相对路径，JS 字符串与 `data-*` 地址是否正确 |
| 脚本请求返回 HTML，出现 MIME 类型错误 | 托管端是否把缺失资源回退到了首页或分类页 |
| 动画不执行 | 控制台首个错误、选择器、插件注册、初始化时机、减少动态效果设置 |
| 图片或字体加载后动画位置偏移 | 布局变化后是否正确更新测量与 ScrollTrigger |
| 子页面点击 Contact 没有回到首页 | 链接是否写为 `/#contact`，而非当前页面的 `#contact` |
| 无末尾斜杠的地址异常 | 服务器或平台的目录索引与地址规范化规则，不直接认定是 `base` 问题 |
| 更新一个页面后其他页面消失 | 是否误把单个子目录当作整个站点发布输入 |

## 9. 后续工作边界

网站当前开发与上线已完成：两类列表与详情接入 JSON 自动生成和开发监听，首页与目录共用全部作品数据。后续按用户明确指定的内容、页面或发布任务维护，保留现有排版与项目；不创建空详情、不新增独立联系页，也不拆分多套工程。

如果未来某部分确实需要独立技术栈、独立发布或独立回滚，再评估工程拆分，并同步更新本说明中的路径、资源和发布约定。

## License

本项目原创源码及设计资源均采用 MIT License 授权。
第三方素材及依赖遵循其各自的原始许可证。