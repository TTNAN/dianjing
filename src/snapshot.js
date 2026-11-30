// 导出图片：把 SVG 画成位图、把一个真实 DOM 元素拍成 PNG（不需要任何打包器或第三方库）。
//
// 两条路：
//   svgToCanvas(markup, w, h, scale) —— 内置示例本来就是 SVG，直接当作图片加载后画到画布上。
//   elementToCanvas(el, { ... })      —— 画界面模式的手机屏幕是 HTML/CSS：先把每个节点的
//                                       计算样式写回行内（相当于"冻结"当前排版），再塞进
//                                       <foreignObject> 变成一张 SVG，最后同样画到画布上。
// 写回计算样式是必须的：SVG 图片里的文档拿不到页面样式表，不冻结就会退回无样式的裸 HTML。

// 常用属性 + 拿来排版/上色的长尾属性。取计算值而不是样式表里的声明，
// 所以主题变量（--sk-*）在这里已经是最终颜色，导出图不依赖页面环境。
const PROPS = [
  "display", "position", "top", "right", "bottom", "left", "z-index", "float", "clear",
  "box-sizing", "width", "height", "min-width", "min-height", "max-width", "max-height",
  "margin-top", "margin-right", "margin-bottom", "margin-left",
  "padding-top", "padding-right", "padding-bottom", "padding-left",
  "flex", "flex-flow", "flex-direction", "flex-wrap", "flex-grow", "flex-shrink", "flex-basis",
  "align-items", "align-content", "align-self", "justify-content", "justify-items", "justify-self",
  "order", "gap", "row-gap", "column-gap", "grid-template-columns", "grid-template-rows",
  "grid-auto-flow", "place-items", "place-content",
  "border-top-width", "border-right-width", "border-bottom-width", "border-left-width",
  "border-top-style", "border-right-style", "border-bottom-style", "border-left-style",
  "border-top-color", "border-right-color", "border-bottom-color", "border-left-color",
  "border-top-left-radius", "border-top-right-radius", "border-bottom-right-radius", "border-bottom-left-radius",
  "background-color", "background-image", "background-size", "background-position", "background-repeat", "background-clip", "background-origin",
  "color", "font-family", "font-size", "font-weight", "font-style", "font-variant-numeric",
  "line-height", "letter-spacing", "word-spacing", "text-align", "text-decoration-line", "text-overflow",
  "text-shadow", "text-transform", "white-space", "word-break", "overflow-wrap", "vertical-align",
  "overflow", "overflow-x", "overflow-y", "opacity", "visibility", "box-shadow", "filter", "backdrop-filter",
  "transform", "transform-origin", "object-fit", "object-position",
  "fill", "fill-opacity", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "stroke-opacity",
];

// 沿两棵同构子树并行遍历，把计算样式逐条写到克隆节点上
export function inlineComputedStyles(src, dst) {
  if (!src || !dst || src.nodeType !== 1) return;
  const cs = getComputedStyle(src);
  let css = "";
  for (const p of PROPS) {
    const v = cs.getPropertyValue(p);
    // "none" 也得写：去掉它，SVG 图标会变回默认的黑色实心块
    if (v) css += `${p}:${v};`;
  }
  dst.setAttribute("style", css);
  const a = src.children, b = dst.children;
  for (let i = 0; i < a.length && i < b.length; i++) inlineComputedStyles(a[i], b[i]);
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("图片解码失败"));
    img.src = src;
  });
}

// SVG 字符串 → 画布。scale 只影响输出像素（SVG 是矢量，放大不糊）。
export async function svgToCanvas(markup, width, height, scale = 2) {
  const doc = String(markup)
    .replace(/\swidth="[^"]*"/, ` width="${width}"`)
    .replace(/\sheight="[^"]*"/, ` height="${height}"`);
  const url = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(doc);
  const img = await loadImage(url);
  const c = document.createElement("canvas");
  c.width = Math.round(width * scale);
  c.height = Math.round(height * scale);
  const g = c.getContext("2d");
  g.drawImage(img, 0, 0, c.width, c.height);
  return c;
}

// 把页面里已经加载的字体读成 base64，塞进导出用的 SVG。
// 不塞的话，SVG 图片内的文档拿不到页面里的 @font-face，宋体标题会掉成系统衬线。
async function fontCss(files) {
  const faces = [];
  for (const { url, family, weight } of files) {
    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      const buf = new Uint8Array(await res.arrayBuffer());
      let bin = "";
      for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
      const b64 = btoa(bin);
      faces.push(`@font-face{font-family:"${family}";font-weight:${weight};font-style:normal;src:url(data:font/woff2;base64,${b64}) format("woff2");}`);
    } catch { /* 字体拿不到就用回退字体，导出不能因此失败 */ }
  }
  return faces.join("");
}

// 真实 DOM 元素 → 画布。只拍元素的可见区域（宽高由调用方给）。
export async function elementToCanvas(el, { width, height, scale = 2, fonts = [] } = {}) {
  const w = Math.round(width || el.clientWidth);
  const h = Math.round(height || el.clientHeight);
  const clone = el.cloneNode(true);
  // 交互用的装饰不进图：拖拽把手、选中描边、插入线、跳转角标
  clone.querySelectorAll(".sk-grip, .sk-drop-line, .sk-link").forEach((n) => n.remove());
  clone.querySelectorAll(".sel").forEach((n) => n.classList.remove("sel"));
  clone.querySelectorAll("[data-pid]").forEach((n) => n.removeAttribute("data-pid"));
  inlineComputedStyles(el, clone);
  // 根节点的尺寸以调用方为准（原元素可能是被缩放的手机里的一小块）
  clone.style.width = w + "px";
  clone.style.height = h + "px";
  clone.style.overflow = "hidden";
  clone.style.zoom = "1";

  const host = document.createElement("div");
  host.setAttribute("xmlns", "http://www.w3.org/1999/xhtml");
  host.setAttribute("style", `width:${w}px;height:${h}px;overflow:hidden;position:relative;`);
  host.appendChild(clone);

  const markup = new XMLSerializer().serializeToString(host);
  const css = fonts.length ? await fontCss(fonts) : "";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w * scale}" height="${h * scale}" viewBox="0 0 ${w} ${h}">` +
    `<foreignObject width="${w}" height="${h}" x="0" y="0">${css ? `<style>${css}</style>` : ""}${markup}</foreignObject></svg>`;
  const img = await loadImage("data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg));
  const c = document.createElement("canvas");
  c.width = Math.round(w * scale);
  c.height = Math.round(h * scale);
  const g = c.getContext("2d");
  g.drawImage(img, 0, 0, c.width, c.height);
  return c;
}

// 编号角标的圆心：贴着画布边缘的元素也不能被裁掉半个（顶栏 y=0 是常态）
export function badgeCenter(x, y, cw, ch, R) {
  return {
    x: Math.min(Math.max(R + 2, x), Math.max(R + 2, cw - R - 2)),
    y: Math.min(Math.max(R + 2, y), Math.max(R + 2, ch - R - 2)),
  };
}
