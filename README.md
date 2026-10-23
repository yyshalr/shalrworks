# shalrworks / Selected Works

一个以 Three.js 与 GSAP ScrollTrigger 构建的单页作品展示站。首页、视频作品、平面作品和联系页在同一条滚动路径中依次展开。

## 页面顺序

1. `#home`：首页与书法主视觉
2. `#video-works`：视频作品
3. `#photo-works`：平面设计作品与 3D 螺旋展示
4. `#contact`：联系页

四个部分都由 `index.html` 提供。`video-works.html`、`photo-works.html` 和 `contact.html` 保留为独立预览入口。

## 本地运行

```bash
npm install
npm run dev
```

打开终端输出的本地地址。

## 页面结构

- `index.html`：首页
- `video-works.html`：视频作品与播放弹窗
- `photo-works.html`：平面设计作品与无障碍弹窗
- `contact.html`：联系页
- `src/main.js`：Three.js 场景、GSAP 滚动时间轴、作品弹窗交互
- `src/styles.css`：黑白灰视觉系统、桌面与手机排版、减少动态效果模式
- `src/site.css` / `src/site.js`：首页、视频页、联系页及跨页交互
- `public/assets`：书法矢量、六张本地航拍裁切图、四段视频预览与 General Sans 字体

## 替换作品

作品标题、描述、图片路径和卡片文字集中在 `src/main.js` 顶部的 `works` 数组中。替换图片时保持 3:4 竖幅比例，并同步更新 `index.html` 中的 `img` 与弹窗索引。

页面中的作品名与文案为演示内容；原始影像来自工作区内的无人机素材。
