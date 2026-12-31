// 三语：默认英文，简体为源文案，繁体/英文查表翻译
export const LANGS = [
  { code: 'en', label: 'EN' },
  { code: 'zh-Hans', label: '简' },
  { code: 'zh-Hant', label: '繁' },
]
export function getLang() {
  return localStorage.getItem('ukkei-lang') || 'en'
}
export function setLang(code) {
  localStorage.setItem('ukkei-lang', code)
  window.dispatchEvent(new CustomEvent('ukkei-lang', { detail: code }))
}

// [简体, 繁體, English]
const ROWS = [
  ['Ukkei 日常', 'Ukkei 日常', 'Ukkei Daily'],
  ['把日子，聊成回忆', '把日子，聊成回憶', 'Turn days into memories'],
  ['聊着聊着，生活就被记下来了', '聊着聊着，生活就被記下來了', 'Chat, and life gets remembered'],
  ['今天', '今天', 'Today'], ['时间线', '時間線', 'Timeline'], ['小圈子', '小圈子', 'Circles'],
  ['回忆', '回憶', 'Recall'], ['发现', '發現', 'Discover'], ['世界', '世界', 'World'],
  ['主页', '主頁', 'Profile'], ['消息', '訊息', 'Messages'], ['通知', '通知', 'Notifications'],
  ['登录 / 注册', '登入 / 註冊', 'Log in / Sign up'], ['我的账号', '我的帳號', 'My account'],
  ['欢迎回来', '歡迎回來', 'Welcome back'], ['验证码登录', '驗證碼登入', 'Code login'],
  ['密码登录', '密碼登入', 'Password login'], ['邮箱', '電郵', 'Email'], ['验证码', '驗證碼', 'Code'],
  ['获取验证码', '獲取驗證碼', 'Get code'], ['登录', '登入', 'Log in'], ['密码', '密碼', 'Password'],
  ['先逛逛', '先逛逛', 'Look around'], ['处理中…', '處理中…', 'Working…'],
  ['没注册过？验证码登录会自动建号 ·', '未註冊過？驗證碼登入會自動建號 ·', 'New here? Code login creates your account ·'],
  ['请先填写正确的邮箱', '請先填寫正確的電郵', 'Please enter a valid email'],
  ['请填写 6 位验证码，没收到就点获取验证码', '請填寫 6 位驗證碼，未收到就點獲取驗證碼', 'Enter the 6-digit code, or tap Get code'],
  ['请填写密码', '請填寫密碼', 'Please enter your password'],
  ['验证码已发送到你的邮箱，5 分钟内有效', '驗證碼已發送到你的電郵，5 分鐘內有效', 'Code sent to your email, valid for 5 minutes'],
  ['秒后重发', '秒後重發', 's to resend'],
  ['哎呀，我晕倒了…', '哎呀，我暈倒了…', 'Oops, I fainted…'],
  ['Ukkei 暂时联系不上，可能是网络打了个盹。别担心，你的内容都还在，我会自己试着重新连接。',
   'Ukkei 暫時聯絡不上，可能是網絡打了個盹。別擔心，你的內容都還在，我會自己試着重新連接。',
   "Ukkei can't be reached right now — the network may be napping. Your content is safe, and I'll keep trying to reconnect."],
  ['戳一戳，叫醒它', '戳一戳，叫醒它', 'Poke to wake it up'],
  ['正在叫醒它…', '正在叫醒它…', 'Waking it up…'],
  ['回到首页', '回到首頁', 'Back to home'],
  ['关注', '關注', 'Follow'], ['已关注', '已關注', 'Following'], ['看主页', '看主頁', 'View profile'],
  ['发消息', '發訊息', 'Message'], ['发私信', '發私訊', 'Message'], ['拉黑', '封鎖', 'Block'],
  ['举报', '舉報', 'Report'], ['删除', '刪除', 'Delete'], ['评论', '評論', 'Comment'],
  ['点赞', '讚好', 'Like'], ['分享', '分享', 'Share'], ['发送', '發送', 'Send'],
  ['发表', '發表', 'Post'], ['发布到世界', '發佈到世界', 'Post to World'], ['发布中…', '發佈中…', 'Posting…'],
  ['加载中…', '載入中…', 'Loading…'], ['加载更多', '載入更多', 'Load more'],
  ['搜索', '搜尋', 'Search'], ['全部', '全部', 'All'], ['最新', '最新', 'Latest'], ['热门', '熱門', 'Hot'],
  ['正在关注', '正在關注', 'Following'], ['全部话题', '全部話題', 'All topics'],
  ['发现有趣的人', '發現有趣的人', 'Discover people'],
  ['看看别人怎样记录生活，关注后可以私聊。', '看看別人怎樣記錄生活，關注後可以私聊。', 'See how others record life. Follow to chat.'],
  ['先看看大家怎样记录生活，登录后就能关注和私聊。', '先看看大家怎樣記錄生活，登入後就能關注和私聊。', 'See how people record life. Log in to follow and chat.'],
  ['看看全世界的人在聊什么，也可以匿名说一句心里话。', '看看全世界的人在聊甚麼，也可以匿名說一句心裏話。', 'See what the world is talking about, or say something anonymously.'],
  ['看看大家在聊什么，登录后你也能说一句。', '看看大家在聊甚麼，登入後你也能說一句。', 'See what people are saying. Log in to join in.'],
  ['匿名星球人', '匿名星球人', 'Anonymous planet dweller'],
  ['世界还很安静，来发第一帖吧。', '世界還很安靜，來發第一帖吧。', 'The world is quiet — write the first post.'],
  ['关注的人还没在世界发帖，先去发现页关注几个朋友。', '關注的人還未在世界發帖，先去發現頁關注幾個朋友。', 'People you follow have not posted yet. Find some friends first.'],
  ['编辑主页', '編輯主頁', 'Edit profile'], ['编辑我的主页', '編輯我的主頁', 'Edit my profile'],
  ['保存主页', '儲存主頁', 'Save profile'], ['保存中…', '儲存中…', 'Saving…'],
  ['保存好了，去看看你的主页吧', '儲存好了，去看看你的主頁吧', 'Saved. Go see your profile.'],
  ['预览公开主页', '預覽公開主頁', 'Preview public profile'], ['退出登录', '登出', 'Log out'],
  ['一句话介绍', '一句話介紹', 'Headline'], ['城市', '城市', 'City'],
  ['技能（逗号分隔）', '技能（逗號分隔）', 'Skills (comma separated)'],
  ['兴趣（逗号分隔）', '興趣（逗號分隔）', 'Interests (comma separated)'],
  ['个人网站', '個人網站', 'Website'], ['项目', '項目', 'Projects'], ['名称', '名稱', 'Name'],
  ['描述', '描述', 'Description'], ['链接', '連結', 'Link'],
  ['技术栈（逗号分隔）', '技術棧（逗號分隔）', 'Tech stack (comma separated)'],
  ['显示 Open to work', '顯示 Open to work', 'Show Open to work'],
  ['关于我', '關於我', 'About me'], ['擅长什么', '擅長甚麼', 'Skills'],
  ['公开记录', '公開記錄', 'Public records'], ['公开时间线', '公開時間線', 'Public timeline'],
  ['关注者', '關注者', 'Followers'], ['复制分享链接', '複製分享連結', 'Copy share link'],
  ['链接已复制', '連結已複製', 'Link copied'], ['公开主页', '公開主頁', 'Public profile'],
  ['来 Ukkei 日常记录你的生活', '來 Ukkei 日常記錄你的生活', 'Record your life on Ukkei Daily'],
  ['还没有公开记录，私密记录不会出现在这里。', '還沒有公開記錄，私密記錄不會出現在這裏。', 'No public records yet. Private ones stay hidden.'],
  ['这个人还没有写自我介绍，先看看他的记录和项目吧。', '這個人還沒有寫自我介紹，先看看他的記錄和項目吧。', 'No bio yet — check out their records and projects.'],
  ['已拉黑，对方不能再关注你或给你发消息', '已封鎖，對方不能再關注你或給你發訊息', 'Blocked. They can no longer follow or message you.'],
  ['已提交举报', '已提交舉報', 'Report submitted'],
  ['今天发生了什么小事？', '今天發生了甚麼小事？', 'What little thing happened today?'],
  ['有什么想记住的瞬间？', '有甚麼想記住的瞬間？', 'A moment you want to remember?'],
  ['让 AI 回忆', '讓 AI 回憶', 'Ask AI to recall'], ['回忆中…', '回憶中…', 'Recalling…'],
  ['问问过去', '問問過去', 'Ask the past'],
  ['已保存到你的时间线', '已儲存到你的時間線', 'Saved to your timeline'],
  ['先体验一下，登录后就会保存到你的时间线', '先體驗一下，登入後就會儲存到你的時間線', 'Try it out — log in to save to your timeline'],
  ['示例', '示例', 'Example'], ['我的', '我的', 'Mine'], ['刚刚', '剛剛', 'Just now'],
  ['私密', '私密', 'Private'], ['公开', '公開', 'Public'], ['圈子可见', '圈子可見', 'Circle only'],
  ['新建圈子', '新建圈子', 'New circle'], ['进入', '進入', 'Open'], ['拉人', '邀請', 'Invite'],
  ['还没有圈子，建一个把最亲近的人拉进来。', '還沒有圈子，建一個把最親近的人拉進來。', 'No circles yet. Create one for your closest people.'],
  ['还没有会话，去发现页找人聊聊。', '還沒有對話，去發現頁找人聊聊。', 'No chats yet. Find someone on Discover.'],
  ['还没有通知，去发现页认识新朋友吧。', '還沒有通知，去發現頁認識新朋友吧。', 'No notifications yet. Meet new friends on Discover.'],
  ['全部已读', '全部已讀', 'Mark all read'],
  ['关注、点赞、评论和私信都在这里。', '關注、讚好、評論和私訊都在這裏。', 'Follows, likes, comments and messages live here.'],
  ['登录后，这里就是你自己的主页和时间线。', '登入後，這裏就是你自己的主頁和時間線。', 'Log in and this becomes your profile and timeline.'],
  ['去登录 / 注册', '去登入 / 註冊', 'Log in / Sign up'], ['去登录', '去登入', 'Log in'],
  ['登录后可以发帖、点赞、评论，', '登入後可以發帖、讚好、評論，', 'Log in to post, like and comment, '],
  ['登录后才能点赞', '登入後才能讚好', 'Log in to like'],
  ['登录后参与评论。', '登入後參與評論。', 'Log in to comment.'],
  ['照片记录快来了，先用文字记下这一刻吧', '相片記錄快來了，先用文字記下這一刻吧', 'Photo records are coming soon — write it down for now'],
  ['网络好像断开了，请稍后再试', '網絡好像斷開了，請稍後再試', 'Network seems disconnected, please retry'],
  ['登录已过期，请重新登录', '登入已過期，請重新登入', 'Session expired, please log in again'],
  ['Ukkei 日常 · 聊着聊着，生活就被记下来了', 'Ukkei 日常 · 聊着聊着，生活就被記下來了', 'Ukkei Daily · Chat, and life gets remembered'],
]
const MAP = { 'zh-Hant': {}, en: {} }
for (const [hans, hant, en] of ROWS) { MAP['zh-Hant'][hans] = hant; MAP.en[hans] = en }

