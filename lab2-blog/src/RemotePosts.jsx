import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

const REMOTE_API = 'http://localhost:3000/posts'

async function fetchRemotePosts() {
  const res = await fetch(`${REMOTE_API}?_limit=10`)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

export default function RemotePosts() {
  const queryClient = useQueryClient()

  // queryKey 全是固定值，不把每次渲染都在变的值塞进 key
  const { data, isPending, isError, error, isFetching } = useQuery({
    queryKey: ['posts'],
    queryFn: fetchRemotePosts,
  })

  // 乐观更新四步：onMutate 秒出 → onError 回滚 → onSettled 重拉对齐
  const addPost = useMutation({
    mutationFn: async (post) => {
      const res = await fetch(REMOTE_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=UTF-8' },
        body: JSON.stringify(post),
      })
      if (!res.ok) throw new Error(`写入失败：HTTP ${res.status}`)
      return res.json()
    },
    onMutate: async (post) => {
      await queryClient.cancelQueries({ queryKey: ['posts'] })
      const prev = queryClient.getQueryData(['posts'])
      queryClient.setQueryData(['posts'], (old = []) => [{ ...post, id: `temp-${Date.now()}` }, ...old])
      return { prev }
    },
    onError: (_error, _post, context) => {
      queryClient.setQueryData(['posts'], context?.prev)
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] })
    },
  })

  function handleAdd() {
    addPost.mutate({
      title: `乐观更新文章 ${new Date().toLocaleTimeString('zh-CN')}`,
      category: '随笔',
      summary: '先秒出、失败回滚',
      content: '这条来自 TanStack Query 的乐观插入。',
      publishedAt: new Date().toISOString().slice(0, 10),
    })
  }

  return (
    <section className="remote-panel">
      <div className="remote-head">
        <h2>服务端状态 · json-server + TanStack Query</h2>
        <button className="btn-primary" onClick={handleAdd} disabled={addPost.isPending}>
          {addPost.isPending ? '提交中…' : '新增一篇（乐观更新）'}
        </button>
      </div>

      <p className="hint">先在 lab2-blog 目录执行 pnpm mock 启动后台（端口 3000，延迟 500ms），再刷新本页。</p>

      {isPending && <p className="state state-pending">加载中…（pending 态）</p>}

      {isError && (
        <p className="state state-error">
          出错了：{error.message}（error 态，请确认 json-server 已启动）
        </p>
      )}

      {data && (
        <>
          <p className="state state-success">
            success 态 · 共 {data.length} 条{isFetching ? ' · 后台刷新中…' : ''}
          </p>
          <ul className="remote-list">
            {data.map((post) => (
              <li key={post.id} className={String(post.id).startsWith('temp-') ? 'temp' : ''}>
                <span className="post-badge">{post.category}</span>
                <span className="remote-title">{post.title}</span>
                <span className="post-date">{post.publishedAt}</span>
              </li>
            ))}
          </ul>
        </>
      )}

      {addPost.isError && <p className="state state-error">乐观更新失败，已回滚：{addPost.error.message}</p>}
    </section>
  )
}
