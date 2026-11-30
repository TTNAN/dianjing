# 更新日志 / Changelog

## v0.7.0 (2026-11-30)

- 真截图也有「点一下就变」：点上圆角、投影、深色、大小这些一眼对比，圈出来的那块会立刻盖上一层本地 CSS 近似预览，配合同一条擦除滑块比改前改后——不填模型、不要 API Key 也能先看个大概；标题里写明「本地近似」，精确方案仍然交给 AI
- 演示改法能叠了：同一个元素可以同时选圆角、渐变、悬浮这些不同方面的改法（右边会显示「已叠 3 项」），同一方面还是只留一个，再点一次撤掉哪一条就撤哪一条，撤销照样一步步退
- 演示也能「下载标注图」和「文字 + 标注图一起复制」：把示例实时画成 780×1688 的 PNG，叠上和提示词编号一致的朱砂框；提示词开头会按实际带不带图说不同的话，不再一律写「标注图已附上」
- 画界面多一条回路：「⇢ 发到改截图」把当前这一页导出成 PNG 直接送进改截图模式，粗排在画界面、细节回改截图里圈，不用再手动截图
- 识别和生成方案都带 45 秒超时和「取消」按钮；超时、Key 无效、地址或模型名不对、模型不支持图片、被 CORS/ 网络拦住、额度用完，各给一句能照着做的中文说明
- 模型返回的 JSON 更容错：```json 围栏、前后废话、中文引号、多余逗号、整段就是数组，都能捡回来
- 选定三个方案之一后，提示词除了标题、摘要和改动清单，还带上这一版的参考 CSS 和结构节选，AI 编程工具能照着做
- 修了标注图序号：贴着画布边缘（比如 y=0 的顶栏）的框，朱砂序号不再被裁掉半个；「文字 + 标注图」退回下载时按钮和提示都会说清楚发生了什么
- index.html 里的缓存版本号统一到 0.7.0，新拆出的 live.js / snapshot.js 也进了 importmap

- Real screenshots now preview locally: toggling corner, shadow, dark, size and other visual tweaks lays a lightweight CSS approximation over the circled region, compared with the same wipe slider — no model and no API key needed; the bar says “local approximation” while precise versions still come from the AI
- Demo tweaks stack: one element can hold tweaks from different aspects at once (the panel shows “3 stacked”), only one per aspect, each can be removed on its own, and undo still steps back one by one
- The demo can now “download annotated image” and “copy text + annotated image”: the live demo is rasterized to a 780×1688 PNG with the same numbered vermilion boxes as the prompt, and the prompt’s opening line states whether an image is actually attached
- Sketch mode gains a loop back: “send to annotate” exports the current phone screen as a PNG straight into annotate mode — rough layout in sketch, fine tweaking by circling
- Recognition and variant generation now time out after 45 seconds and can be cancelled; timeouts, bad keys, wrong base URL or model, non-vision models, CORS/network blocks and quota errors each get an actionable Chinese message
- JSON parsing is more forgiving: code fences, surrounding prose, curly quotes, trailing commas and bare arrays all parse
- Choosing one of the three variants now adds that variant’s reference CSS and a trimmed HTML structure to the prompt, alongside title, summary and changes
- Fixed annotated badges: numbers on elements at the canvas edge (a navbar at y=0) are no longer clipped in half, and the text-plus-image copy button and toast explain the download fallback
- Cache-busting versions unified at 0.7.0, with the new live.js / snapshot.js wired into the import map

## v0.6.0 (2026-11-14)

- 全新视觉「宣纸 · 墨 · 朱砂」：暖白纸色、宋体标题、只留一种朱砂强调色；截图画布占满，缩放和撤销收进底部悬浮工具条，右侧检查器按「元素 → 改法 → 提示词」排好；字体随项目自带，离线和国内网络都能正常显示
- 首页改成杂志封面：一句宋体大标题配一笔朱砂手绘圈，旁边是示例 App 的真实缩略图；把截图拖进来时，整块画布出现朱砂虚线框
- 示例换成「山居 · 精品民宿」：宋体标题、暖中性色、用 SVG 画的山峦光影代替照片；选中元素时四角像相机对焦一样收拢，每个改法都配前后小图，改动平滑过渡，提示词实时写在下方，生成提示词时 logo 的眼睛会点上一滴朱砂
- 画界面新增 5 套风格包——极简、编辑杂志、东方、暗夜奢华、柔光玻璃，一键换字体、配色、圆角、阴影和动效，提示词里写出这套风格的完整规范；零件库缩略图按当前风格实时渲染，手机换成细边框真机外观；以前保存的设计照常打开

- New look, “rice paper · ink · vermilion”: warm paper tones, serif headings and a single vermilion accent; the screenshot canvas fills the screen, zoom and undo live in a floating dock at the bottom, and the inspector on the right reads Element → Tweak → Prompt; fonts now ship with the project, so it looks right offline and on networks where Google Fonts is blocked
- The start screen is now a magazine-style cover: one large serif headline with a hand-drawn vermilion circle, next to a real miniature of the demo app; dragging a screenshot in outlines the whole canvas in a vermilion dashed frame
- The demo is now “Shanju”, a boutique guesthouse app with serif headings, warm neutrals and SVG-drawn mountain scenery instead of photos; selecting an element snaps four corners in like a camera focusing, every tweak shows a before/after thumbnail, changes cross-fade smoothly, the prompt is written live underneath, and the logo’s eye gets a drop of vermilion when a prompt is generated
- Sketch mode gains 5 style packs — Minimal, Editorial, Oriental, Noir and Soft glass — that switch fonts, colors, corner radius, shadows and motion in one click, and the prompt spells out each pack’s full spec; the parts library previews render live in the current style, the phone frame is now a slim, realistic device, and previously saved designs open as before

## v0.5.9 (2026-11-13)

- 画界面：零件能拖动换顺序了，在手机框里直接拖零件，松手就换位，拖的时候一条蓝线标出落点；触屏拖左边的把手，鼠标直接拖零件就行
- 检查器里选中的零件多了 ↑ 上移、↓ 下移和撤销排序：手机上拖不方便时点按钮也能换顺序，换错了能撤销
- 底栏固定在最后一位，不会被拖到中间去；换完顺序提示词和保存都跟着变，刷新还在

- Sketch mode: parts can now be dragged to reorder — drag a part inside the phone frame and drop it, with a blue line showing where it will land; on touch, drag by the grip on the left, with the mouse just drag the part
- The inspector for a selected part now has move up, move down and undo reorder: buttons work when dragging is awkward, and a mistaken reorder can be undone
- The bottom tab bar stays pinned last and cannot be dragged into the middle; prompt and saved design follow the new order, and survive a refresh

## v0.5.8 (2026-11-13)

- 演示改玩法：点图上的元素先选中（描边高亮 + 显示元素名），右边只列这个元素能用的几个改法，点一个才变；再点一次已选中的改法，恢复原样；点空白处取消选中
- 改法按元素过滤：文字类不给圆角变直角，底栏不给尺寸词条，每个元素只看到它自己的 2–4 个改法
- 点改法后会标出来（比如「搜索栏：圆角 → 直角」），提示词跟着变；撤销、重置、复制提示词都在
- 自己传的截图不受影响，圈选 + AI 识别 + 格子那套原样保留

- Demo now selects first, then changes: click an element to select it (outline + name), and only its own 2–4 applicable tweaks appear on the right — click one to apply it; click the active one again to revert, click empty space to deselect
- Tweaks are filtered per element: text never gets corner changes, the tab bar never gets size tweaks
- The applied change is labelled (e.g. “Search bar: Rounded → Sharp”) and the prompt follows; undo, reset and copy prompt stay
- Uploaded screenshots are untouched and keep the circle + AI + grid flow

## v0.5.7 (2026-11-13)

- 演示改玩法：图本身就能点改，点一下元素直接换下一个样子，不用再圈选、不用再翻 18 格小图；搜索栏、胶囊、主卡、订单卡、底栏、头像、文字，每个都能改
- 演示只留一条操作条：点图提示、已改几处、撤销、重置、复制提示词；一眼对比、设计词典和提示词框在演示里收起来了，自己传的截图不受影响
- 复制提示词一次拿中英两份；点错了可以撤销，改乱了可以一键重置
- 一眼对比的两张小图修好了：纯色 → 渐变的后一张真能看出渐变，通栏 → 内缩悬浮的前一张不再画残

- Demo is now directly editable: click any element on the image to switch it to its next look — no more circling, no more 18-tile grid; search bar, chips, hero card, order cards, tab bar, avatar and text can all be changed
- The demo view now has a single action bar: hint, change count, undo, reset and copy prompt; visual tweaks, vocab and the prompt box are hidden for the demo, while uploaded screenshots keep the full flow
- Copy prompt now gives both Chinese and English in one go; undo a misclick, reset everything with one tap
- Fixed two visual-tweak thumbnails: solid → gradient now clearly shows a gradient, and full-width → inset no longer renders a broken bar

## v0.5.6 (2026-11-12)

- 顶栏与空状态：模式切换器在两个模式下都居中，不再跳动；空状态下顶栏不再重复出现上传截图 / 载入示例按钮
- 一眼对比的小图和画界面的卡片图都换成品牌蓝色
- 画界面：内容太多时底栏固定在手机框底部，超出的部分会提示「还有更多内容」；新加的零件自动滚到眼前；跳转徽章只在悬停或选中时出现
- 画界面：目标平台与组件库可选，提示词按所选体系写组件名——微信小程序、uni-app、Taro 配 Vant、TDesign、Ant Design Mobile、NutUI，鸿蒙用 ArkUI 原生组件，Flutter 用 Flutter Widgets；默认仍是 Web + Material 3，老设计不受影响
- 画界面：画布上方能换设备框、缩放和背景；检查器新增「调节」（密度、字号、圆角滑条 0–32 px、阴影），实时作用到画布并写进提示词；零件能调对齐和透明度；预览里能调过渡时长和自动播放
- 手机外框改成居中打孔摄像头，和提示词里的 Material 3 方向一致
- 缓存修复：升级后浏览器一定拉新的 JS，不会再显示旧界面；画界面模式的改编来源是 m3e-canvas，见 NOTICE 文件

- Top bar and empty state: the mode switch is centered in both modes and no longer jumps; the header no longer repeats the upload / demo buttons in the empty state
- Visual tweaks and the sketch card artwork are now brand blue
- Sketch mode: with many parts the bottom bar stays pinned to the phone frame, an overflow hint appears, newly added parts scroll into view, and navigation badges only show on hover or selection
- The phone frame now has a centered punch-hole camera, matching the Material 3 direction in the prompt
- Cache fix: after an update the browser always fetches fresh JS; Sketch mode credits m3e-canvas as its adaptation source (see NOTICE)

## v0.5.5 (2026-11-12)

- 画界面示例换成旅行记录；之前打开过画界面的人再打开，会自动看到新示例，自己改过的设计不受影响
- README 里的演示视频可以直接播放了

- The sketch example is now a travel journal; if you opened sketch mode before, it switches over automatically — your own edits are untouched
- The demo video in the README now plays inline

## v0.5.4 (2026-11-12)

- 手机上模式切换的选中底色不再错位
- 画界面示例换成旅行记录（首页大理三日 + 三个行程；详情页行程、花费、写游记）
- 演示视频压到 1MB 以内，打开更快

- The mode-switch pill no longer misaligns on phones
- The sketch example is a travel journal (home: 大理三日 card + three trips; detail: itinerary, costs, write a journal)
- The demo video is now under 1MB and opens faster

## v0.5.3 (2026-11-12)

- 手机上模式切换永远独占一行、拉满整宽，两个按钮各占一半

- On phones the mode switch always takes its own full-width row, split 50/50

## v0.5.2 (2026-11-12)

- 升级后浏览器一定拉新的样式和脚本，不会再显示旧界面

- After an update the browser always fetches fresh styles and scripts

## v0.5.1 (2026-11-12)

- 手机端顶栏修好：品牌、切换、按钮不再叠在一起；画界面在手机上改为零件库、画布、检查器上下堆叠

- Mobile header fixed: brand, switch and buttons no longer pile up; sketch mode stacks parts, canvas and inspector vertically on phones

## v0.5 (2026-11-12)

- 新模式「画界面」：16 种中文零件点一下加进屏幕，卡片、按钮可以连跳转（7 种过渡动画），点「预览切页」进播放器，点一下滑到下一页、返回退栈
- 整套设计实时生成十段结构中文提示词，一键复制给 Claude Code / Codex / Cursor
- 主题可选蓝/紫/绿三套配色与方/圆/全圆三档圆角；设计自动保存在浏览器里
- 内置一套中文菜谱示例（首页 → 详情页）；改截图模式原样不动

- New mode "画界面" (Sketch screens): 16 Chinese parts, click to add to the current screen; cards and buttons link to other screens (7 transitions); the preview player plays the tap-through flow with a history stack
- The whole design generates a live 10-section Chinese prompt — one click to copy into Claude Code / Codex / Cursor
- 3 palettes (blue/purple/green) × 3 corner styles; autosaved to the browser
- Ships with a Chinese recipe example app (Home → Detail); the annotate mode is untouched

## v0.4 (2026-11-12)

- 点一下就变：内置示例上点「一眼对比」里的建议，改动直接画进图里，再点一下取消；左下角可以对比原图和改后
- 横排变竖排、列表变网格这两类改布局的，点一下在原位置弹出本地重排预览，滑块擦除对比

- Click to change: on the built-in demo, tap a suggestion in "一眼对比" and the change is drawn right into the picture; tap again to undo; compare original vs changed at the bottom left
- Layout changes (row → column, list → grid) pop a local re-layout preview in place, with the wipe slider

## v0.3 (2026-11-12)

- 工具页改成浅色：白底、浅灰卡、鲜蓝 #246FFF；舞台与面板改成浅暖灰，模型设置改成右侧抽屉
- Logo 换成取景眼；标注框、按钮、标注图导出颜色全部换成蓝色

- Light theme for the tool page: white + light-gray cards + vivid blue #246FFF; warm-gray canvas; model settings moved to a right-side drawer
- New viewfinder-eye logo; selection boxes, buttons and annotated-image export are all blue now

## v0.2 (2026-11-12)

- 选中的方案直接贴回原图上，滑块擦除对比改前改后
- 框可以拖动、缩放、方向键微调，也可以输数字坐标；Ctrl/⌘ + 滚轮缩放看细节
- 词典默认收起、可搜索；快捷方向可开关；框里能填文字，提示词里带上它
- 自动保存：圈选结果存浏览器，刷新还在；文字 + 标注图可以一次复制

- The chosen variation now previews in place on the original screenshot, with a wipe slider to compare before/after
- Boxes can be moved, corner-resized, arrow-key nudged and numerically edited; Ctrl/⌘+wheel zooms
- Vocabulary is collapsible and searchable; quick directions are toggleable; region text goes into the prompt
- Autosave to the browser; one-click copy of prompt text plus annotated image

## v0.1 (2026-11-12)

- 首个公开版本：截图圈选、一句话方向、一眼对比（18 张）、设计词典（7 类 27 词条）、AI 识别、三方案预览、中英提示词、标注图导出

- First public release: screenshot circling, one-tap directions, 18 visual before→after tweaks, 27-term design vocabulary, AI recognition, three live variations, bilingual prompt output and annotated image export
