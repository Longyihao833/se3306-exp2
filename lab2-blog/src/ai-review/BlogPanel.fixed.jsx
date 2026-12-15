import { useEffect, useState } from 'react'
import usePostStore from '../usePostStore.js'

export default function BlogPanelFixed() {
  const posts = usePostStore((state) => state.posts)
  const [keyword, setKeyword] = useState('')
  const [draft, setDraft] = useState('')
  const [preview, setPreview] = useState('')

  // 依赖写全：draft 变了才重算预览
  useEffect(() => {
    setPreview(draft.slice(0, 40))
  }, [draft])

  // 直接从 posts 推导，不再用 useEffect + setState 去“同步”派生值
  const total = posts.length
  const techTotal = posts.filter((post) => post.category === '技术').length
  const latestTitle = posts[0]?.title ?? '还没有文章'
  const filteredPosts = posts.filter((post) => post.title.includes(keyword))

  return (
    <section className="review-panel">
      <h2>AI 审查示例（修复后）</h2>

      <BlogStats total={total} techTotal={techTotal} latestTitle={latestTitle} />

      <div className="row">
        <SearchBox keyword={keyword} onKeywordChange={setKeyword} />
      </div>

      <PreviewBox draft={draft} preview={preview} onDraftChange={setDraft} />

      <BlogPreviewList posts={filteredPosts} />
    </section>
  )
}

function BlogStats({ total, techTotal, latestTitle }) {
  return (
    <div className="stat-row">
      <div className="stat-item">
        <strong>{total}</strong>
        <span>文章总数</span>
      </div>
      <div className="stat-item">
        <strong>{techTotal}</strong>
        <span>技术类</span>
      </div>
      <div className="stat-item">
        <strong style={{ fontSize: 15 }}>{latestTitle}</strong>
        <span>最新一篇</span>
      </div>
    </div>
  )
}

function SearchBox({ keyword, onKeywordChange }) {
  return (
    <input
      value={keyword}
      placeholder="按标题搜索（受控输入）"
      onChange={(event) => onKeywordChange(event.target.value)}
    />
  )
}

function PreviewBox({ draft, preview, onDraftChange }) {
  return (
    <div className="row">
      <input
        value={draft}
        placeholder="输入正文，看前 40 字预览"
        onChange={(event) => onDraftChange(event.target.value)}
      />
      <span className="hint">预览：{preview || '（空）'}</span>
    </div>
  )
}

function BlogPreviewList({ posts }) {
  if (posts.length === 0) {
    return <div className="empty-state">没有匹配的文章</div>
  }

  return (
    <div className="post-list">
      {posts.map((post) => (
        <article key={post.id} className="post-card">
          <div className="post-card-top">
            <span className="post-badge">{post.category}</span>
            <span className="post-date">{post.publishedAt}</span>
          </div>
          <h3>{post.title}</h3>
          <p className="post-summary">{post.summary || `${post.content.slice(0, 60)}…`}</p>
        </article>
      ))}
    </div>
  )
}
