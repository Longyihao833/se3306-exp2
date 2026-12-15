import cloudbaseSDK from '@cloudbase/js-sdk'

// 环境 ID / 地域可用 .env.local 覆盖，未配置时回落到本实验的环境
export const ENV_ID = import.meta.env.VITE_CLOUDBASE_ENV_ID || 'lab1-ssr-d5gwfvek882b25667'
export const REGION = import.meta.env.VITE_CLOUDBASE_REGION || 'ap-shanghai'

// Web SDK 只认 env / region / persistence，accessKey 是服务端密钥，不能放进前端
export const cloudbase = cloudbaseSDK.init({
  env: ENV_ID,
  region: REGION,
  persistence: 'local',
})

// callContainer 需要一个登录态，否则会被判为未授权；这里用匿名登录兜底
export async function ensureLogin() {
  const auth = cloudbase.auth({ persistence: 'local' })
  const state = await auth.hasLoginState()
  if (state) return state
  return auth.anonymousAuthProvider().signIn()
}

export async function callContainer(options) {
  await ensureLogin()
  return cloudbase.callContainer(options)
}
