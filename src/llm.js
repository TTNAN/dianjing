// 任意 OpenAI 兼容的视觉模型接口（自带 Key，Key 只存在你自己的浏览器 localStorage）。
// 这里只管三件事：发请求（带超时和取消）、把错误翻译成人话、把模型返回的 JSON 捡出来。
import { VOCAB, VISUAL } from "./vocab.js";

export const PROVIDERS = [
  { name: "OpenAI", baseUrl: "https://api.openai.com/v1", model: "gpt-4o-mini" },
  { name: "通义千问 (DashScope)", baseUrl: "https://dashscope.aliyuncs.com/compatible-mode/v1", model: "qwen-vl-max" },
  { name: "智谱 GLM", baseUrl: "https://open.bigmodel.cn/api/paas/v4", model: "glm-4v-flash" },
  { name: "OpenRouter", baseUrl: "https://openrouter.ai/api/v1", model: "openai/gpt-4o-mini" },
  { name: "Gemini (OpenAI 兼容)", baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai", model: "gemini-2.0-flash" },
  { name: "本地 Ollama", baseUrl: "http://localhost:11434/v1", model: "llava" },
];

const KEY = "dianjing.settings";
export function loadSettings() {
  try { return { ...PROVIDERS[0], apiKey: "", ...JSON.parse(localStorage.getItem(KEY) || "{}") }; }
  catch { return { ...PROVIDERS[0], apiKey: "" }; }
}
export function saveSettings(s) { localStorage.setItem(KEY, JSON.stringify(s)); }
export function hasModel(s) { return !!(s.baseUrl && s.model && (s.apiKey || /localhost|127\.0\.0\.1/.test(s.baseUrl))); }

// 默认 45 秒；测试或本地小模型可以在设置里写 timeoutMs 覆盖
export const REQUEST_TIMEOUT = 45000;

const hostOf = (baseUrl) => {
  try { return new URL(baseUrl).host || baseUrl; } catch { return String(baseUrl || "").replace(/^https?:\/\//, "").split("/")[0] || "接口"; }
};

// ---------- 错误翻译：不同原因给不同的下一步，不要都变成"请求失败" ----------
export function httpErrorMessage(status, detail = "", settings = {}) {
  const d = String(detail || "").replace(/\s+/g, " ").trim().slice(0, 200);
  const host = hostOf(settings.baseUrl);
  const tail = d ? `（服务商原话：${d}）` : "";
  if (status === 401 || status === 403) {
    return `API Key 无效或没有权限（HTTP ${status}）。请到 ⚙ 里检查 Key 是否复制完整、是不是 ${host} 这个服务商的 Key。${tail}`;
  }
  if (status === 404) {
    return `找不到接口或模型（HTTP 404）。Base URL 通常以 /v1 结尾（现在填的是 ${settings.baseUrl || "空"}），模型名也要和服务商一致。${tail}`;
  }
  if (status === 400 && /image|vision|multimodal|image_url|content|图片|视觉/i.test(detail)) {
    return `这个模型不接受图片输入，换一个支持视觉的模型（如 gpt-4o-mini、qwen-vl-max、glm-4v-flash）。${tail}`;
  }
  if (status === 400) return `请求被拒绝（HTTP 400）：多半是模型名写错，或这个模型不支持图片。${tail}`;
  if (status === 413) return `图片太大，服务商拒收（HTTP 413）。换一张小一点的截图，或在导出时缩小尺寸。${tail}`;
  if (status === 429) return `请求太频繁或额度用完了（HTTP 429）。等一会儿再试，或检查服务商账户余额。${tail}`;
  if (status >= 500) return `服务商暂时出错（HTTP ${status}）。不是你配置的问题，稍后重试。${tail}`;
  return `模型接口返回 ${status}。${tail}`;
}

// 失败原因分门别类：超时 / 主动取消 / 网络或 CORS / 服务商状态码
function fetchErrorMessage(err, { timedOut, aborted, settings }) {
  if (timedOut) {
    return `等了 ${Math.round((settings?.timeoutMs || REQUEST_TIMEOUT) / 1000)} 秒还没有回应，已自动取消。可以点「重试」，或换一个更快的模型。`;
  }
  if (aborted) return "已取消这次请求";
  const host = hostOf(settings?.baseUrl);
  const msg = String(err?.message || err || "");
  if (/failed to fetch|networkerror|load failed|Network request failed/i.test(msg)) {
    return `连不上 ${host}：可能是网络不通、被浏览器 CORS 拦截，或 Base URL 写错了。本地模型要允许跨域（Ollama 用 OLLAMA_ORIGINS=* 启动），云端服务请确认地址以 https:// 开头。`;
  }
  return `请求 ${host} 失败：${msg || "未知错误"}`;
}

function describeJsonError(text) {
  const head = String(text || "").replace(/\s+/g, " ").trim().slice(0, 120);
  return `模型返回的不是 JSON（可能被截断了，或者它没按格式回答）：${head || "（空）"}`;
}

// 修补常见的手写 JSON 毛病：中文引号、多余的逗号、没加引号的键
function repair(body) {
  return body
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/([^\\])\\(?![\\"/bfnrtu])/g, "$1")
    .replace(/,\s*([}\]])/g, "$1")
    .replace(/([{,]\s*)([A-Za-z_$][\w$]*)\s*:/g, '$1"$2":');
}

// 从模型回答里捡出 JSON：先认 ```json 围栏，再从第一个 { 到最后一个 }；
// 失败就修补一遍再试。整段就是数组时也接受（有的模型直接返回 variants 数组）。
export function parseJSON(text) {
  const raw = String(text ?? "").trim();
  if (!raw) throw new Error("模型返回了空内容。可能被内容审核拦下了，换个说法或换一个模型试试。");
  const fenced = [...raw.matchAll(/```(?:json)?\s*([\s\S]*?)```/gi)].map((m) => m[1]);
  const bodies = [...fenced, raw];
  for (const body of bodies) {
    const start = body.indexOf("{");
    const arrStart = body.indexOf("[");
    const from = start >= 0 && (arrStart < 0 || start < arrStart) ? start : arrStart;
    const end = Math.max(body.lastIndexOf("}"), body.lastIndexOf("]"));
    if (from < 0 || end <= from) continue;
    const slice = body.slice(from, end + 1);
    for (const candidate of [slice, repair(slice)]) {
      try {
        const value = JSON.parse(candidate);
        if (value && typeof value === "object") return Array.isArray(value) ? { variants: value } : value;
      } catch { /* 换下一种捡法 */ }
    }
  }
  throw new Error(describeJsonError(raw));
}

async function chat(settings, messages, { signal, timeout } = {}) {
  const ctrl = new AbortController();
  let timedOut = false;
  let aborted = false;
  const ms = Math.max(1000, Number(timeout || settings?.timeoutMs) || REQUEST_TIMEOUT);
  const timer = setTimeout(() => { timedOut = true; ctrl.abort(); }, ms);
  const onAbort = () => { aborted = true; ctrl.abort(); };
  if (signal) {
    if (signal.aborted) onAbort();
    else signal.addEventListener("abort", onAbort, { once: true });
  }
  const url = String(settings.baseUrl || "").replace(/\/$/, "") + "/chat/completions";
  let res;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(settings.apiKey ? { Authorization: "Bearer " + settings.apiKey } : {}),
      },
      body: JSON.stringify({ model: settings.model, messages, temperature: 0.7 }),
      signal: ctrl.signal,
    });
  } catch (err) {
    throw new Error(fetchErrorMessage(err, { timedOut, aborted, settings: { ...settings, timeoutMs: ms } }));
  } finally {
    clearTimeout(timer);
    if (signal) signal.removeEventListener("abort", onAbort);
  }
  if (!res.ok) {
    let detail = "";
    try { detail = (await res.text()).slice(0, 400); } catch { /* 读不到就不带原话 */ }
    throw new Error(httpErrorMessage(res.status, detail, settings));
  }
  let data;
  try { data = await res.json(); } catch { throw new Error(`接口返回的响应不是 JSON（HTTP ${res.status}）：可能打到了网页而不是 API。检查 Base URL 是否以 /v1 结尾。`); }
  const content = data?.choices?.[0]?.message?.content ?? data?.choices?.[0]?.text;
  if (typeof content === "string" && content.trim()) return content;
  if (Array.isArray(content)) {
    const joined = content.map((c) => (typeof c === "string" ? c : c?.text || "")).join("").trim();
    if (joined) return joined;
  }
  if (data?.error) throw new Error(`服务商返回错误：${String(data.error.message || data.error).slice(0, 200)}`);
  throw new Error("接口返回里没有内容（choices[0].message.content 为空）。换一个支持对话的模型试试。");
}

