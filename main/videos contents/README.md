# 视频列表与自动生成

当前视频链路已经接入 `Material/videos/*/project.json`：列表使用项目封面，进入 `/videos/项目标识/` 后才引用视频本体和三张导出帧。现有 Masonry、筛选、播放器及响应式布局继续复用。首页仍使用原来的 Flow 数据与弹窗，美术部分尚未接入该生成器。

## 新项目怎样接入

1. harness 按根目录 `文件管理逻辑.txt` 与入库 skill 预检，媒体直接交付 `main/dist/assets/generated-videos/id/`，目标摘要与解码验证成功后 Material 只写 JSON；外部上传原件与许可保留。
2. 最后输出下述 `project.json`。已填写“总结”及“希望展示的域名”的 DOCX 素材可从仓库根目录执行 `npm --prefix main run import:videos -- "/外部上传根目录"`，一次性提取许可并预检素材；不会覆盖已有 JSON 或刷新其上传时间。
3. 启动开发服务或执行 `npm --prefix main run build`，自动扫描资料、校验引用、读取本体时长、填充模板并更新视频列表和详情入口。开发服务监听 `Material/videos/项目目录/project.json` 的新增、修改和删除，通过 Vite 自动重启重新生成，已打开的页面随之刷新；其他上传文件不触发扫描，须最后写入／更新 JSON。校验失败保留上一版产物并在终端报错；修正 JSON 后自动重试。线上仍需构建并部署新的完整 `main/dist/`。

DOCX 提取器仅处理字段标签与值分段排列的许可；Pages 由 harness 读取后交付相同 JSON，不由网站构建过程解析。需要本地 Python 3 和 `ffprobe`，不新增 npm 包。

## project.json 契约

放在每个视频项目目录内。以下为格式示例，不代表当前已入库项目：

```json
{
  "type": "video",
  "id": "test-video-01",
  "uploadedAt": "2026-10-30T12:37:19.069Z",
  "title": "测试视频01",
  "description": "填写该项目自己的简介",
  "summary": "填写许可中的总结，与简介分别保存",
  "category": "动画视频",
  "year": 2026,
  "software": "FFmpeg",
  "audio": "沿用源视频音轨",
  "assets": {
    "video": "/assets/generated-videos/test-video-01/video.mp4",
    "cover": "/assets/generated-videos/test-video-01/cover.jpg",
    "stills": [
      "/assets/generated-videos/test-video-01/still-1.jpg",
      "/assets/generated-videos/test-video-01/still-2.jpg",
      "/assets/generated-videos/test-video-01/still-3.jpg"
    ]
  }
}
```

- `id` 直接读取许可的“希望展示的域名”，仅允许小写英文字母、数字和单连字符分词（如 `alice-idle`）；不接受中文、空格、完整网址、斜杠、百分号或首尾／连续连字符。缺项、未填写提示或同类型 ID 重名时停止，不按标题兜底、不自动改名。站点域名不变，中文标题和素材目录名不变；ID 确定后保持稳定。生成 `/videos/id/`，例如 `/videos/alice-idle/`。
- `uploadedAt`：首次入库的 UTC ISO 时间。新上传在前；时间相同时按名称 A–Z 排列。一次导入的全部项目共用批次时间，重新构建不会改变它。
- `description` 对应许可“简介”，展示在播放器右侧；`summary` 对应独立“总结”，展示在播放器下方，均为非空文字且保留换行。视频不再要求或展示“制作”；历史 JSON 中保留的 `creator` 不再用于视频页面或列表。
- 分类：动画视频、剧情短片、实验短片，分别映射到现有筛选代码；年份必须是非负整数，其余项目字段为非空文字。
- 素材路径为 `/assets/generated-videos/id/video.ext`、`cover.ext`、`still-1.ext` 等站内地址，真实文件位于 main/dist；必须精确归属当前类型／ID／角色，不接受旧相对路径或符号链接。输入仍用原始精确前缀识别用途。封面及导出帧使用 JPG/JPEG、PNG、WebP 或 AVIF；本体使用 MP4 或 WebM，需能被 ffprobe 读取并具有有效时长，是否可被目标浏览器播放仍需实际验证。
- 至少三张独立导出帧；首版按 JSON 顺序展示前三张，不自动抽帧补缺，也不把导出帧当封面。顺序无需随机化。
- 原始许可与 JSON 不进入公开媒体目录；全部有效导出帧保留到 dist，详情显示前三张。缺 JSON 的目录视为未完成归档，不进入列表；已写 JSON 但数据无效则报错停止构建，不静默使用演示数据。

