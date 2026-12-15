import { useEffect, useState } from 'react'
import useWindowSize from './useWindowSize.js'

export default function Train6CustomHook() {
  const [show, setShow] = useState(true)
  const [snapshot, setSnapshot] = useState(null) // 卸载瞬间的宽高快照

  return (
    <div className="card">
      <h2>训练 6：自定义 Hook</h2>
      <p className="note">
        挂载时实时刷新；点击卸载后显示「卸载时的快照」，此时拖动窗口快照不会变化——说明 resize 监听已被清理。
      </p>

      <section className="sub">
        <h3>useWindowSize 运行结果</h3>
        {show ? (
          <WindowSizeChild onSnapshot={setSnapshot} />
        ) : (
          <div className="row">
            <span className="badge">卸载时快照</span>
            <span className="value">
              {snapshot ? `${snapshot.width}px × ${snapshot.height}px` : '—'}
            </span>
            <span className="note" style={{ marginLeft: 12 }}>
              ← 拖动窗口，此值不变（监听已移除）
            </span>
          </div>
        )}
        <div className="row">
          <button onClick={() => setShow(!show)}>
            {show ? '卸载组件（验证清理）' : '重新挂载组件'}
          </button>
        </div>
      </section>

      <section className="sub">
        <h3>Hook 源码</h3>
        <pre className="code">{`export default function useWindowSize() {
  const [size, setSize] = useState({ width: window.innerWidth, height: window.innerHeight });

  useEffect(() => {
    function handleResize() {
      setSize({ width: window.innerWidth, height: window.innerHeight });
    }
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return size;
}`}</pre>
        <p className="note">
          为什么必须以 use 开头：React 靠命名识别 Hook，才能检查「只在组件/自定义 Hook 顶层调用」的规则并正确排队；
          自定义 Hook 复用的是逻辑，不是界面。
        </p>
      </section>
    </div>
  )
}

function WindowSizeChild({ onSnapshot }) {
  const { width, height } = useWindowSize()

  // 每次变化都把最新值告诉父组件存起来
  useEffect(() => {
    onSnapshot({ width, height })
  }, [width, height, onSnapshot])

  return (
    <div className="row">
      <span className="badge">width</span>
      <span className="value">{width}px</span>
      <span className="badge">height</span>
      <span className="value">{height}px</span>
    </div>
  )
}