const termList = () => [...VOCAB.flatMap((c) => c.terms), ...VISUAL].map((t) => `${t.id}: ${t.zh} / ${t.en}`).join("\n");

// 1) 识别：这块区域是什么、现在长什么样、可能需要改什么
export async function recognize(settings, cropDataUrl, contextDataUrl, opts = {}) {
  const text = `你是资深 UI/UX 设计师。第一张图是用户在界面截图中圈出的区域，第二张图是整页截图（用于理解上下文）。
请识别圈出的元素，返回严格 JSON：
{
  "type_zh": "元素类型（如：底部导航栏、主按钮、商品卡片）",
  "type_en": "element type in English",
  "description": "一句话描述它当前的视觉样式（颜色、尺寸、圆角、文字、布局）",
  "issues": ["从设计角度看，它最可能的 1-3 个问题，用简短中文"],
  "suggested_terms": ["从下面词表中挑 2-4 个最合适的 id"]
}
词表：
${termList()}`;
  const content = [{ type: "text", text }, { type: "image_url", image_url: { url: cropDataUrl } }];
  if (contextDataUrl) content.push({ type: "image_url", image_url: { url: contextDataUrl } });
  const out = parseJSON(await chat(settings, [{ role: "user", content }], opts));
  if (!out.type_zh && !out.description) throw new Error("模型看懂了图，但没有按格式回答（缺 type_zh / description）。再点一次「重新识别」，或换一个模型。");
  return {
    ...out,
    type_zh: out.type_zh || "元素",
    issues: Array.isArray(out.issues) ? out.issues : [],
    suggested_terms: Array.isArray(out.suggested_terms) ? out.suggested_terms : [],
  };
}

