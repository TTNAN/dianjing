// 把圈选区域 + 设计术语 + 选定方案，组装成给 AI 编程工具的提示词。
import { TERM_INDEX } from "./vocab.js";

export function locate(r, W, H, lang) {
  const cx = (r.x + r.w / 2) / W, cy = (r.y + r.h / 2) / H;
  const v = cy < 0.25 ? 0 : cy > 0.75 ? 2 : 1;
  const h = cx < 0.33 ? 0 : cx > 0.67 ? 2 : 1;
  const zh = [["左上", "顶部中间", "右上"], ["左侧", "中部", "右侧"], ["左下", "底部中间", "右下"]];
  const en = [["top-left", "top-center", "top-right"], ["middle-left", "center", "middle-right"], ["bottom-left", "bottom-center", "bottom-right"]];
  const fullWidth = r.w / W > 0.85;
  if (lang === "en") return fullWidth ? `full-width, ${["top", "middle", "bottom"][v]} of the screen` : en[v][h];
  return fullWidth ? `${["顶部", "中部", "底部"][v]}通栏` : zh[v][h];
}

// 选定方案里的内联样式（去重、去掉纯布局噪音），就是这一版最具体的"长什么样"
export function variantCss(v, limit = 14) {
  const html = String(v?.html || "");
  const out = [];
  for (const m of html.matchAll(/style\s*=\s*"([^"]*)"/g)) {
    for (const decl of m[1].split(";")) {
      const d = decl.trim().replace(/\s+/g, " ").replace(/\s*:\s*/, ": ");
      if (!d.includes(":")) continue;
      if (/^(width|height|margin|flex|box-sizing)\s*:/i.test(d)) continue; // 版式噪音，写进提示词反而误导
      if (!out.includes(d)) out.push(d);
    }
  }
  return out.slice(0, limit).join("; ");
}

// 方案 HTML 的节选：只取结构骨架给 AI 看层级，不塞整段
export function variantSnippet(v, limit = 420) {
  const html = String(v?.html || "").replace(/\s+/g, " ").trim();
  if (!html) return "";
  return html.length > limit ? html.slice(0, limit) + "…" : html;
}

/**
 * 组装提示词。
 * opts.annotated：
 *   "attached"  —— 这条消息会带上标注图（复制时选了「文字 + 标注图」）
 *   "available" —— 只复制了文字（默认）：提示 AI 用户可能另外附上标注图
 *   "none"      —— 没有标注图可给
 */
export function buildPrompt(state, lang = "zh", opts = {}) {
  const { regions, image } = state;
  const attached = opts.annotated || "available";
  const W = image?.w || 1, H = image?.h || 1;
  const L = lang === "en";
  // 只有提了方向的区域才写进提示词（空框不写，避免给 AI 塞噪音）；
  // 标题保留它在标注图上的原始编号，两边才对得上。
  const active = regions
    .map((r, i) => ({ r, i }))
    .filter(({ r }) => r.terms.length || r.note?.trim() || r.chosen != null || r.text?.trim());
  const out = [];
  out.push(L ? "# UI change request" : "# UI 修改请求");
  const attachLine = L
    ? attached === "attached"
      ? "An annotated screenshot is attached to this message; its numbers match the boxes below. "
      : attached === "none"
      ? "No annotated image is available; locate the elements by box coordinates, text and position. "
      : "If you can read images, ask me for the annotated screenshot (numbers match the boxes below). "
    : attached === "attached"
      ? "标注图随这条消息一起附上，图上的编号与下面的条目对应。"
      : attached === "none"
      ? "没有标注图，请按坐标、文字和位置定位元素。"
      : "如需看图，我可以补上标注图（图上编号与下面的条目对应）。";
  out.push(L
    ? `I marked ${active.length} element(s) on a ${W}×${H}px screenshot. ${attachLine}Change ONLY these elements, keep everything else as is, and reuse the project's existing design tokens/components.`
    : `我在一张 ${W}×${H}px 的界面截图上标出了 ${active.length} 处要改的地方。${attachLine}只修改这些元素，其余保持不变，并优先复用项目里已有的设计变量和组件。`);

  active.forEach(({ r, i }) => {
    out.push("");
    const type = L ? (r.recog?.type_en || "element") : (r.recog?.type_zh || "元素");
    out.push(`## ${i + 1}. ${type} — ${locate(r, W, H, lang)}`);
    out.push(L
      ? `- Box: x=${Math.round(r.x)}, y=${Math.round(r.y)}, w=${Math.round(r.w)}, h=${Math.round(r.h)} (px on the screenshot)`
      : `- 位置：x=${Math.round(r.x)}, y=${Math.round(r.y)}, 宽 ${Math.round(r.w)}, 高 ${Math.round(r.h)}（截图像素）`);
    if (r.recog?.description) out.push((L ? "- Currently: " : "- 现状：") + r.recog.description);
    if (r.text?.trim()) out.push((L ? "- Text in the region: " : "- 框内文字：") + r.text.trim());
    const terms = r.terms.map((id) => TERM_INDEX[id]).filter(Boolean);
    if (terms.length) {
      out.push(L ? "- Desired changes:" : "- 期望修改：");
      terms.forEach((t) => out.push(`  - ${t.prompt[lang]}`));
    }
    if (r.note?.trim()) out.push((L ? "- In my words: " : "- 我的原话：") + r.note.trim());
    const v = r.variants?.[r.chosen];
    if (v) {
      out.push((L ? `- Chosen direction: "${v.title}" — ` : `- 选定方案：「${v.title}」— `) + (v.summary || ""));
      (v.changes || []).forEach((c) => out.push(`  - ${c}`));
      const css = variantCss(v);
      if (css) out.push((L ? "  - Reference CSS: " : "  - 参考 CSS：") + css);
      const snippet = variantSnippet(v);
      if (snippet) {
        out.push(L ? "  - Reference structure (trimmed):" : "  - 参考结构（节选）：");
        out.push("    " + snippet);
      }
    }
  });

  out.push("");
  out.push(L
    ? "Before editing, find the component that renders each element (match by text and position). After editing, briefly list the files you changed."
    : "动手前先根据文字和位置找到渲染每个元素的组件；改完后简要列出你改了哪些文件。");
  return out.join("\n");
}
