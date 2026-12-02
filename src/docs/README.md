# HqHelper 帮助文档维护指南

本目录下的每个 `.md` 文件对应文档站中的一个独立章节，页面展示顺序与内容均直接来源于这些 Markdown 文件，无需修改 React 代码即可增删章节或调整文案。

## 1. Frontmatter 元数据规范

每个章节文件顶部需包含如下 YAML 元数据：

```yaml
---
id: example-chapter
group: core
order: 3
title: 章节完整标题
shortTitle: 侧栏简短标题
summary: 一句话概括本章核心内容，将显示在标题下方与全局搜索摘要中。
readingMinutes: 5
---
```

- `id`：章节唯一路由标识（用于 `#/guide/<id>` 访问）。
- `group`：所属左侧目录分组，可选值为 `start`（快速上手）、`core`（核心计算工作台）、`tools`（专项实用工具）、`advanced`（进阶联动与支持）。
- `order`：同组及全站排序序号（升序排列）。

## 2. 支持的 Markdown 扩展语法

- **本页目录锚点**：所有二级标题（`## 小节标题`）会自动提取到右侧「本页目录」与全局搜索中。
- **提示框**：使用 GitHub 风格引用块即可渲染为高亮提示框：
  - `> [!TIP]`（实用技巧）
  - `> [!NOTE]`（补充说明）
  - `> [!WARNING]` / `> [!IMPORTANT]`（注意事项）
- **插图与图注**：单独一行的 `![图片说明文字](./illustrations/xxx.jpg)` 会渲染为带边框的配图，并自动将 `alt` 文本作为下方图注。
- **按键标识**：支持 `<kbd>Ctrl</kbd> + <kbd>K</kbd>` 渲染键帽样式。
- **折叠问答**：支持原生 `<details><summary>问题</summary>回答内容</details>`，天然支持浏览器 `Ctrl+F` 页内搜索自动展开。