// 2) 多版本：按用户意图生成 3 个可预览的变体（自包含 HTML 片段）
export async function variants(settings, cropDataUrl, intentText, typeHint, opts = {}) {
  const text = `你是资深 UI 设计师兼前端工程师。图中是界面上的一个元素${typeHint ? `（${typeHint}）` : ""}。
用户想这样修改：
${intentText || "（用户没写具体要求，请给出 3 个不同方向的改进）"}

请给出 3 个风格明显不同、但都满足要求的方案，返回严格 JSON：
{
  "variants": [
    {
      "title": "方案名（4-8 个字）",
      "summary": "一句话说明这个方案的思路",
      "changes": ["具体改动，写成可执行的设计/CSS 语言，如：圆角 8px→16px"],
      "html": "一段自包含 HTML，只用内联 style，尽量还原图中元素的内容和文字，并应用该方案的修改；宽度 100%，不要 <script>，不要外部资源"
    }
  ]
}`;
  const out = parseJSON(await chat(settings, [{ role: "user", content: [{ type: "text", text }, { type: "image_url", image_url: { url: cropDataUrl } }] }], opts));
  const list = Array.isArray(out) ? out : Array.isArray(out?.variants) ? out.variants : [];
  const cleaned = list
    .filter((v) => v && typeof v === "object")
    .slice(0, 3)
    .map((v, i) => ({
      title: String(v.title || `方案 ${i + 1}`).slice(0, 24),
      summary: String(v.summary || "").slice(0, 120),
      changes: Array.isArray(v.changes) ? v.changes.map((c) => String(c).slice(0, 120)).slice(0, 6) : [],
      html: typeof v.html === "string" ? v.html : "",
    }));
  if (!cleaned.length) throw new Error("模型没有给出可用方案（返回里没有 variants）。再点一次「生成 3 个方案」，或换一个模型。");
  return cleaned;
}
