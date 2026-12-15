import { useState } from 'react'

export default function Train3UseState() {
  return (
    <div className="card">
      <h2>训练 3：useState 渐进练习</h2>
      <p className="note">计数器、受控输入、开关、数组增删改四连；数组操作全部用新数组，不碰 push。</p>
      <Counter />
      <ControlledInput />
      <Toggle />
      <ArrayCrud />
    </div>
  )
}

function Counter() {
  const [count, setCount] = useState(0)
  return (
    <section className="sub">
      <h3>1. 计数器</h3>
      <div className="row">
        <button onClick={() => setCount(count + 1)}>点一次 +1</button>
        <button className="ghost" onClick={() => setCount(0)}>
          归零
        </button>
        <span className="value">{count}</span>
      </div>
    </section>
  )
}

function ControlledInput() {
  const [text, setText] = useState('')
  return (
    <section className="sub">
      <h3>2. 受控输入</h3>
      <div className="row">
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="输入什么，下面显示什么" />
      </div>
      <p className="value" style={{ marginLeft: 0 }}>{text || '（还没有输入）'}</p>
    </section>
  )
}

function Toggle() {
  const [on, setOn] = useState(true)
  return (
    <section className="sub">
      <h3>3. 开关</h3>
      <div className="row">
        <button onClick={() => setOn(!on)}>切换到 {on ? '关' : '开'}</button>
        <span className={on ? 'lamp on' : 'lamp'} />
        <span className="value">{on ? '开' : '关'}</span>
      </div>
    </section>
  )
}

function ArrayCrud() {
  const [items, setItems] = useState(['React', 'Vite'])
  const [text, setText] = useState('')
  const [editingIndex, setEditingIndex] = useState(-1) // 正在编辑哪一行，-1 表示没有
  const [draft, setDraft] = useState('')

  function addItem() {
    const value = text.trim()
    if (!value) return
    setItems([...items, value]) // 展开：生成新数组
    setText('')
  }

  function removeItem(index) {
    setItems(items.filter((_, i) => i !== index)) // filter：生成新数组
  }

  function startEdit(index) {
    setEditingIndex(index)
    setDraft(items[index]) // 把当前内容放进输入框
  }

  function cancelEdit() {
    setEditingIndex(-1)
    setDraft('')
  }

  function saveEdit(index) {
    const value = draft.trim()
    if (!value) return
    setItems(items.map((item, i) => (i === index ? value : item))) // map：生成新数组
    cancelEdit()
  }

  return (
    <section className="sub">
      <h3>4. 数组增删改</h3>
      <div className="row">
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="新条目" />
        <button onClick={addItem}>添加</button>
      </div>
      <ul className="plain">
        {items.map((item, index) => (
          <li key={index}>
            {editingIndex === index ? (
              <>
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') saveEdit(index)
                    if (e.key === 'Escape') cancelEdit()
                  }}
                  autoFocus
                />
                <button onClick={() => saveEdit(index)}>保存</button>
                <button className="ghost" onClick={cancelEdit}>
                  取消
                </button>
              </>
            ) : (
              <>
                <span className="value" style={{ marginLeft: 0 }}>
                  {item}
                </span>
                <button className="ghost" onClick={() => startEdit(index)}>
                  改
                </button>
                <button className="ghost" onClick={() => removeItem(index)}>
                  删
                </button>
              </>
            )}
          </li>
        ))}
      </ul>
      <p className="note">
        为什么用新数组：React 用引用比较判断状态是否变化，原地 push 后引用没变，界面不会更新；新数组引用变了，才会重新渲染。
        改用的是 <code>map</code>：命中的那一项换成新值，其余原样返回。
      </p>
    </section>
  )
}
