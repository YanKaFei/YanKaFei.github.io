# 魏寅祺 · Wei Yinqi / SaltCoffee

[中文首页](https://yankafei.github.io/) · [English](https://yankafei.github.io/en.html)

剧场、精神分析与生成式人工智能领域的个人研究、创作与开源实践。

Independent research and creative work across theatre, psychoanalysis, generative AI and software development.

| 中文 | English |
| --- | --- |
| [判断力从何而来](https://yankafei.github.io/judgment.html) | [Where Does Judgment Come From?](https://yankafei.github.io/judgment-en.html) |
| [从演员的身体行动到生成式舞台](https://yankafei.github.io/stage.html) | [From Actors’ Physical Actions to a Generative Stage](https://yankafei.github.io/stage-en.html) |
| [舞台时序实验与数据](https://yankafei.github.io/lab.html) | [Interactive demo and data](https://yankafei.github.io/lab-en.html) |
| [开源项目](https://yankafei.github.io/index.html#projects) | [Selected projects](https://yankafei.github.io/en.html#projects) |
| [作品与荣誉](https://yankafei.github.io/index.html#works) | [Selected works and awards](https://yankafei.github.io/en.html#works) |

前端为纯静态页面。下载后用浏览器打开 `index.html` 或 `en.html` 即可离线阅读。演示使用合成时序。研究所需的模型访问、参与者、场地与伦理审批均待落实。公开资料不含排练原始录音。

The static site opens locally from `index.html` or `en.html`. The demos use synthetic timing. Model access, participants, venue and ethics review are pending. The archive excludes rehearsal recordings.

从 `research-data.zip` 解压后，在 `data` 文件夹内运行 `node reproduce.cjs`，可复核图 3 至图 5 的计算。

To verify the calculations for figures 3–5, extract `research-data.zip` and run `node reproduce.cjs` inside its `data` directory.

© 2026 魏寅祺 / Wei Yinqi. 作品图像来自作者作品集。各开源项目适用其各自仓库的许可。Portfolio images are drawn from the author’s work. Software projects carry their own repository licences.

## 浏览与交互 / Navigation

首页剧照支持左右方向键、触摸滑动和缩略图选择。手动切换会暂停轮播，点播放键可以恢复。点击剧名查看大图，用左右方向键翻页，按 Esc 关闭。作品区可在索引和画廊之间切换，也可按剧场和 AI 影像筛选。开启系统的「减少动态效果」后，首页默认暂停轮播并关闭装饰性动效。

Use the arrow keys, swipe, or choose a thumbnail to change the opening photograph. Manual selection pauses autoplay. Select the title to view a still, use the arrows to step through the gallery, and press Esc to close. The works index includes a grid view and category filters. Reduced motion pauses autoplay by default and disables decorative transitions.

`site.css` 和 `site.js` 由 8 个静态页面共用。保留 `fonts/` 和根目录中的相对路径即可离线阅读，无需构建。标题字体使用 Noto Serif SC 子集和 Instrument Serif，授权文本见 `fonts/`。项目仓库和影片外链需要网络。

All eight pages share `site.css` and `site.js`. Keep the relative paths and the `fonts/` directory intact. No build step is required. The bundled Noto Serif SC subset and Instrument Serif ship with their OFL licences in `fonts/`. External projects and films require an internet connection.
