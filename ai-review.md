# AI 代码审查报告（任务 6）

> 审查对象：`lab2-blog/src/ai-review/BlogPanel.ai.jsx`
> 修复产物：`lab2-blog/src/ai-review/BlogPanel.fixed.jsx`
> 审查方法：五个检查点逐条过，每条给出 **① AI 原文 → ② 违反了什么 → ③ 修改 diff → ④ 修改前后行为变化**。

| # | 检查点                  | 结论         | 问题数                   |
| - | -------------------- | ---------- | --------------------- |
| 1 | 组件职责是否单一、行数是否失控      | ❌ 不通过 → 已拆 | 1 个组件包办 6 件事          |
| 2 | Hook 调用顺序是否合法        | ❌ 不通过 → 已修 | `useEffect` 写在 `if` 里 |
| 3 | `useEffect` 依赖数组是否写全 | ❌ 不通过 → 已修 | 3 处（空数组 2 处、不写数组 1 处） |
| 4 | 状态是否最小化              | ❌ 不通过 → 已修 | 3 个可推导的冗余 state       |
| 5 | 是否做了 AI 使用声明         | ❌ 不通过 → 已修       | 声明并入本文件末尾             |

***

## 检查点 1：组件职责是否单一 / 是否超 200 行

### ①原文（节选，`BlogPanel.ai.jsx`）

```jsx
export default function BlogPanelAI() {
  const posts = usePostStore((state) => state.posts)
  const publish = usePostStore((state) => state.publish)
  const remove = usePostStore((state) => state.remove)

  const [keyword, setKeyword] = useState('')
  const [selectedId, setSelectedId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [message, setMessage] = useState('')
  const [total, setTotal] = useState(0)
  const [techTotal, setTechTotal] = useState(0)
  const [latestTitle, setLatestTitle] = useState('')
  const [preview, setPreview] = useState('')
  const [draft, setDraft] = useState({ title: '', category: '技术', summary: '', content: '' })
  // ……后面还有 8 个 useEffect / 事件处理函数 + 100 多行 JSX
}
```

### ② 违反了哪条

单文件 185 行、9 个 state、一个组件同时承担 **统计条 + 搜索 + 发布表单 + 列表 + 详情 + 删除 + 提示消息** 六件事。
行数虽未破 200，但职责边界已完全崩塌：改搜索要读整个文件，发布逻辑和列表渲染互相干扰，任何一块都无法单独复用或单独测试。

### ③ 修改

```diff
- export default function BlogPanelAI() {
-   // 9 个 state + 8 个 effect + 事件处理 + 全部 JSX，全在一个组件里
- }
+ export default function BlogPanelFixed() {
+   const posts = usePostStore((state) => state.posts)
+   const [keyword, setKeyword] = useState('')
+   const [draft, setDraft] = useState('')
+   const [preview, setPreview] = useState('')
+   // 只保留“容器职责”：取数据 + 组合子组件
+   return (
+     <section className="review-panel">
+       <BlogStats total={total} techTotal={techTotal} latestTitle={latestTitle} />
+       <SearchBox keyword={keyword} onKeywordChange={setKeyword} />
+       <PreviewBox draft={draft} preview={preview} onDraftChange={setDraft} />
+       <BlogPreviewList posts={filteredPosts} />
+     </section>
+   )
+ }
+
+ function BlogStats({ total, techTotal, latestTitle }) { /* 21 行 */ }
+ function SearchBox({ keyword, onKeywordChange }) { /* 9 行 */ }
+ function PreviewBox({ draft, preview, onDraftChange }) { /* 14 行 */ }
+ function BlogPreviewList({ posts }) { /* 20 行 */ }
```

### ④ 修改前后行为变化

|          | 修改前             | 修改后                             |
| -------- | --------------- | ------------------------------- |
| 结构       | 1 个 185 行组件     | 1 个容器 + 4 个子组件，最大子组件 21 行       |
| 复用       | 统计/搜索/预览都无法单独复用 | `BlogPreviewList` 可在文章页、搜索页直接复用 |
| 排错       | 搜索白屏时要通读整个文件    | 哪个子组件出问题一眼定位                    |
| state 数量 | 9 个             | 3 个（其余改为派生值）                    |

***

## 检查点 2：Hook 调用顺序是否合法

### ① AI 原文

```jsx
  if (keyword) {
    useEffect(() => {
      setMessage('正在按标题搜索：' + keyword)
    }, [keyword])
  }
```

### ② 违反了哪条

Hook 必须**无条件、按固定顺序**在组件顶层调用。这里把 `useEffect` 放进了 `if` 分支：
第一次渲染 `keyword` 为空 → 少调用一个 Hook；用户输入第一个字符后 → 多调用一个 Hook。
React 按调用顺序匹配 Hook 链表，数量不一致会直接抛错：

```
Uncaught Error: Rendered more hooks than during the previous render.
```

运行原始版本后，在搜索框输入第一个字符页面就整体崩溃（白屏），必须刷新才能恢复。

