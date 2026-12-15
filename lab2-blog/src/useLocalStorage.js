import { useEffect, useState } from 'react'

// 任务 4 第 12 步：自定义 Hook，给状态加持久化，刷新不丢失
export default function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    const saved = localStorage.getItem(key)
    return saved === null ? initialValue : JSON.parse(saved) // 惰性读 + JSON 还原
  })

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value)) // 值变了就 JSON 写入
  }, [key, value])

  return [value, setValue] // 用法与 useState 一致
}
