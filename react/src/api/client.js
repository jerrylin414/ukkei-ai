import axios from 'axios'

const TOKEN_KEY = 'ukkei_token'

export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const setToken = (t) => localStorage.setItem(TOKEN_KEY, t)
export const clearToken = () => localStorage.removeItem(TOKEN_KEY)

// 全局提示：任何操作都要有反馈
export const toast = (msg, type = 'info') =>
  window.dispatchEvent(new CustomEvent('ukkei-toast', { detail: { msg, type } }))

const http = axios.create({
  baseURL: '/api',
  // AI 判断较慢，读超时给到 70s（Java 侧 60s）
  timeout: 70000,
})

http.interceptors.request.use((config) => {
  const t = getToken()
  if (t) config.headers.Authorization = `Bearer ${t}`
  return config
})

http.interceptors.response.use(
  (res) => {
    const body = res.data
    if (body && typeof body.code === 'number' && body.code !== 0) {
      toast(body.message || '请求出错', 'error')
      return Promise.reject(new Error(body.message || '请求出错'))
    }
    return body ? body.data : null
  },
  (err) => {
    if (err.response?.status === 401) {
      clearToken()
      // 首页等公开页不强制跳登录，只清掉失效 token
      if (location.pathname.startsWith('/me/')) location.href = '/login'
      else if (getToken()) toast('登录已过期，请重新登录', 'error')
    }
    const msg = err.response?.data?.message || (err.code === 'ERR_NETWORK' ? '网络好像断开了，请稍后再试' : err.message) || '网络出错'
    const down = err.code === 'ERR_NETWORK' || err.response?.status >= 500
    if (down) window.dispatchEvent(new CustomEvent('ukkei-backend-down'))
    else if (err.response?.status !== 401) toast(msg, 'error')
    return Promise.reject(new Error(msg))
  },
)

export const api = {
  register: (d) => http.post('/auth/register', d),
  login: (d) => http.post('/auth/login', d),
  sendEmailCode: (d) => http.post('/auth/email/send', d),
  loginWithCode: (d) => http.post('/auth/email/login', d),
  me: () => http.get('/auth/me'),

  families: () => http.get('/families/mine'),
  createFamily: (d) => http.post('/families', d),
  addMember: (id, d) => http.post(`/families/${id}/members`, d),

  reminders: (familyId) => http.get('/reminders', { params: { familyId } }),
  createReminder: (d) => http.post('/reminders', d),
  updateReminder: (id, status) => http.patch(`/reminders/${id}`, { status }),
  deleteReminder: (id) => http.delete(`/reminders/${id}`),

  alerts: (familyId) => http.get('/alerts', { params: { familyId } }),
  readAlert: (id) => http.patch(`/alerts/${id}/read`),

  scamCheck: (form) =>
    http.post('/ai/scam-check', form, { headers: { 'Content-Type': 'multipart/form-data' } }),
  letterExplain: (form) =>
    http.post('/ai/letter-explain', form, { headers: { 'Content-Type': 'multipart/form-data' } }),
  health: () => http.get('/health'),
  lifeChat: (d) => http.post('/life/chat', d),
  lifeHistory: () => http.get('/life/history'),
  moments: () => http.get('/moments/mine'),
  publicMomentsFeed: () => http.get('/moments/public'),
  createMoment: (d) => http.post('/moments', d),
  circleMoments: (id) => http.get(`/moments/circle/${id}`),
  deleteMoment: (id) => http.delete(`/moments/${id}`),
  myProfile: () => http.get('/profiles/me'),
  updateProfile: (d) => http.put('/profiles/me', d),
  profile: (id) => http.get(`/profiles/${id}`),
  discover: () => http.get('/profiles/discover/list'),
  follow: (id) => http.post(`/profiles/${id}/follow`),
  unfollow: (id) => http.delete(`/profiles/${id}/follow`),
  publicMoments: (id) => http.get(`/profiles/${id}/moments`),

  recall: (d) => http.post('/life/recall', d),
  setVisibility: (id, d) => http.patch(`/moments/${id}/visibility`, d),
  like: (id) => http.post(`/moments/${id}/like`),
  unlike: (id) => http.delete(`/moments/${id}/like`),
  comments: (id) => http.get(`/moments/${id}/comments`),
  addComment: (id, d) => http.post(`/moments/${id}/comments`, d),

  conversations: () => http.get('/conversations'),
  sendMessage: (userId, d) => http.post(`/conversations/${userId}/messages`, d),
  history: (id) => http.get(`/conversations/${id}/messages`),

  block: (id) => http.post(`/users/${id}/block`),
  unblock: (id) => http.delete(`/users/${id}/block`),
  report: (id, d) => http.post(`/users/${id}/report`, d),

  worldPosts: (params) => http.get('/world/posts', { params }),
  createWorldPost: (d) => http.post('/world/posts', d),
  deleteWorldPost: (id) => http.delete(`/world/posts/${id}`),
  likeWorldPost: (id) => http.post(`/world/posts/${id}/like`),
  unlikeWorldPost: (id) => http.delete(`/world/posts/${id}/like`),
  worldComments: (id) => http.get(`/world/posts/${id}/comments`),
  addWorldComment: (id, d) => http.post(`/world/posts/${id}/comments`, d),
  worldTopics: () => http.get('/world/topics'),
  reportWorldPost: (id, d) => http.post(`/world/posts/${id}/report`, d),

  notifications: () => http.get('/notifications'),
  readAllNotifications: () => http.patch('/notifications/read-all'),
}

export default http