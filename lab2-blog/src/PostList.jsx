import PostItem from './PostItem.jsx'

export default function PostList({ posts, onOpen, onDelete }) {
  // 第 5 步：条件渲染空态
  if (posts.length === 0) {
    return <div className="empty-state">还没有文章，写下第一篇吧</div>
  }

  return (
    <section className="post-list">
      {posts.map((post) => (
        <PostItem key={post.id} post={post} onOpen={onOpen} onDelete={onDelete} />
      ))}
    </section>
  )
}
