# Clarity · 交互式元素周期表

面向高中化学的交互式周期表，收录 118 种元素。可以按周期、族或类别高亮元素，也可以直接打开知识卡，比较原子、离子和同位素。

**[下载 Clarity.html](https://raw.githubusercontent.com/TyrionH-is-coding/Clarity/main/Clarity.html)**，保存后用浏览器打开即可离线使用，无需安装依赖。若链接显示源码，请用浏览器的「另存为」保存为 HTML 文件。

![Clarity 主界面，选中铁元素并展示原子与亚铁离子](docs/clarity.png)

## 使用方法

- 按 `/` 搜索中文名、英文名、符号或原子序数。用方向键在表格中移动，按 Enter 打开知识卡。
- 悬停或轻触元素查看预览。点击元素或预览区打开知识卡，可切换部分核素，查看前 20 号元素的原子结构示意图。
- 点击行、列标记高亮周期或族。在「显示」中切换族的标法、中文名和相对原子质量。
- 表下第一排可学习碱金属的共同性质、卤素的置换反应、过渡金属的轨道排布和类金属的半导体性质。第二排可高亮其他类别或展开镧系、锕系。

配色和光泽用于辅助分组。教材章节和数据来源可在页面上方的书本按钮中查看。

## 本地开发

使用 Node.js 运行以下命令，无需安装第三方包。

```sh
node server.mjs
```

在浏览器中打开 [本地开发页面](http://127.0.0.1:4173/)。修改源文件后运行 `node build.mjs`，重新生成独立版 `Clarity.html` 和两个 SVG 标志。

| 文件 | 内容 |
| --- | --- |
| `index.html`、`styles.css`、`app.js` | 主界面和交互 |
| `elements.js`、`nuclides.js` | 元素及核素数据 |
| `lessons.js`、`substances.js`、`topics.js` | 知识卡、单质资料和分类专题 |
| `brand.js`、`intro.js`、`intro.css`、`smoke.js` | 标志及片头 |
| `preview/`、`Clarity-trends.html` | 周期律预览，运行 `node preview/build.mjs` 可重新生成 |
| `Clarity-配色预览.html` | 早期配色对比，保留当时的界面 |
| `archive/learning/` | 早期学习与练习模块，当前主页面未加载 |

本仓库不含教材原书、原页图片和全文检索库。运行和构建周期表无需这些文件。
