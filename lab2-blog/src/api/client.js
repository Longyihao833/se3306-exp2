import { mockRequest } from './mock.js'

// 接入自己后台时，把 BASE_URL 改成后台地址即可，组件代码一行都不用动
const BASE_URL = ''
const USE_MOCK = BASE_URL === ''

export async function request(path, options = {}) {
  if (USE_MOCK) {
    const mockBody = await mockRequest(path, options)
    if (mockBody.code !== 0) throw new Error(mockBody.message)
    return mockBody.data // 必须解出 data，否则调用方拿到的是整个信封
  }

  const res = await fetch(BASE_URL + path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  const body = await res.json() // 统一响应 { code, message, data }
  if (body.code !== 0) throw new Error(body.message)
  return body.data
}

export const http = {
  get: (path) => request(path),
  post: (path, data) => request(path, { method: 'POST', body: JSON.stringify(data) }),
  put: (path, data) => request(path, { method: 'PUT', body: JSON.stringify(data) }),
  del: (path) => request(path, { method: 'DELETE' }),
}
