# 网页字体

全站使用思源黑体简体中文（Source Han Sans SC），由 `main/src/foundation.css` 统一声明并继承到主页、images/videos 目录和 image/video 详情模板；普通文字与按钮均使用同一字体。作品图片与已经转曲的艺术字标保留素材本身的形状。

- 字体：`source-han-sans-sc-variable.woff2`，官方 2.005R 的 `Variable/WOFF2/OTF/SourceHanSansSC-VF.otf.woff2`，完整字库，可变字重 250–900，14,270,432 字节。
- 来源：[Adobe 官方固定版本](https://github.com/adobe-fonts/source-han-sans/tree/2.005R)，2026-10-29 获取；与上游 Git blob `28045fc4cc3a2c66bd096573cec049e859879380` 比对一致，字体未经修改。
- 许可：随附 `SourceHanSans-LICENSE.txt`，SIL OFL 1.1；部署时与字体一起保留。
- 更新：手动从同一官方仓库选定版本，成组替换字体和许可，核对字重范围、页面中英文实际渲染与布局。使用自托管资源，无运行时 CDN；完整字库首次加载约 14MB，后续浏览器复用缓存。

原 `general-sans-*.woff2` 文件暂留，不再被页面字体声明引用。视频详情的倍速数字为本机同家族 Regular 字形的一次性 SVG 轮廓，沿用 morphicons 变形，浏览器不依赖本机安装字体。
