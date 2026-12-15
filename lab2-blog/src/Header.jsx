export default function Header({ total }) {
  return (
    <header className="blog-header">
      <div>
        <h1>我的博客</h1>
        <p className="subtitle">
          React 实验二 · 组件拆分 / 状态提升 / 自定义 Hook / Zustand / TanStack Query
        </p>
      </div>
      <div className="header-meta">
        <span className="count">{total}</span>
        <span className="meta-label">篇文章</span>
      </div>
    </header>
  )
}