### ③ 修改

```diff
- if (keyword) {
-   useEffect(() => {
-     setMessage('正在按标题搜索：' + keyword)
-   }, [keyword])
- }
+ // Hook 无条件执行，条件只写在 Hook 内部
+ useEffect(() => {
+   if (!keyword) return
+   // 这里只做副作用（例如上报搜索日志）
+ }, [keyword])
```

（修复版进一步判断：这条“搜索提示”其实只是把 keyword 再显示一遍，属于**可推导的 UI**，于是直接删掉这个 Hook，改成 JSX 里渲染 `keyword`，连副作用都不需要。）

### ④ 修改前后行为变化

|           | 修改前                                                          | 修改后      |
| --------- | ------------------------------------------------------------ | -------- |
| 输入第 1 个字符 | 抛 `Rendered more hooks than during the previous render`，页面崩溃 | 正常过滤，无报错 |
| 清空搜索框     | 再次崩溃                                                         | 正常       |
| Hook 数量   | 随渲染在 5\~6 之间跳动                                               | 恒定       |

***

## 检查点 3：`useEffect` 依赖数组是否写全

### ①  原文（三处）

```jsx
  useEffect(() => {
    setTotal(posts.length)
  }, [])                                    // ① 空数组：只在挂载时跑

  useEffect(() => {
    setTechTotal(posts.filter((post) => post.category === '技术').length)
  }, [])                                    // ② 空数组：同上

  useEffect(() => {
    setPreview(draft.content.slice(0, 40))
  })                                        // ③ 完全不写：每次渲染后都跑
```

### ② 违反了哪条

- ① ②：effect 里读了 `posts`，依赖数组却是 `[]` → **漏依赖**。posts 后来变了（发布/删除），effect 不会重跑，统计数字永远停在首次挂载时的值。
- ③：不写依赖数组 = 每次渲染后都执行；执行里又 `setPreview` 触发新渲染，纯属浪费，且一旦 `setPreview` 的值每次都不同就会死循环。

正确写法：effect 内用到的**所有**响应式值都要进依赖数组；更彻底的修法是**根本不用 effect 同步派生值**。

### ③ 修改

```diff
- useEffect(() => { setTotal(posts.length) }, [])
- useEffect(() => { setTechTotal(posts.filter((p) => p.category === '技术').length) }, [])
- useEffect(() => { setPreview(draft.content.slice(0, 40)) })
+ // 1) 统计值改为渲染期直接计算（不需要 effect，也不需要 state）
+ const total = posts.length
+ const techTotal = posts.filter((post) => post.category === '技术').length
+ const latestTitle = posts[0]?.title ?? '还没有文章'
+
+ // 2) 真正需要“同步一次”的预览，依赖写全
+ useEffect(() => {
+   setPreview(draft.slice(0, 40))
+ }, [draft])
```

### ④ 修改前后行为变化

| 场景        | 修改前                           | 修改后                |
| --------- | ----------------------------- | ------------------ |
| 发布第 5 篇文章 | 顶部仍显示「共 4 篇」（effect 没重跑）      | 立刻显示「共 5 篇」        |
| 删除一篇文章    | 「技术类」数量不变                     | 数量同步减少             |
| 在正文输入框打字  | 每次按键触发 1 次多余 effect + 1 次额外渲染 | 只有 `draft` 变化才重算预览 |

***

## 检查点 4：状态是否最小化

### ①原文

```jsx
  const [total, setTotal] = useState(0)
  const [techTotal, setTechTotal] = useState(0)
  const [latestTitle, setLatestTitle] = useState('')

  useEffect(() => { setTotal(posts.length) }, [])
  useEffect(() => { setTechTotal(posts.filter((post) => post.category === '技术').length) }, [])
  useEffect(() => { setLatestTitle(posts[0] ? posts[0].title : '还没有文章') }, [])
```

### ② 违反了哪条

`total`、`techTotal`、`latestTitle` 都能从 `posts` **当场算出来**。
把可推导的值存进 state，等于人为制造“两份数据源”，必须靠 effect 去同步，一漏依赖就出现前后不一致——这是典型的状态冗余。

### ③ 修改

```diff
- const [total, setTotal] = useState(0)
- const [techTotal, setTechTotal] = useState(0)
- const [latestTitle, setLatestTitle] = useState('')
- useEffect(() => { setTotal(posts.length) }, [])
- useEffect(() => { setTechTotal(posts.filter((p) => p.category === '技术').length) }, [])
- useEffect(() => { setLatestTitle(posts[0] ? posts[0].title : '还没有文章') }, [])
-
- // 渲染时读 state
- <span>共 {total} 篇</span>
+ // 渲染时直接算
+ const total = posts.length
+ const techTotal = posts.filter((post) => post.category === '技术').length
+ const latestTitle = posts[0]?.title ?? '还没有文章'
+
+ <BlogStats total={total} techTotal={techTotal} latestTitle={latestTitle} />
```

