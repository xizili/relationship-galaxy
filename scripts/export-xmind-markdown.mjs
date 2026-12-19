import { writeFileSync } from "node:fs";
import source from "../src/xmind-source.json" with { type: "json" };
import { nodes, links, groups, sourceSummary } from "../src/data.js";

const nodeMap = new Map(nodes.map((node) => [node.id, node]));
const lines = [
  "# 关系的银河 · XMind 文字对照", "",
  `原图包含 ${sourceSummary.people} 位人物、${source.topics.filter((topic) => topic.kind === "topic").length} 个主题、${source.relationships.length} 条关系。排除 ${sourceSummary.omittedEmptyNodes} 个无标题、无关系的空占位节点。`, "",
  `网站共展示 ${sourceSummary.people} 位人物、${sourceSummary.topics} 个主题、${links.length} 条关系。由人物注释提取的主题和连线另列在文末。`, "",
  "原图的节点和关系文字原样保留，箭头合并 XMind 默认样式与关系自身样式后读取。此文件是源图转录，不代表已逐条完成史实考证；规范姓名、领域分类和简短介绍为网页整理。", "",
  "## 人物与主题", ""
];
for (const node of nodes.filter((node) => node.sourceId)) {
  lines.push(`### ${node.kind === "topic" ? "★ " : ""}${node.cn} · ${node.name}`, "", `网页 ID：${node.id}；XMind ID：${node.sourceId}`, "", `**年代：** ${node.years}`, "", `**简短介绍：** ${node.summary}`, "", "**XMind 节点原文：**", "", ...node.sourceText.split("\n").map((line) => `> ${line}`), "");
  if (node.biographySources?.length) lines.push("补充资料：" + node.biographySources.map((item) => `[${item.label}](${item.url})`).join("、"), "");
  lines.push(`网页导航领域：${groups[node.group].label}；标签：${node.tags.join("、")}`, "");
}
lines.push("## 原图关系", "", "端点顺序保留原文件次序；← 表示箭头指向左端，↔ 表示双向，— 表示无向。未注释关系不补造文字。", "");
links.filter((link) => link.origin !== "node-notes").forEach((link, index) => {
  lines.push(`### ${index + 1}. ${nodeMap.get(link.originalSource).cn} ${link.originalDirection} ${nodeMap.get(link.originalTarget).cn}`, "", `XMind 关系 ID：${link.id}`, "", `图上短标签：${link.label}`, "", "原文：", "", ...(link.fullText ? link.fullText.split("\n").map((line) => `> ${line}`) : ["（原图有连线，未标注文字。）"]), "");
});
lines.push("## 网站从人物注释中提取的主题", "");
for (const node of nodes.filter((node) => node.origin === "node-notes")) {
  lines.push(`### ★ ${node.cn} · ${node.name}`, "", node.summary, "");
  for (const link of links.filter((link) => link.target === node.id)) {
    const person = nodeMap.get(link.source);
    lines.push(`- ${person.cn} → ${node.cn}（${link.label}），见人物条目 ${person.sourceId}`);
  }
  lines.push("");
}
writeFileSync(new URL("../public/xmind-map.md", import.meta.url), lines.join("\n"));
console.log(`已导出 ${source.relationships.length} 条原图关系及 ${links.length - source.relationships.length} 条人物注释关系。`);
