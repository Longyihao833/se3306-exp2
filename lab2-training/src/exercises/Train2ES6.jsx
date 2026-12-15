// 训练 2：把博客要用的 7 个 ES6 语法各手写一遍，并直接展示运行结果
function add(a, b) {
  return a + b
}

const addArrow = (a, b) => a + b

const post = { id: 1, title: '第一篇', category: '技术' }
const { title, category } = post

const posts = [
  { id: 1, title: '第一篇', category: '技术' },
  { id: 2, title: '第二篇', category: '随笔' },
]
const newPost = { id: 3, title: '第三篇', category: '技术' }
const postsWithNew = [newPost, ...posts]

const titles = posts.map((p) => p.title)
const techPosts = posts.filter((p) => p.category === '技术')
const foundPost = posts.find((p) => p.id === 2)
const sentence = `文章：${title}，分类：${category}`

const ROWS = [
  { name: '1 箭头函数', code: 'const add = (a, b) => a + b', result: `${addArrow(1, 2)}（原函数结果 ${add(1, 2)}）`, usage: '事件回调、数组方法里少写 function' },
  { name: '2 解构', code: 'const { title, category } = post', result: `title=${title}，category=${category}`, usage: '组件解构 props、解构文章对象' },
  { name: '3 展开', code: 'const next = [newPost, ...posts]', result: `新数组首项 id=${postsWithNew[0].id}，原数组长度仍为 ${posts.length}`, usage: '状态插入/更新：不改原数组' },
  { name: '4 map', code: 'posts.map((p) => p.title)', result: titles.join(' / '), usage: '把 posts 渲染成列表' },
  { name: '5 filter', code: 'posts.filter((p) => p.category === "技术")', result: techPosts.map((p) => p.title).join(' / '), usage: '分类过滤、删除文章' },
  { name: '6 find', code: 'posts.find((p) => p.id === 2)', result: `id=${foundPost.id}，title=${foundPost.title}`, usage: '按 id 取文章详情' },
  { name: '7 模板字符串', code: '`文章：${title}，分类：${category}`', result: sentence, usage: '拼接提示文案、URL 参数' },
]

export default function Train2ES6() {
  return (
    <div className="card">
      <h2>训练 2：ES6 语法微练习</h2>
      <p className="note">七个语法各写一个可运行例子，并说明博客里用在哪；右侧结果就是浏览器里真实跑出来的值。</p>

      <table className="es6-table">
        <thead>
          <tr>
            <th style={{ width: '20%' }}>语法</th>
            <th style={{ width: '30%' }}>代码</th>
            <th style={{ width: '26%' }}>运行结果</th>
            <th style={{ width: '24%' }}>博客里用在哪</th>
          </tr>
        </thead>
        <tbody>
          {ROWS.map((row) => (
            <tr key={row.name}>
              <td>{row.name}</td>
              <td>
                <code>{row.code}</code>
              </td>
              <td>{row.result}</td>
              <td>{row.usage}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className="note">验收：7 个语法都有可运行结果 · 每个都能说出博客里的用途 · 控制台无报错。</p>
    </div>
  )
}