### ④ 修改前后行为变化

|          | 修改前                           | 修改后                            |
| -------- | ----------------------------- | ------------------------------ |
| state 数量 | 9 个                           | 3 个（keyword / draft / preview） |
| 新增文章后    | 统计滞后一拍，甚至完全不更新                | 永远和列表一致                        |
| F5 刷新后   | 统计先 0，再闪成正确值                  | 首帧即正确                          |
| 代码量      | 3 个 state + 3 个 effect ≈ 12 行 | 3 行派生表达式                       |

***

## 检查点 5：是否做了 AI 使用声明

### ① 原文

审查时的仓库根目录里**没有任何声明文件或声明段落**：`BlogPanel.ai.jsx` 无来源注释，`ai-review.md` 初稿只有前四个检查点，文末直接结束。

```text
lab2-blog/src/ai-review/BlogPanel.ai.jsx   ← 无注释、无来源说明
ai-review.md（初稿）                        ← 只有检查点 1–4，末尾无附录
```

### ② 违反了哪条

实验指导书的最终产出明确要求「一个可部署的标准 React 小项目 + 公开仓库 + 部署链接 + MD 报告 + **AI 使用声明**」，任务 6 检查点 5 也要求「ai 代码是否附 AI 使用声明、审查留痕」。

缺声明的后果不是形式问题：读代码的人无法判断哪些是 AI 生成的、哪些是本人改过的，五个检查点的审查也就失去了留痕与追溯的依据。

### ③ 修改

在本文件末尾补「附录：AI 使用声明」，逐项写清工具、范围、AI 产出清单、人工修改清单、验证方式与责任声明：

```diff
+ ## 附录：AI 使用声明
+
+ | 项           | 内容                                                        |
+ | 使用工具      | TraeCode（AI 编程助手，对话式 Agent）                            |
+ | 使用范围      | 概念解释、报错解读、代码骨架生成；任务 1 井字棋为官网教程原版，未用 AI 生成        |
+ | AI 产出清单    | BlogPanel.ai.jsx（审查对象）；lab2-blog/src/**、lab2-training/src/** 的骨架初版 |
+ | 人工修改清单   | 五个检查点的改动（拆组件 / Hook 提到顶层 / 补依赖 / 删冗余 state / 本声明）      |
+ | 验证方式      | 三个项目 pnpm build 通过；浏览器实测主流程；Query 三态与乐观更新；控制台无报错     |
+ | 责任声明      | 代码已逐文件阅读与运行，正确性与可运行性由本人负责                          |
```

### ④ 修改前后行为变化

|            | 修改前            | 修改后                   |
| ---------- | -------------- | --------------------- |
| 声明位置       | 不存在            | 本文件末尾「附录：AI 使用声明」     |
| 可追溯性       | 分不清 AI 生成与人工修改 | 每个检查点对应具体文件，附人工改动清单   |
| 提交合规       | 检查点 5 不通过      | 五个检查点全部通过             |
| 读代码的人能看到什么 | 只有结论，不知道责任边界   | 工具、范围、产出、改动、验证、责任一目了然 |

***

## 总结

一个组件塞了六件事、Hook 写进条件分支会白屏、依赖数组漏写导致统计永远不同步、三个可推导的值硬塞进 state。
修复方向归纳成四句话：

1. **先拆职责**，再谈优化——容器只取数据、组合子组件。
2. **Hook 永远在顶层无条件调用**，条件写进 Hook 内部或改成条件渲染。
3. **effect 要么依赖写全，要么干脆别用**；能用派生值就别用 state + effect 同步。
4. **状态最小化**：能算出来的绝不存。

审查不是“看 AI 写得对不对”，而是**逐条对照规则 + 用运行结果验证**——本报告每一条都有原文、diff、行为变化三件套，都可在 `lab2-blog` 里复现。

***

## 附录：AI 使用声明

| 项       | 内容                                                                                                  |
| ------- | --------------------------------------------------------------------------------------------------- |
| 使用工具    | TraeCode（AI 编程助手，对话式 Agent）                                                                         |
| 使用范围    | 概念解释、报错解读、代码骨架生成；任务 1 井字棋为官网教程原版，未用 AI 生成                                                           |
| AI 产出清单 | `lab2-blog/src/ai-review/BlogPanel.ai.jsx`（本报告审查对象）；`lab2-blog/src/**`、`lab2-training/src/**` 的骨架初版 |
| 人工修改清单  | 五个检查点的改动（拆组件 / Hook 提到顶层 / 补依赖 / 删除冗余 state / 本声明），逐文件人工阅读并运行验证                                     |
| 验证方式    | 三个项目 `pnpm build` 通过；博客主流程浏览器实测（发布→F5→筛选→详情→编辑→删除）；Query 三态与乐观更新实测；控制台无报错                           |
| 责任声明    | 仓库内代码均已逐文件阅读与运行，正确性与可运行性由本人负责                                                                       |
