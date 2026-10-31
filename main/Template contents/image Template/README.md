# 美术详情页模板

设计依据：[shalrworks-images-alpha.svg](../../../design-previews/shalrworks-images-alpha.svg)。保留标题、主图与意境、右侧简介资料、辅助图形与元素、作品导航和页脚；手机单列。复用 `foundation.css`、`images.css` 与 `image-detail.css`，不新增 JavaScript、灯箱或轮播。

[内部预览](http://127.0.0.1:4173/Template%20contents/image%20Template/) 使用当前首个有效美术项目并保留 `noindex`；无项目时显示暂无预览数据，不借用演示项目。模板自身不加入正式发布入口。

`{{字段}}` 由 `main/scripts/image-projects.js` 填充。标题、简介、意境、分类、年份与制作使用许可对应字段；文字转义，简介换行保留，意境空行分段。本体、辅助图形、色板分别使用当前项目的独立素材与真实尺寸，不沿用旧的照片裁切；沿用现有列宽，高度随每张图片的原始比例向下展开，点击仍打开原图。

`{{position}}` 以及 `{{previous}}`／`{{next}}` 依完整“全部”作品序列生成，不随分类筛选改变；首尾按钮原生禁用。正式页移除 `noindex`，输出为 `/images/项目标识/`，各详情共用同一份 CSS。

JSON 字段、分类映射、素材限制、生成目录、监听及验证方式见 [美术自动生成说明](<../../images contents/README.md>)。不要逐项目复制或维护模板业务代码，也不要手改生成缓存。
