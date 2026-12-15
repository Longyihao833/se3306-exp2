import { useState } from 'react'

const INITIAL = [
  { id: 'a', text: '第一项' },
  { id: 'b', text: '第二项' },
  { id: 'c', text: '第三项' },
]

export default function Train4Keys() {
  return (
    <div className="card">
      <h2>训练 4：列表 + key</h2>
      <p className="note">
        操作步骤：在左边（index 版）第二个输入框里改写文字 → 点“删除第一项” → 观察输入框内容串位；
        右边（id 版）重复同样步骤 → 现象消失。
      </p>
      <div className="two-col">
        <KeyList title="key={index}（错误示范）" useIndex />
        <KeyList title="key={item.id}（正确）" />
      </div>
      <p className="note">
        原因：key 是 React 认节点的身份证。用 index 时，删除第一项后剩余项的下标整体前移，React 以为“节点没变、只是内容变了”，
        于是复用了原来的 DOM 输入框，DOM 里的文字和 state 就对不上了；用 id 时 React 知道是哪个节点被删，重新挂载/卸载正确的节点。
      </p>
    </div>
  )
}

function KeyList({ title, useIndex = false }) {
  const [items, setItems] = useState(INITIAL)

  return (
    <section className="sub">
      <h3>{title}</h3>
      <ul className="plain">
        {items.map((item, index) => (
          <li key={useIndex ? index : item.id}>
            <input defaultValue={item.text} />
            <button className="ghost" onClick={() => setItems(items.filter((i) => i.id !== item.id))}>
              删这项
            </button>
          </li>
        ))}
      </ul>
      <div className="row">
        <button onClick={() => setItems(items.slice(1))}>删除第一项</button>
        <button className="ghost" onClick={() => setItems(INITIAL)}>
          重置
        </button>
      </div>
    </section>
  )
}
