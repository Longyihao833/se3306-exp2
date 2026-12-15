export const CATEGORIES = ['全部', '技术', '随笔', '生活']

export default function CategoryFilter({ posts, value, onChange }) {
  // 第 10 步：各分类数量从 posts 算出来，不单独设 state
  const counts = posts.reduce((acc, post) => {
    acc[post.category] = (acc[post.category] ?? 0) + 1
    return acc
  }, {})

  return (
    <div className="filter-bar">
      {CATEGORIES.map((category) => {
        const count = category === '全部' ? posts.length : counts[category] ?? 0
        return (
          <button
            key={category}
            className={category === value ? 'filter-chip active' : 'filter-chip'}
            onClick={() => onChange(category)}
          >
            {category}
            <span className="chip-count">{count}</span>
          </button>
        )
      })}
    </div>
  )
}
