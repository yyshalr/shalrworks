# shalrworks / Photo Works

一个以 Three.js 与 GSAP ScrollTrigger 构建的全屏 3D 作品展示页。滚动进度同时驱动双圈螺旋、彩带高光、六张竖幅卡片的入场与归位，以及两行大字的横向穿越。

## 本地运行

```bash
npm install
npm run dev
```

打开终端输出的本地地址。

## 页面结构

- `index.html`：首屏、作品阵列与无障碍弹窗内容
- `src/main.js`：Three.js 场景、GSAP 滚动时间轴、作品弹窗交互
- `src/styles.css`：黑白灰视觉系统、桌面与手机排版、减少动态效果模式
- `public/assets`：六张本地航拍裁切图、航拍循环片段与 General Sans 字体

## 替换作品

作品标题、描述、图片路径和卡片文字集中在 `src/main.js` 顶部的 `works` 数组中。替换图片时保持 3:4 竖幅比例，并同步更新 `index.html` 中的 `img` 与弹窗索引。

页面中的作品名与文案为演示内容；原始影像来自工作区内的无人机素材。