## 模板与产物

- `main/Template contents/video Template/index.html`：唯一视频详情结构，`{{字段}}` 为明确填充位置，许可文字均转义；只有生成器创建的导出帧及换行片段插入为 HTML。
- `main/scripts/video-projects.js`：扫描、校验、媒体信息、排序、模板填充与产物准备；与 `main/vite.config.js` 一起接入开发和生产路径。
- `main/.generated/videos/项目标识/index.html`：生成的临时 HTML，作为 Vite 输入；发布后为 `main/dist/videos/项目标识/index.html`。
- `main/public/assets/generated-videos/项目标识/`：开发用相对符号链接，指向 `main/dist/assets/generated-videos/id/` 持久媒体；网页资源地址保持不变。只有临时页和 public 链接是可重建缓存，dist 媒体不可自动删除。详见[构建媒体存储](../README.md#构建媒体存储)。
- 列表前端通过 Vite 虚拟模块读取展示字段；不向列表交付视频本体路径，也不加载本体探测时长。时长在生成阶段读取并共用。
- 内部模板 URL 仍可本地预览，以当前首个有效项目填充并保留 `noindex`；正式生成页移除它。无有效项目时没有可填充的预览资料，需先完成入库。

视频详情按新版 SVG 排列：年份在标题上方，分类和时长在标题下方，右侧为作品编号、简介、类别、软件和音频，播放器下方为独立总结。编号与底部“上一个作品／全部视频／下一个作品”均按完整视频序列生成，首尾禁用，不受列表筛选影响。媒体仍按真实比例、12px 圆角且无黑边显示，播放器交互保持现行实现。

## 最新标签

在卡片资料行前显示“最新 · ”，仅当项目属于完整列表的最新上传批次，且 `0 ≤ 当前时间 − 上传时间 < 72 小时`。同批多个项目同时符合条件；筛选不改变最新批次。

浏览器按当前时间计算，并在到期及页面恢复可见时更新，不需重新构建或刷新页面。无脚本回退仍保留完整封面、资料和详情链接，不显示依赖实时判断的“最新”标签，避免静态页面长期保留过期标记。

## 验证与实现取舍

运行 `cd main` 后执行 `node --test` 和 `npm run build`。测试覆盖 DOCX 字段提取、整批失败不写 JSON、时间不被重置、排序、模板转义、引用越界、生成目录保护、详情映射与 72 小时边界。列表播放标记只用与详情中央图标一致的静态白色描边 SVG 和阴影，不加载其播放或变形动画代码。桌面、窄屏、播放及无脚本路径另外用浏览器检查。

复用结论：**compose**，沿用项目已安装的 Vite 7 多页面入口、HTML 插件和现有播放器，结合 Node/Python 标准库及本机 ffprobe。对比了 [Vite 插件 API](https://vite.dev/guide/api-plugin.html)、[Mustache 原文](https://mustache.github.io/mustache.5.html) 和 Node 本地文件 API。只需固定字段与三个受控 HTML 片段，不安装完整模板引擎，不引入另一套静态站点框架。

| 核对维度 | 本轮决定 |
| --- | --- |
| 来源 | 现有 Vite 7.3.7 与项目插件、Node/Python 标准库、本机 ffprobe；2026-10-30 核对本地代码和官方接口 |
| 许可 | 沿用现有依赖许可；Mustache 仅比较文档，没有复制实现或新增依赖 |
| 权限 | 读取项目 JSON／素材；仅生成器拥有的临时页与媒体链接可重建；无外部账户和线上写入 |
| 文件树 | Node 实现在 `main/scripts/video-projects.js`；DOCX 入口在同目录 Python 脚本；模板与媒体路径显式校验，无隐含远端模板 |
| 维护 | 随本工程手动维护；Vite、播放器继续按原锁文件与共享代码维护，不单独升级 |
| 适配 | 复用现有静态页面、Masonry、播放器及 Vite 文件监听／重启接口；未实现 Pages 解析与首页接入 |
| 成本 | 无新增 npm 包或服务；本地媒体探测与少量链接元数据；dist 为唯一持久媒体库，构建不复制、不清空作品素材 |
| 无人值守边界 | 无完成 JSON 的目录跳过；有效契约才生成；数据错误、越界、未知模板字段和非本生成器目录均停止，不发布、不覆盖原件 |

自动测试使用 `main/tests/fixtures/video/` 中独立合成的 1 秒视频、四张小图及测试许可，不依赖 Material 中的演示作品；删除测试视频01–04 不影响这套夹具，也不会使夹具进入网站。
