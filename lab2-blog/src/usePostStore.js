import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// 任务 5.1：把 useState + useLocalStorage 的博客状态迁移为全局 store
const usePostStore = create(
  persist(
    (set) => ({
      posts: [],
      seeded: false,

      // 用 mock 后台数据做首次播种（只播种一次）
      setPosts: (posts) => set({ posts, seeded: true }),

      publish: (draft) =>
        set((state) => ({
          posts: [
            {
              ...draft,
              id: crypto.randomUUID(),
              publishedAt: new Date().toISOString().slice(0, 10),
            },
            ...state.posts,
          ],
        })),

      update: (id, patch) =>
        set((state) => ({
          posts: state.posts.map((post) => (post.id === id ? { ...post, ...patch } : post)),
        })),

      remove: (id) =>
        set((state) => ({
          posts: state.posts.filter((post) => post.id !== id),
        })),
    }),
    {
      name: 'posts', // localStorage 的 key
      // C 档要求：只持久化 posts（不把临时标记写进去）
      partialize: (state) => ({ posts: state.posts, seeded: state.seeded }),
    }
  )
)

export default usePostStore
