import { useEffect, useState } from 'react'
import usePostStore from '../usePostStore.js'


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
  const [draft, setDraft] = useState({
    title: '',
    category: '技术',
    summary: '',
    content: '',
  })

  useEffect(() => {
    setTotal(posts.length)
  }, [])

  useEffect(() => {
    setTechTotal(posts.filter((post) => post.category === '技术').length)
  }, [])

  useEffect(() => {
    setPreview(draft.content.slice(0, 40))
  })

  useEffect(() => {
    setLatestTitle(posts[0] ? posts[0].title : '还没有文章')
  }, [])

  if (keyword) {
    useEffect(() => {
      setMessage('正在按标题搜索：' + keyword)
    }, [keyword])
  }

  const filteredPosts = posts.filter((post) => post.title.indexOf(keyword) !== -1)
  const selectedPost = posts.find((post) => post.id === selectedId)

  function handleChange(event) {
    const name = event.target.name
    const value = event.target.value
    setDraft({
      title: name === 'title' ? value : draft.title,
      category: name === 'category' ? value : draft.category,
      summary: name === 'summary' ? value : draft.summary,
      content: name === 'content' ? value : draft.content,
    })
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (!draft.title) {
      setMessage('标题不能为空')
      return
    }
    publish(draft)
    setDraft({ title: '', category: '技术', summary: '', content: '' })
    setShowForm(false)
    setMessage('已发布')
  }

  function handleDelete(id) {
    remove(id)
    if (selectedId === id) {
      setSelectedId(null)
    }
    setMessage('已删除')
  }

  return (
    <div className="review-panel">
      <h2>我的博客面板（AI 生成版）</h2>

      <div className="row">
        <span className="post-badge">共 {total} 篇</span>
        <span className="post-badge">技术类 {techTotal} 篇</span>
        <span className="post-badge">最新：{latestTitle}</span>
      </div>

      <div className="row">
        <input
          value={keyword}
          placeholder="按标题搜索"
          onChange={(event) => setKeyword(event.target.value)}
        />
        <button onClick={() => setShowForm(!showForm)}>{showForm ? '收起表单' : '写文章'}</button>
      </div>

      {message && <p className="hint">{message}</p>}

      {showForm && (
        <form className="post-form" onSubmit={handleSubmit}>
          <label>
            标题
            <input name="title" value={draft.title} onChange={handleChange} />
          </label>
          <label>
            分类
            <select name="category" value={draft.category} onChange={handleChange}>
              <option value="技术">技术</option>
              <option value="随笔">随笔</option>
              <option value="生活">生活</option>
            </select>
          </label>
          <label>
            摘要
            <input name="summary" value={draft.summary} onChange={handleChange} />
          </label>
          <label>
            正文
            <textarea name="content" rows={4} value={draft.content} onChange={handleChange} />
          </label>
          <p className="hint">预览：{preview}</p>
          <div className="row">
            <button type="submit" className="btn-primary">
              发布
            </button>
          </div>
        </form>
      )}

      {selectedPost ? (
        <div className="post-detail">
          <button className="btn-ghost" onClick={() => setSelectedId(null)}>
            ← 返回列表
          </button>
          <h2>{selectedPost.title}</h2>
          <div className="post-card-top">
            <span className="post-badge">{selectedPost.category}</span>
            <span className="post-date">{selectedPost.publishedAt}</span>
          </div>
          {selectedPost.summary && <p className="detail-summary">{selectedPost.summary}</p>}
          <p className="detail-content">{selectedPost.content}</p>
          <div className="row">
            <button className="btn-danger" onClick={() => handleDelete(selectedPost.id)}>
              删除
            </button>
          </div>
        </div>
      ) : (
        <div className="post-list">
          {filteredPosts.length === 0 && <div className="empty-state">没有匹配的文章</div>}
          {filteredPosts.map((post) => (
            <article key={post.id} className="post-card" onClick={() => setSelectedId(post.id)}>
              <div className="post-card-top">
                <span className="post-badge">{post.category}</span>
                <span className="post-date">{post.publishedAt}</span>
              </div>
              <h3>{post.title}</h3>
              <p className="post-summary">{post.summary || post.content.slice(0, 60)}</p>
              <div className="post-card-actions">
                <span className="read-more">阅读全文 →</span>
                <button
                  className="btn-danger btn-small"
                  onClick={(event) => {
                    event.stopPropagation()
                    handleDelete(post.id)
                  }}
                >
                  删除
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
