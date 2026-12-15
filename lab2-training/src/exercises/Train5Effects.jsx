import { useEffect, useRef, useState } from 'react'

export default function Train5Effects() {
  return (
    <div className="card">
      <h2>训练 5：useEffect 渐进练习</h2>
      <p className="note">三种依赖形态的执行次数、定时器清理、闭包陷阱与函数式更新修复。</p>
      <TitleSync />
      <DepsDemo />
      <TimerDemo />
      <ClosureDemo />
    </div>
  )
}

function TitleSync() {
  const [count, setCount] = useState(0)

  useEffect(() => {
    document.title = `点击了 ${count} 次 · 训练营`
  }, [count])

  return (
    <section className="sub">
      <h3>1. 改标题</h3>
      <div className="row">
        <button onClick={() => setCount(count + 1)}>count +1</button>
        <span className="value">{count}</span>
        <span className="note" style={{ margin: 0 }}>
          看浏览器标签页标题是否跟着变
        </span>
      </div>
    </section>
  )
}

function DepsDemo() {
  const [n, setN] = useState(0)
  const runs = useRef({ every: 0, once: 0, dep: 0 })

  useEffect(() => {
    runs.current.every += 1
  })

  useEffect(() => {
    runs.current.once += 1
  }, [])

  useEffect(() => {
    runs.current.dep += 1
  }, [n])

  return (
    <section className="sub">
      <h3>2. 依赖数组三形态</h3>
      <div className="row">
        <button onClick={() => setN(n + 1)}>n +1（当前 {n}）</button>
      </div>
      <ul className="plain">
        <li>不写依赖数组：执行 {runs.current.every} 次 —— 每次渲染后都跑</li>
        <li>写 []：执行 {runs.current.once} 次 —— 只在挂载时跑一次</li>
        <li>写 [n]：执行 {runs.current.dep} 次 —— n 变化时跑</li>
      </ul>
    </section>
  )
}

function TimerDemo() {
  const [mounted, setMounted] = useState(true)
  return (
    <section className="sub">
      <h3>3. 定时器与清理</h3>
      <div className="row">
        <button onClick={() => setMounted(!mounted)}>{mounted ? '卸载计时器' : '重新挂载'}</button>
        {mounted && <Ticker />}
      </div>
      <p className="note">卸载时 return 的清理函数会 clearInterval；若把清理函数删掉，控制台会出现卸载后仍在更新状态的警告。</p>
    </section>
  )
}

function Ticker() {
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    const id = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => clearInterval(id)
  }, [])

  return <span className="value">{seconds} 秒</span>
}

function ClosureDemo() {
  const [count, setCount] = useState(0)
  const [logs, setLogs] = useState([])

  function pushLog(text) {
    setLogs((prev) => [...prev.slice(-3), text])
  }

  // 闭包陷阱：setTimeout 里的 count 是“点击那一刻”的快照
  function delayWrong() {
    setTimeout(() => pushLog(`闭包旧值：打印 count = ${count}`), 600)
  }

  // 函数式更新修复：不读闭包里的 count，交给 React 拿最新值
  function delayRight() {
    setTimeout(() => {
      setCount((c) => c + 1)
      pushLog('函数式更新：已 +1（差值交给 React 算）')
    }, 600)
  }

  return (
    <section className="sub">
      <h3>4. 闭包陷阱</h3>
      <p className="note">连点“闭包陷阱”三次：三个 600ms 后打印的都是旧值。再用“函数式更新”连点三次：count 真的 +3。</p>
      <div className="row">
        <button onClick={() => setCount(count + 1)}>count +1</button>
        <button onClick={delayWrong}>闭包陷阱：延迟打印</button>
        <button onClick={delayRight}>函数式更新：延迟 +1</button>
        <span className="value">{count}</span>
      </div>
      <div className="log">{logs.length === 0 ? '等待打印…' : logs.map((line, i) => <div key={i}>{line}</div>)}</div>
    </section>
  )
}
