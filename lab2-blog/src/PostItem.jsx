export default function PostItem({ post, onOpen, onDelete }) {
  // 第 5 步：无摘要时兜底显示正文前 60 字
  const summary = post.summary?.trim() ? post.summary : `${post.content.slice(0, 60)}${post.content.length > 60 ? '…' : ''}`

  return (
    <article className="post-card" onClick={() => onOpen(post.id)}>
      <div className="post-card-top">
        <span className="post-badge">{post.category}</span>
        <span className="post-date">{post.publishedAt}</span>
      </div>
      <h3>{post.title}</h3>
      <p className="post-summary">{summary}</p>
      <div className="post-card-actions">
        <span className="read-more">阅读全文 →</span>
        <button
          className="btn-danger btn-small"
          onClick={(event) => {
            event.stopPropagation() // 不让点击冒泡到卡片的打开详情
            onDelete(post.id)
          }}
        >
          删除
        </button>
      </div>
    </article>
  )
}
