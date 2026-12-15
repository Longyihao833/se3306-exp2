import { useEffect, useState } from 'react'
import Header from './Header.jsx'
import PostForm from './PostForm.jsx'
import CategoryFilter from './CategoryFilter.jsx'
import PostList from './PostList.jsx'
import PostDetail from './PostDetail.jsx'
import RemotePosts from './RemotePosts.jsx'
import CloudRunPanel from './CloudRunPanel.jsx'
import BlogPanelFixed from './ai-review/BlogPanel.fixed.jsx'
import usePostStore from './usePostStore.js'
import { listPosts } from './api/posts.js'

const TABS = [
  { id: 'local', label: '我的博客（Zustand）' },
  { id: 'remote', label: '远程文章（Query）' },
  { id: 'cloudrun', label: '云托管 exp2' },
  { id: 'review', label: 'AI 审查示例' },
]

export default function App() {
  const [tab, setTab] = useState('local')
  const [category, setCategory] = useState('全部')
  const [activeId, setActiveId] = useState(null)
  const [editing, setEditing] = useState(false)

  // 精确订阅：每个 selector 只取一个字段，字段不变就不重渲染
  const posts = usePostStore((state) => state.posts)
  const seeded = usePostStore((state) => state.seeded)
  const setPosts = usePostStore((state) => state.setPosts)
  const publish = usePostStore((state) => state.publish)
  const update = usePostStore((state) => state.update)
  const remove = usePostStore((state) => state.remove)

  // 首次进入用 mock 接口播种；之后靠 persist 恢复，不再请求
  useEffect(() => {
    if (seeded) return
    let alive = true
    listPosts()
      .then((data) => {
        if (alive) setPosts(data)
      })
      .catch(() => {
        if (alive) setPosts([])
      })
    return () => {
      alive = false
    }
  }, [seeded, setPosts])

  const activePost = posts.find((post) => post.id === activeId) ?? null
  const visiblePosts = category === '全部' ? posts : posts.filter((post) => post.category === category)

  function openPost(id) {
    setActiveId(id)
    setEditing(false)
  }

  function closePost() {
    setActiveId(null)
    setEditing(false)
  }

  function handleDelete(id) {
    remove(id)
    closePost()
  }

  return (
    <div className="app">
      <Header total={posts.length} />

      <nav className="tabs">
        {TABS.map((item) => (
          <button
            key={item.id}
            className={item.id === tab ? 'tab active' : 'tab'}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {tab === 'local' && (
        <main>
          {activePost ? (
            editing ? (
              <PostForm
                editingPost={activePost}
                onSubmit={(patch) => {
                  update(activePost.id, patch)
                  setEditing(false)
                }}
                onCancel={() => setEditing(false)}
              />
            ) : (
              <PostDetail
                post={activePost}
                onBack={closePost}
                onEdit={() => setEditing(true)}
                onDelete={() => handleDelete(activePost.id)}
              />
            )
          ) : (
            <>
              <PostForm onSubmit={publish} />
              <CategoryFilter posts={posts} value={category} onChange={setCategory} />
              <PostList posts={visiblePosts} onOpen={openPost} onDelete={handleDelete} />
            </>
          )}
        </main>
      )}

      {tab === 'remote' && <RemotePosts />}

      {tab === 'cloudrun' && <CloudRunPanel />}

      {tab === 'review' && <BlogPanelFixed />}
    </div>
  )
}
