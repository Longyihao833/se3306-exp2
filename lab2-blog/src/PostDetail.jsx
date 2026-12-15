export default function PostDetail({ post, onBack, onEdit, onDelete }) {
  return (
    <article className="post-detail">
      <button className="btn-ghost" onClick={onBack}>
        ← 返回列表
      </button>

      <h2>{post.title}</h2>
      <div className="post-card-top">
        <span className="post-badge">{post.category}</span>
        <span className="post-date">{post.publishedAt}</span>
      </div>

      {post.summary && <p className="detail-summary">{post.summary}</p>}
      <p className="detail-content">{post.content}</p>

      <div className="row">
        <button className="btn-primary" onClick={onEdit}>
          编辑
        </button>
        <button className="btn-danger" onClick={onDelete}>
          删除
        </button>
      </div>
    </article>
  )
}
