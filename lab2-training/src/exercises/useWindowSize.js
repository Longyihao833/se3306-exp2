import { useEffect, useState } from 'react'

// 自定义 Hook：以 use 开头，内部复用 useState + useEffect
export default function useWindowSize() {
  const [size, setSize] = useState({ width: window.innerWidth, height: window.innerHeight })

  useEffect(() => {
    function handleResize() {
      setSize({ width: window.innerWidth, height: window.innerHeight })
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize) // 卸载时清理
  }, [])

  return size
}
