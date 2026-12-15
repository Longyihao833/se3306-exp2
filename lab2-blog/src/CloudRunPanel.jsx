import { useState } from 'react'
import { callContainer } from './utils/cloudbase.js'

// 要调用的云托管服务名（控制台里的服务名）
const SERVICE_NAME = 'exp2'

function pickHeader(headers, name) {
  if (!headers) return '-'
  if (typeof headers.get === 'function') return headers.get(name) || '-'
  return headers[name] || headers[name.toLowerCase()] || '-'
}

async function normalize(res) {
  let body = res && res.data
  if (body === undefined && res && typeof res.text === 'function') body = await res.text()
  if (body === undefined) body = res
  const text = typeof body === 'string' ? body : JSON.stringify(body, null, 2)
  return {
    statusCode: (res && (res.statusCode ?? res.status)) ?? '-',
    contentType: pickHeader(res && res.headers, 'content-type'),
    text,
  }
}

export default function CloudRunPanel() {
  const [status, setStatus] = useState('idle')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  async function handleCall() {
    setStatus('pending')
    setError('')
    try {
      const res = await callContainer({
        name: SERVICE_NAME,
        method: 'GET',
        path: '/',
        header: {
          'Content-Type': 'application/json; charset=utf-8',
        },
      })
      setResult(await normalize(res))
      setStatus('success')
    } catch (err) {
      setError((err && err.message) || String(err))
      setStatus('error')
    }
  }

  return (
    <section className="remote-panel">
      <div className="remote-head">
        <h2>云托管调用 · {SERVICE_NAME}（callContainer）</h2>
        <button className="btn-primary" onClick={handleCall} disabled={status === 'pending'}>
          {status === 'pending' ? '调用中…' : '调用云托管'}
        </button>
      </div>

      <p className="hint">
        用 @cloudbase/js-sdk 的 callContainer 直接请求本环境的云托管服务 {SERVICE_NAME}，
        走的是云开发网关，不需要把服务地址暴露成公网接口。
      </p>

      {status === 'pending' && <p className="state state-pending">请求已发出，等待云托管返回…</p>}

      {status === 'error' && <p className="state state-error">调用失败：{error}</p>}

      {status === 'success' && result && (
        <>
          <p className="state state-success">
            调用成功 · HTTP {result.statusCode} · {result.contentType}
          </p>
          <pre className="code-block">{result.text.slice(0, 1500)}</pre>
        </>
      )}
    </section>
  )
}
