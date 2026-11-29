# ludimatics

## 你该怎么提交文章

博客网采用astro构建并且将网站的构建文件存在github公开仓库里面，那么这就说明我没有时间也**没有必要**去单独开发一个网站的投稿组件。所以我们的投稿方式即为对于 https://github.com/sludamiitc/ludimatics-blog 线上仓库提交PR，之后我们会探讨如何提交PR以及什么样的PR是会被接受的。

ludimatics的数据结构**非常简单**，就是一个 $列表 + 文章$ 的架构。那么你如果想要提交一个文章，你只需要先想好它属于哪一个列表。

我们的文章主题是仓库 articles/ 目录下的\*.astro或者是\*.mdx。如果你需要在文章中引用一些图片等资料，那么这些补充材料建议放在 public/figs/list_name/ 目录下，这个list_name就是你的文章所属的列表的id。

我们简单介绍一下一篇 \*.astro 文章怎么写。

```astro
---
import Math from '../src/components/Math.astro';
import Code from '../src/components/Code.astro';
import Note from '../src/components/Note.astro';

export const meta = {
  title: '随机变量上的施术之手',
  date: '2026-11-27',
  updated: '2026-11-27',
  author: ['sludamiitc'],
  status: 'published',
  lists: [{ list: 'math-learning', id: '11-27', list_index: 0}],
};
---

<p>图形学的要害在于渲染，渲染的要害在于BRDF方程，而理解BRDF方程的要害又在于测度论和概率论。现在AI已经能够大大方方证明各种奇妙的猜想了。兴许人类真的会如某些“先知”所言，彻底被AI的通天大黑手征服。虽然在2026年11月27日，我文章写到这里的时候Copilot依然没有哪怕猜对一次我要写什么。</p>

<br/>

<p>我非常推荐各位在写博客、文章、论文的时候用VSCode并打开Copilot补全功能。它是一个非常好用的文章评判工具。如果各位读者在写文章的时候发现Copilot每每先你一步猜出你想说什么，让你可以愉快的猛敲Tab行云流水写完一篇文章的话。那这篇文章就没有必要发出来了。</p>

<br/>

<p>当我真正的开始阅读图形学相关的论文的时候，只是深感自身数学知识的匮乏。所以是时候去系统性的学习一下数学了，在这个数学被AI及其无端崇拜者逐渐消灭的年代。</p>

<br/>

<p>在普林斯顿概率论教材上给出的生成函数的定义是这样的</p>

<Math tex={String.raw`G_X(s) = \mathbb{E}[s^X] = \int_{-\infty}^{\infty} s^x f_X(x) dx`} display/>

<br/>

<Math tex={String.raw`G_X(s) = \mathbb{E}[s^X] = \sum_{x=0}^{\infty} s^x \mathbb{P}(X = x)`} display />

<p>书上给的是关于离散型随机变量和连续型随机变量的两种形式，不过在之后我们会使用一个强大的数学工具将其统一。</p>

<br/>

<p>这其实是用一个指数函数去做了一个广义上的卷积，而我们在学两个独立随机变量的卷积的时候通常接触到的公式是：对于 <Math tex={String.raw`Z = X+Y`} /> 我们有 <Math tex={String.raw`f_Z(z) = \int_{-\infty}^{\infty} f_X(t)f_Y(z-t) dt`} /> 但是这样就有一点不好，就是我们学习的是一个<strong>公式</strong>而非<strong>运算符</strong>。公式总是令人头痛，而运算符总是相对优雅。那么这样，我们不妨把卷积就看成是两个无穷向量的<strong>点乘</strong>。那么对于独立的离散型随机变量上的卷积来讲。它就可以写成这个点乘</p>

<Math
  display
  tex={String.raw`\displaystyle
\mathrm{Vector}(X) = (p_0,\ p_1,\ p_2,\ \ldots),
\qquad p_k = \mathbb{P}(X = k)`}
/>

<Math
  display
  tex={String.raw`\displaystyle
\mathbb{P}(X + Y = t)
= \mathrm{Vector}(X) \cdot \mathrm{Vector}(t - Y)
= \sum_{k=0}^{t} p_k\, q_{t-k}`}
/>

```

唯一值得关注的就是对于 export const meta 变量的声明。我们规定一个文章需要声明如下几个变量。

|变量名|类型|做什么|
|---|---|---|
|title|string|文章标题|
|date|string|文章撰写日期|
|author|list of string|作者是哪些人|
|status|string|文章的状态|
|lists|list of dictionary|文章属于哪些列表|

list of dictionary的dictionary 我们则做出如下解释。

|变量名|类型|做什么|
|---|---|---|
|list|string|列表的id|
|id|string|这篇文章在这个列表中拥有的id|
|list_index|int|这篇文章在这个列表的优先级|