const originals = new WeakMap()
function translateNode(root, lang) {
  const dict = MAP[lang]
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const nodes = []
  while (walker.nextNode()) nodes.push(walker.currentNode)
  for (const node of nodes) {
    if (!originals.has(node)) originals.set(node, node.nodeValue)
    const raw = originals.get(node)
    const key = raw.trim()
    if (!key) continue
    node.nodeValue = dict && dict[key] ? raw.replace(key, dict[key]) : raw
  }
  root.querySelectorAll?.('[placeholder],[title]').forEach((el) => {
    for (const attr of ['placeholder', 'title']) {
      const v = el.getAttribute(attr)
      if (!v) continue
      const store = 'orig' + attr
      if (!el.dataset[store]) el.dataset[store] = v
      const key = el.dataset[store].trim()
      el.setAttribute(attr, dict && dict[key] ? dict[key] : el.dataset[store])
    }
  })
}

export function applyLang(lang) {
  document.documentElement.lang = lang
  translateNode(document.body, lang)
}

export function watchLang() {
  let lang = getLang()
  applyLang(lang)
  const onLang = (e) => { lang = e.detail; applyLang(lang) }
  window.addEventListener('ukkei-lang', onLang)
  let timer = null
  const obs = new MutationObserver(() => {
    clearTimeout(timer)
    timer = setTimeout(() => applyLang(lang), 60)
  })
  obs.observe(document.body, { childList: true, subtree: true })
  return () => { obs.disconnect(); window.removeEventListener('ukkei-lang', onLang) }
}
