export default function App() {
  const name = "我的博客"
  const posts = ["第一篇", "第二篇", "第三篇"]

  return (
    <div className="card">
      <h2>训练 1：JSX 基础三件套</h2>
      <p className="note">变量、表达式写在花括号里；样式用 className；列表用 map 渲染并给 key。</p>

      <div className="sub">
        <h3>运行结果</h3>
        <div className="app">
          <h1>欢迎来到{name}</h1>
          <ul>
            {posts.map((post, index) => (
              <li key={index}>{post}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="sub">
        <h3>对应代码</h3>
        <pre className="code">{`function App() {
  const name = "我的博客";
  const posts = ["第一篇", "第二篇", "第三篇"];
  return (
    <div className="app">
      <h1>欢迎来到{name}</h1>
      <ul>
        {posts.map((post, index) => <li key={index}>{post}</li>)}
      </ul>
    </div>
  );
}`}</pre>
        <p className="note">验收：h1 显示变量值 · 列表三项且无 key 警告 · className 样式生效且控制台无报错。</p>
      </div>
    </div>
  )
}
