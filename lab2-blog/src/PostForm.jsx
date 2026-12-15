import { useEffect, useState } from 'react'
import useLocalStorage from './useLocalStorage.js'
import { CATEGORIES } from './CategoryFilter.jsx'

const EMPTY = { title: '', category: '技术', summary: '', content: '' }

export default function PostForm({ editingPost = null, onSubmit, onCancel }) {
  // 新建时：表单草稿用 useLocalStorage 持久化，F5 不丢
  const [draft, setDraft] = useLocalStorage('post-draft', EMPTY)
  // 编辑时：用普通的 useState 装载原文
  const [editForm, setEditForm] = useState(EMPTY)
  const [error, setError] = useState('')

  // 两个 Hook 都无条件调用，只在取值时区分（不能把 Hook 写在 if 里）
  const form = editingPost ? editForm : draft
  const setForm = editingPost ? setEditForm : setDraft

  useEffect(() => {
    if (!editingPost) return
    setEditForm({
      title: editingPost.title,
      category: editingPost.category,
      summary: editingPost.summary ?? '',
      content: editingPost.content,
    })
    setError('')
  }, [editingPost])

  function handleChange(event) {
    const { name, value } = event.target
    setForm({ ...form, [name]: value })
  }

  function handleSubmit(event) {
    event.preventDefault() // 第 7 步：阻止表单默认刷新
    if (!form.title.trim()) {
      setError('标题不能为空')
      return
    }
    if (!form.content.trim()) {
      setError('正文不能为空')
      return
    }
    onSubmit({ ...form, title: form.title.trim() })
    setError('')
    if (!editingPost) setDraft(EMPTY) // 发布成功后清空草稿
  }

  return (
    <form className="post-form" onSubmit={handleSubmit}>
      <h2>{editingPost ? '编辑文章' : '写文章'}</h2>

      <div className="form-grid">
        <label>
          标题
          <input name="title" value={form.title} onChange={handleChange} placeholder="例如：我的第一篇博客" />
        </label>
        <label>
          分类
          <select name="category" value={form.category} onChange={handleChange}>
            {CATEGORIES.filter((c) => c !== '全部').map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label>
        摘要（可留空，留空时列表显示正文前 60 字）
        <input name="summary" value={form.summary} onChange={handleChange} placeholder="一句话概括" />
      </label>

      <label>
        正文
        <textarea name="content" value={form.content} onChange={handleChange} rows={4} placeholder="写点什么…" />
      </label>

      {error && <p className="form-error">{error}</p>}

      <div className="row">
        <button type="submit" className="btn-primary">
          {editingPost ? '保存修改' : '发布'}
        </button>
        {editingPost && (
          <button type="button" className="btn-ghost" onClick={onCancel}>
            取消
          </button>
        )}
        {!editingPost && (
          <span className="hint">草稿会存进 localStorage，刷新不丢</span>
        )}
      </div>
    </form>
  )
}
