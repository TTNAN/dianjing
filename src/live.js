// 本地即时预览：真截图没有可重绘的元素，就用 CSS 在圈选框里做一层"近似改后"，
// 不需要 API Key。只模拟看得见的部分（圆角、投影、明暗、饱和度、大小），
// 给出"大概会变成这样"的第一印象；精确方案仍然交给 ✦ 生成 3 个方案。
//
// 每个词条给出一组 CSS 值 + 所属的"方面"（aspect）：同一方面的词条互相覆盖，
// 不同方面的可以叠加（圆角 + 投影 + 深色一起看）。

// 每个词条所属的“方面”（aspect）：同一方面的词条互相覆盖，不同方面可以叠加。
export const LIVE_ASPECT = {
  "v-round-to-square": "radius",
  "v-square-to-round": "radius",
  "v-box-to-pill": "radius",
  "v-square-to-circle": "radius",
  rounder: "radius",
  "v-fill-to-outline": "fill",
  "v-outline-to-fill": "fill",
  "v-border-to-none": "fill",
  "v-solid-to-gradient": "fill",
  "v-light-to-dark": "fill",
  "dark-mode": "fill",
  "v-flat-to-float": "elevation",
  shadow: "elevation",
  "v-small-to-big": "size",
  "v-big-to-small": "size",
  "v-tight-to-loose": "spacing",
  "v-left-to-center": "align",
  "v-text-to-icon": "content",
  "v-full-to-inset": "inset",
  contrast: "tone",
  softer: "tone",
  flat: "tone",
  glass: "surface",
};

// 只给“看得见”的词条写 CSS；看不见的（间距、对齐、图标）仍然写进提示词，只是不在图上假装。
export const LIVE_CSS = {
  "v-round-to-square": { radius: "2px" },
  "v-square-to-round": { radius: "18px" },
  "v-box-to-pill": { radius: "999px" },
  "v-square-to-circle": { radius: "50%" },
  rounder: { radius: "18px" },
  "v-flat-to-float": { shadow: "0 10px 26px rgba(20, 20, 20, .28)" },
  shadow: { shadow: "0 10px 26px rgba(20, 20, 20, .26)" },
  "v-fill-to-outline": { radius: "10px", filter: "saturate(.55) brightness(1.12)" },
  "v-outline-to-fill": { radius: "10px", filter: "saturate(1.18) contrast(1.06)" },
  "v-border-to-none": { radius: "10px", filter: "brightness(1.03) saturate(.94)" },
  "v-solid-to-gradient": { tint: "linear-gradient(120deg, rgba(52, 70, 58, .78), rgba(185, 141, 102, .62))" },
  "v-light-to-dark": { filter: "invert(1) hue-rotate(180deg) contrast(.92)" },
  "dark-mode": { filter: "invert(1) hue-rotate(180deg) contrast(.92)" },
  "v-small-to-big": { scale: 1.06 },
  "v-big-to-small": { scale: .94 },
  "v-full-to-inset": { radius: "999px", inset: 6 },
  contrast: { filter: "contrast(1.22) saturate(1.04)" },
  softer: { filter: "saturate(.78) brightness(1.04)" },
  flat: { filter: "contrast(.94) saturate(.9)" },
  glass: { radius: "16px", filter: "blur(.6px) saturate(1.22) brightness(1.08)", tint: "rgba(255, 255, 255, .34)" },
};

export const isLive = (term) => Object.hasOwn(LIVE_CSS, term);

// 合并一组词条 → 一层预览的样式；labels 用于预览条上的说明
export function liveSpec(terms = []) {
  const spec = { radius: null, filter: [], shadow: null, scale: 1, inset: 0, tint: null, labels: [] };
  const byAspect = {};
  for (const id of terms) {
    const css = LIVE_CSS[id];
    if (!css) continue;
    byAspect[LIVE_ASPECT[id] || id] = { css, id }; // 同一方面后点的覆盖前面的
  }
  const kept = Object.values(byAspect);
  for (const { css, id } of kept) {
    spec.labels.push(id);
    if (css.radius) spec.radius = css.radius;
    if (css.filter) spec.filter.push(css.filter);
    if (css.shadow) spec.shadow = css.shadow;
    if (css.scale) spec.scale *= css.scale;
    if (css.inset) spec.inset = Math.max(spec.inset, css.inset);
    if (css.tint) spec.tint = css.tint;
  }
  spec.filter = spec.filter.join(" ");
  return kept.length ? spec : null;
}

// 给预览层写样式（app.js 只做 DOM，不重复这些判断）
export function applyLiveSpec(layer, spec) {
  const frame = layer.querySelector(".lp-frame");
  if (!frame || !spec) return;
  frame.style.borderRadius = spec.radius || "8px";
  frame.style.filter = spec.filter || "";
  frame.style.boxShadow = spec.shadow || "";
  frame.style.transform = spec.scale !== 1 ? `scale(${spec.scale})` : "";
  layer.style.padding = spec.inset ? spec.inset + "px" : "";
  const tint = layer.querySelector(".lp-tint");
  if (tint) {
    if (spec.tint) {
      tint.hidden = false;
      tint.style.background = spec.tint;
      tint.style.opacity = spec.tint.startsWith("linear-gradient") ? ".55" : "1";
      tint.style.mixBlendMode = spec.tint.startsWith("linear-gradient") ? "color" : "normal";
    } else {
      tint.hidden = true;
    }
  }
}
