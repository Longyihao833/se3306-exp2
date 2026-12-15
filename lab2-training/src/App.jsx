import { useState } from 'react'
import Train1JSX from './exercises/Train1JSX.jsx'
import Train2ES6 from './exercises/Train2ES6.jsx'
import Train3UseState from './exercises/Train3UseState.jsx'
import Train4Keys from './exercises/Train4Keys.jsx'
import Train5Effects from './exercises/Train5Effects.jsx'
import Train6CustomHook from './exercises/Train6CustomHook.jsx'
import ThinkingInReact from './exercises/ThinkingInReact.jsx'

const SECTIONS = [
  { id: 't1', nav: '训练 1 · JSX 三件套', Comp: Train1JSX },
  { id: 't2', nav: '训练 2 · ES6 七例', Comp: Train2ES6 },
  { id: 't3', nav: '训练 3 · useState 四连', Comp: Train3UseState },
  { id: 't4', nav: '训练 4 · 列表与 key', Comp: Train4Keys },
  { id: 't5', nav: '训练 5 · useEffect', Comp: Train5Effects },
  { id: 't6', nav: '训练 6 · 自定义 Hook', Comp: Train6CustomHook },
  { id: 't7', nav: '任务 3 · Thinking in React', Comp: ThinkingInReact },
]

export default function App() {
  const [active, setActive] = useState('t1')
  const current = SECTIONS.find((s) => s.id === active) ?? SECTIONS[0]
  const Current = current.Comp

  return (
    <div className="app">
      <header className="app-header">
        <h1>实验二 · 基础训练营</h1>
        <p>任务 2 的六个渐进练习 · 任务 3 的 Thinking in React 四步法</p>
      </header>
      <div className="layout">
        <nav className="side-nav">
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              className={s.id === active ? 'nav-item active' : 'nav-item'}
              onClick={() => setActive(s.id)}
            >
              {s.nav}
            </button>
          ))}
        </nav>
        <main className="content">
          <Current />
        </main>
      </div>
    </div>
  )
}