如果你要单独开一个列表，你则需要提交对于 index.json 的修改。

```json
{
  "site": {
    "title": "Ludimatics",
    "tagline": "开发日志与学习笔记",
    "description": "图形学、渲染、游戏开发。记录正在做的东西和正在学的东西。",
    "email": "hi@ludimatics.com",
    "url": "https://ludimatics.com"
  },
  "boards": {
    "list": {
      "title": "LIST",
      "source": "date"
    },
    "exploration": {
      "title": "EXPLORATION",
      "source": "declared",
      "lists": [
        {
          "id": "math-learning",
          "title": "草舍耕锄之后，怎么学习数学？",
          "max_preview_count": 3
        }
      ]
    }
  }
}

```

你只需要在"exploration"的"lists"下面增加相同格式的元素即可。其中"title"是列表的标题，而"id"是列表的唯一索引源，"max_preview_count"则是列表在主页下最多展示前多少篇文章。

还有一点就是astro的编辑是通过引用组件进行的，你可以查看src/components/当中已有的组件，或者说你也可以自己编辑组件并且提交相应的PR，我们通常都会接受。

当然，大多数人写博客会采用更加简单的markdown文件格式，这里我们也提供对于.mdx的支持。其中关于声明部分和组件引用部分和.astro完全相同。其余的则是彻底的markdown语法。

```mdx
import Math from '../src/components/Math.astro';
import Note from '../src/components/Note.astro';

export const meta = {
  title: '随机变量上的施术之手',
  date: '2026-11-27',
  updated: '2026-11-27',
  author: ['sludamiitc'],
  status: 'published',
  lists: [{ list: 'math-learning', id: '11-27', list_index: 0 }],
};

同样一篇文章，用 `.mdx` 写就只剩正文的差别：段落就是段落，空行才是分段，标题写 `##`。

## 生成函数

书上给的定义是

$$
G_X(s) = \mathbb{E}[s^X] = \int_{-\infty}^{\infty} s^x f_X(x)\,dx
$$

行内公式也对：对独立的 $X$ 和 $Y$，有 $G_{X+Y}(s) = G_X(s)\,G_Y(s)$。

组件和 `.astro` 里的写法一模一样，因为用的是同一份组件：

<Math tex={String.raw`\sum_{x=0}^{\infty} s^x \mathbb{P}(X = x)`} display />

<Note n="1">这条注记会出现在右侧留白里（宽屏时）。</Note>
```

### 你该怎么使用VSCode编辑文章

作为投稿者，你当然希望自己的文章编辑是可以预览并且有一些比较趁手的工具的。而这将使你不得不在各种浏览器里面进行代码编辑。

虽然我们非常反感在浏览器里面写代码，但是我们更加讨厌在多个一样但是得占你多个硬盘以及内存空间的浏览器里面写代码。所以我们不会也**没有必要**再一次采用Electron开发框架去搭建一个类Obsidian的编辑工具。我们建议你把VSCode作为自己电脑上安装的最后一个Electron并直接在VSCode当中编辑即可。

我们要求的开发环境有且仅有

- 安装VSCode当中的Astro官方插件
- 安装版本高于22.23.4的Node以及pnpm 12

我们留在.vscode/当中的各种配置将会直接辅助你对于文章的编辑，这里我们列写一些基本功能。

- **编码**：一律 UTF-8 无 BOM、LF 换行、自动去掉行尾空格、文件末尾留一个空行
- **缩进**：固定 2 空格
- **Emmet**：`.astro` 里敲 `div.blk` 按 Tab，直接展开成 `<div class="blk"></div>`
- **任务**：`Ctrl+Shift+B` 起本地预览（`pnpm dev`）；`Ctrl+Shift+P` → Run Task 里另有 gen / check / edit / stage / registry 几条
- **公式片段**：敲 `<Math` 自动补成 ``<Math tex={String.raw`…`} />``，光标停在两个反引号之间，省掉 `String.raw` 和转义的踩坑
- **推荐扩展**：打开仓库时右下角会提示安装 Astro 官方插件；不装的话 `.astro` 连语法高亮都没有

同时我们强烈建议你将VSCode的Copilot代码补全功能打开，因为它除了补全代码还能

![alt text](public/figs/README/what-about-copilot.png)

在你的文章没有可能被接受的前提下让你提前知道你的文章确实没有可能被接受。

### 你应该怎么提交PR

我们接受的PR形式只有这几个

- 新增articles/\*.mdx 或者articles/\*.astro
- 修改你新增过的articles/\*.mdx 或者articles/\*astro
- 修改你修改过的articles/\*.mdx 或者articles/\*astro
- 新增public/figs/list_name/*
- 按照我们所提的要求修改index.json
- 在src/中提交对于网站源码的功能的新增或者是优化
