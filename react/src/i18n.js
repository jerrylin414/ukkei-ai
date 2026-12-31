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
  ['把日子，聊成回忆', '把日子，聊成回憶', 'Turn everyday moments into memories'],
  ['聊着聊着，生活就被记下来了', '聊着聊着，生活就被記下來了', 'Just chat — we will remember the rest'],
  ['今天', '今天', 'Today'], ['时间线', '時間線', 'Timeline'], ['小圈子', '小圈子', 'Circles'],
  ['回忆', '回憶', 'Recall'], ['发现', '發現', 'Discover'], ['世界', '世界', 'World'],
  ['主页', '主頁', 'Profile'], ['消息', '訊息', 'Messages'], ['通知', '通知', 'Notifications'],
  ['登录 / 注册', '登入 / 註冊', 'Log in / Sign up'], ['我的账号', '我的帳號', 'My account'],
  ['欢迎回来', '歡迎回來', 'Welcome back'], ['验证码登录', '驗證碼登入', 'Email code'],
  ['密码登录', '密碼登入', 'Password login'], ['邮箱', '電郵', 'Email'], ['验证码', '驗證碼', 'Code'],
  ['获取验证码', '獲取驗證碼', 'Send code'], ['登录', '登入', 'Log in'], ['密码', '密碼', 'Password'],
  ['先逛逛', '先逛逛', 'Browse first'], ['处理中…', '處理中…', 'One moment…'],
  ['没注册过？验证码登录会自动建号 ·', '未註冊過？驗證碼登入會自動建號 ·', 'New here? We will create your account when you sign in ·'],
  ['请先填写正确的邮箱', '請先填寫正確的電郵', 'Please enter a valid email'],
  ['请填写 6 位验证码，没收到就点获取验证码', '請填寫 6 位驗證碼，未收到就點獲取驗證碼', 'Enter the 6-digit code, or tap Send code'],
  ['请填写密码', '請填寫密碼', 'Please enter your password'],
  ['验证码已发送到你的邮箱，5 分钟内有效', '驗證碼已發送到你的電郵，5 分鐘內有效', 'We sent a code to your email. It expires in 5 minutes.'],
  ['秒后重发', '秒後重發', 's to resend'],
  ['哎呀，我晕倒了…', '哎呀，我暈倒了…', 'Oops, I blacked out…'],
  ['Ukkei 暂时联系不上，可能是网络打了个盹。别担心，你的内容都还在，我会自己试着重新连接。',
   'Ukkei 暫時聯絡不上，可能是網絡打了個盹。別擔心，你的內容都還在，我會自己試着重新連接。',
   "Ukkei cannot be reached right now — the network may be napping. Your content is safe, and I'll keep trying to reconnect."],
  ['戳一戳，叫醒它', '戳一戳，叫醒它', 'Give me a poke'],
  ['正在叫醒它…', '正在叫醒它…', 'Waking up…'],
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
  ['看看别人怎样记录生活，关注后可以私聊。', '看看別人怎樣記錄生活，關注後可以私聊。', 'See how others capture their days. Follow someone to start chatting.'],
  ['先看看大家怎样记录生活，登录后就能关注和私聊。', '先看看大家怎樣記錄生活，登入後就能關注和私聊。', 'See how people capture their days. Log in to follow and chat.'],
  ['看看全世界的人在聊什么，也可以匿名说一句心里话。', '看看全世界的人在聊甚麼，也可以匿名說一句心裏話。', 'See what everyone is talking about — or share something anonymously.'],
  ['看看大家在聊什么，登录后你也能说一句。', '看看大家在聊甚麼，登入後你也能說一句。', 'See what people are saying. Log in to join in.'],
  ['匿名星球人', '匿名星球人', 'Anonymous stargazer'],
  ['世界还很安静，来发第一帖吧。', '世界還很安靜，來發第一帖吧。', 'Quiet here. Be the first to post.'],
  ['关注的人还没在世界发帖，先去发现页关注几个朋友。', '關注的人還未在世界發帖，先去發現頁關注幾個朋友。', 'No posts from people you follow yet. Go find some friends.'],
  ['编辑主页', '編輯主頁', 'Edit profile'], ['编辑我的主页', '編輯我的主頁', 'Edit my profile'],
  ['保存主页', '儲存主頁', 'Save profile'], ['保存中…', '儲存中…', 'Saving…'],
  ['保存好了，去看看你的主页吧', '儲存好了，去看看你的主頁吧', 'Saved! Take a look at your profile.'],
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
  ['来 Ukkei 日常记录你的生活', '來 Ukkei 日常記錄你的生活', 'Start capturing your life on Ukkei Daily'],
  ['还没有公开记录，私密记录不会出现在这里。', '還沒有公開記錄，私密記錄不會出現在這裏。', 'Nothing public yet. Private moments stay private.'],
  ['这个人还没有写自我介绍，先看看他的记录和项目吧。', '這個人還沒有寫自我介紹，先看看他的記錄和項目吧。', 'No bio yet — take a look at their moments and projects.'],
  ['已拉黑，对方不能再关注你或给你发消息', '已封鎖，對方不能再關注你或給你發訊息', 'Blocked. They can no longer follow you or send you messages.'],
  ['已提交举报', '已提交舉報', 'Report submitted'],
  ['今天发生了什么小事？', '今天發生了甚麼小事？', 'What happened today?'],
  ['有什么想记住的瞬间？', '有甚麼想記住的瞬間？', 'Any moment worth remembering?'],
  ['让 AI 回忆', '讓 AI 回憶', 'Ask AI to remember'], ['回忆中…', '回憶中…', 'Thinking back…'],
  ['问问过去', '問問過去', 'Ask your past self'],
  ['已保存到你的时间线', '已儲存到你的時間線', 'Saved to your timeline'],
  ['先体验一下，登录后就会保存到你的时间线', '先體驗一下，登入後就會儲存到你的時間線', 'Just trying it out? Log in to save this to your timeline.'],
  ['示例', '示例', 'Example'], ['我的', '我的', 'Mine'], ['刚刚', '剛剛', 'Just now'],
  ['私密', '私密', 'Private'], ['公开', '公開', 'Public'], ['圈子可见', '圈子可見', 'Circle only'],
  ['新建圈子', '新建圈子', 'New circle'], ['进入', '進入', 'Open'], ['拉人', '邀請', 'Invite'],
  ['还没有圈子，建一个把最亲近的人拉进来。', '還沒有圈子，建一個把最親近的人拉進來。', 'No circles yet. Start one with the people closest to you.'],
  ['还没有会话，去发现页找人聊聊。', '還沒有對話，去發現頁找人聊聊。', 'No conversations yet. Find someone in Discover.'],
  ['还没有通知，去发现页认识新朋友吧。', '還沒有通知，去發現頁認識新朋友吧。', 'Nothing here yet. Go meet someone new in Discover.'],
  ['全部已读', '全部已讀', 'Mark all read'],
  ['关注、点赞、评论和私信都在这里。', '關注、讚好、評論和私訊都在這裏。', 'Follows, likes, comments and messages all show up here.'],
  ['登录后，这里就是你自己的主页和时间线。', '登入後，這裏就是你自己的主頁和時間線。', 'Log in to make this your own profile and timeline.'],
  ['去登录 / 注册', '去登入 / 註冊', 'Log in / Sign up'], ['去登录', '去登入', 'Log in'],
  ['登录后可以发帖、点赞、评论，', '登入後可以發帖、讚好、評論，', 'Log in to post, like and comment, '],
  ['登录后才能点赞', '登入後才能讚好', 'Log in to like'],
  ['登录后参与评论。', '登入後參與評論。', 'Log in to comment.'],
  ['照片记录快来了，先用文字记下这一刻吧', '相片記錄快來了，先用文字記下這一刻吧', 'Photos are coming soon — jot it down for now.'],
  ['网络好像断开了，请稍后再试', '網絡好像斷開了，請稍後再試', 'Looks like you are offline. Please try again.'],
  ['登录已过期，请重新登录', '登入已過期，請重新登入', 'Your session expired. Please log in again.'],
  ['Ukkei 日常 · 聊着聊着，生活就被记下来了', 'Ukkei 日常 · 聊着聊着，生活就被記下來了', 'Ukkei Daily · Chat, and life gets remembered'],

  ['把日子，', '把日子，', 'Turn everyday moments'],
  ['聊成回忆。', '聊成回憶。', 'into memories.'],
  ['聊成回忆', '聊成回憶', 'into memories'],
  ['不用写日记，不用填表单。像和朋友聊天一样说一句，AI 帮你整理成时间线、月度回忆和只属于你们的小圈子。',
   '不用寫日記，不用填表格。像和朋友聊天一樣說一句，AI 幫你整理成時間線、月度回憶和只屬於你們的小圈子。',
   'No journaling, no forms. Just chat like you would with a friend, and AI turns it into a timeline, monthly highlights and private circles.'],
  ['聊天即记录', '聊天即記錄', 'Just chat, we will keep it'],
  ['文字、照片、语音随手发，AI 自动提取人物、地点、心情和标签。',
   '文字、相片、語音隨手發，AI 自動提取人物、地點、心情和標籤。',
   'Drop in text, photos or voice notes — AI picks out the people, places, mood and tags.'],
  ['亲密小圈子', '親密小圈子', 'Your inner circles'],
  ['情侣、死党、家人各一个圈子，逐条选择分享，不做公开朋友圈。',
   '情侶、死黨、家人各一個圈子，逐條選擇分享，不做公開朋友圈。',
   'A circle for your partner, one for close friends, one for circle. Share moment by moment — never to a public feed.'],
  ['月度回忆册', '月度回憶冊', 'Monthly keepsake'],
  ['每月自动生成一本小册子，年底可以印成实体相册。',
   '每月自動生成一本小冊子，年底可以印成實體相冊。',
   'A keepsake book every month, ready to print as an album at the end of the year.'],
  ['默认私密', '預設私密', 'Private by default'],
  ['默认私密，分享逐条确认。没有公开动态，没有陌生人打扰。',
   '預設私密，分享逐條確認。沒有公開動態，沒有陌生人打擾。',
   'Everything starts private. You choose what to share — no public feed, no strangers.'],
  ['问一句“上次去西贡是什么时候”，从自己的生活里找答案。',
   '問一句「上次去西貢是甚麼時候」，從自己的生活裏找答案。',
   'Ask “when did I last go to Sai Kung?” and find the answer in your own life.'],
  ['今日小卡片', '今日小卡片', "Today's card"], ['你的时间线', '你的時間線', 'Your timeline'],
  ['条记录', '條記錄', 'records'], ['种心情', '種心情', 'moods'], ['个小圈子', '個小圈子', 'circles'],
  ['这是示例，登录后这里就是你自己的生活数字。', '這是示例，登入後這裏就是你自己的生活數字。', 'Sample numbers for now — log in to see yours.'],
  ['这是示例记录，', '這是示例記錄，', 'Example records — '],
  ['后开始记录你自己的生活。', '後開始記錄你自己的生活。', 'to start recording your life.'],
  ['这是示例圈子，', '這是示例圈子，', 'Example circles — '],
  ['后建你自己的小圈子。', '後建你自己的小圈子。', 'to build your own circle.'],
  ['这是示例对话，', '這是示例對話，', 'Example chats — '],
  ['后就能和朋友私聊。', '後就能和朋友私聊。', 'to chat with friends.'],
  ['登录', '登入', 'log in'],
  ['晚上好。今天有什么想聊的，或者想让我帮你记住的？',
   '晚上好。今天有甚麼想聊的，或者想讓我幫你記住的？',
   'Good evening. Want to chat, or is there something you would like me to remember?'],
  ['今天的心情怎么样？', '今天的心情怎麼樣？', 'How are you feeling today?'],
  ['和谁一起吃饭了？', '和誰一起吃飯了？', 'Who did you eat with?'],
  ['在线 · 会记得你说过的话', '在線 · 會記得你說過的話', 'Online · remembers your stories'],
  ['AI 防诈骗守护中', 'AI 防詐騙守護中', 'AI scam protection on'],
  ['128 条共同回忆', '128 條共同回憶', '128 shared memories'],
  ['本周新增 6 条', '本週新增 6 條', '6 new this week'],
  ['下一次聚会：周六', '下一次聚會：週六', 'Next meetup: Saturday'],
  ['家人圈 · 4 人', '家人圈 · 4 人', 'Circle circle · 4'],
  ['情侣圈 · 2 人', '情侶圈 · 2 人', 'Partner circle · 2'],
  ['朋友圈 · 5 人', '朋友圈 · 5 人', 'Friends circle · 5'],
  ['只有你', '只有你', 'Only you'], ['位成员', '位成員', 'members'],
  ['分享到', '分享到', 'Share to'], ['分享我的记录到这个圈子', '分享我的記錄到這個圈子', 'Share my record to this circle'],
  ['还没有记录，先在左边聊一句吧。', '還沒有記錄，先在左邊聊一句吧。', 'Nothing here yet — start by chatting on the left.'],
  ['回到全部记录', '回到全部記錄', 'Back to all records'],
  ['输入时即时过滤下面的记录；点「让 AI 回忆」，我会从你的记录里帮你找答案。',
   '輸入時即時過濾下面的記錄；點「讓 AI 回憶」，我會從你的記錄裏幫你找答案。',
   'Typing filters the moments below. Tap Ask AI and I will dig through your memories for answers.'],
  ['登录后 AI 才能从你的记录里找答案', '登入後 AI 才能從你的記錄裏找答案', 'Log in so AI can search your memories'],
  ['暂时没有其他用户，邀请朋友来记录生活吧。', '暫時沒有其他用戶，邀請朋友來記錄生活吧。', 'No one else here yet — invite friends to capture life together.'],
  ['这个标签下暂时没有人，换一个看看。', '這個標籤下暫時沒有人，換一個看看。', 'No one with this tag yet. Try another.'],
  ['还没有写一句话介绍', '還沒有寫一句話介紹', 'No headline yet'],
  ['还没有写自我介绍', '還沒有寫自我介紹', 'No bio yet'],
  ['还没有消息，说第一句吧。', '還沒有訊息，說第一句吧。', 'No messages yet — say hello.'],
  ['选一个会话开始聊天', '選一個對話開始聊天', 'Pick a chat to start'],
  ['新会话，打个招呼吧', '新對話，打個招呼吧', 'New chat — say hello'],
  ['陌生人未回复前最多先发 3 条，拉黑后双方不能再发，防骚扰。',
   '陌生人未回覆前最多先發 3 條，封鎖後雙方不能再發，防騷擾。',
   'You can send up to 3 messages before they reply. Blocking cuts off both sides.'],
  ['还没有评论，来抢沙发。', '還沒有評論，來搶沙發。', 'No comments yet. Be the first.'],
  ['还没有评论，来说第一句。', '還沒有評論，來說第一句。', 'No comments yet — say something.'],
  ['加载评论…', '載入評論…', 'Loading comments…'],
  ['举报这条帖子的原因：', '舉報這條帖子的原因：', 'Reason for reporting this post:'],
  ['举报原因：', '舉報原因：', 'Reason for reporting:'],
  ['删除这条帖子？', '刪除這條帖子？', 'Delete this post?'],
  ['删除这条记录？', '刪除這條記錄？', 'Delete this record?'],
  ['拉黑作者', '封鎖作者', 'Block author'],
  ['已提交举报，我们会处理', '已提交舉報，我們會處理', 'Report submitted, we will review it'],
  ['把记录改成公开就会出现在这里', '把記錄改成公開就會出現在這裏', 'Make a record public and it will show here'],
  ['保存后分享链接：', '儲存後分享連結：', 'Share link after saving:'],
  ['主页暂时打不开，请稍后再试', '主頁暫時打不開，請稍後再試', 'Profile unavailable, please retry'],
  ['查看项目 →', '查看項目 →', 'View project →'],
  ['技能标签', '技能標籤', 'Skill tags'],
  ['🌍 世界广场', '🌍 世界廣場', '🌍 World Plaza'],
  ['返回', '返回', 'Back'],

  ['说说今天吧，例如：下班和朋友吃了火锅…', '說說今天吧，例如：下班和朋友吃了火鍋…', 'How was your day? e.g. hotpot with friends after work…'],
  ['例如：上次去西贡吃了什么？', '例如：上次去西貢吃了甚麼？', 'e.g. what did we eat in Sai Kung last time?'],
  ['此刻想对世界说点什么？', '此刻想對世界說點甚麼？', 'Anything you want to share with the world?'],
  ['话题，如：夜晚', '話題，如：夜晚', 'Topic, e.g. night'],
  ['搜索帖子…', '搜尋帖子…', 'Search posts…'],
  ['写评论…', '寫評論…', 'Write a comment…'],
  ['友善地聊聊…', '友善地聊聊…', 'Chat kindly…'],
  ['新圈子名字，例如：我们的小日子', '新圈子名字，例如：我們的小日子', 'Circle name, e.g. Our little days'],
  ['输入对方用户 ID 拉进圈子', '輸入對方用戶 ID 拉進圈子', 'Enter their user ID to invite them'],
  ['6 位数字', '6 位數字', '6-digit code'],
  ['Java 后端开发 · 正在把 AI 做进真实产品', 'Java 後端開發 · 正在把 AI 做進真實產品', 'Java backend developer · bringing AI into real products'],
  ['给', '給', 'Message '], ['发消息…', '發訊息…', '…'],

  // 後端錯誤訊息
  ['请先获取验证码', '請先獲取驗證碼', 'Please get a code first'],
  ['验证码不正确', '驗證碼不正確', 'That code is not right'],
  ['验证码已过期，请重新获取', '驗證碼已過期，請重新獲取', 'Code expired, please get a new one'],
  ['尝试次数太多，请重新获取验证码', '嘗試次數太多，請重新獲取驗證碼', 'Too many tries, please get a new code'],
  ['发送太频繁，请 1 分钟后再试', '發送太頻繁，請 1 分鐘後再試', 'Too soon — please wait a minute'],
  ['今天发送次数已达上限，请明天再试', '今天發送次數已達上限，請明天再試', 'Daily limit reached, please try tomorrow'],
  ['郵箱已註冊', '郵箱已註冊', 'Email already registered'],
  ['郵箱或密碼不正確', '郵箱或密碼不正確', 'Email or password is incorrect'],
  ['用戶不存在', '用戶不存在', 'User not found'],
  ['用户不存在', '用戶不存在', 'User not found'],
  ['不能关注自己', '不能關注自己', 'You cannot follow yourself'],
  ['不能对自己操作', '不能對自己操作', 'You cannot do that to yourself'],
  ['不能给自己发消息', '不能給自己發訊息', 'You cannot message yourself'],
  ['不能举报自己的帖子', '不能舉報自己的帖子', 'You cannot report your own post'],
  ['对方已将你拉黑，无法关注', '對方已將你封鎖，無法關注', 'They have blocked you'],
  ['对方已将你拉黑，无法发送消息', '對方已將你封鎖，無法發送訊息', 'They have blocked you'],
  ['会话不存在', '對話不存在', 'Conversation not found'],
  ['无权查看这个会话', '無權查看這個對話', 'You cannot view this conversation'],
  ['帖子不存在', '帖子不存在', 'Post not found'],
  ['只能删自己的帖子', '只能刪自己的帖子', 'You can only delete your own posts'],
  ['记录不存在', '記錄不存在', 'Record not found'],
  ['只能删除自己的记录', '只能刪除自己的記錄', 'You can only delete your own records'],
  ['只能改自己的记录', '只能改自己的記錄', 'You can only edit your own records'],
  ['这条记录不公开', '這條記錄不公開', 'This record is not public'],
  ['分享到圈子要选圈子', '分享到圈子要選圈子', 'Pick a circle to share to'],
  ['这个人已经在圈子里了', '這個人已經在圈子裏了', 'They are already in this circle'],
  ['家庭不存在', '家庭不存在', 'Circle not found'],
  ['成员不属于该家庭', '成員不屬於該家庭', 'Member is not in this circle'],
  ['成员名字不能为空', '成員名字不能為空', 'Member name is required'],
  ['提醒不存在', '提醒不存在', 'Reminder not found'],
  ['告警不存在', '告警不存在', 'Alert not found'],
  ['发帖太频繁，1 分钟最多 3 帖，歇一歇再发', '發帖太頻繁，1 分鐘最多 3 帖，歇一歇再發', 'Posting too fast — up to 3 posts a minute'],
  ['AI 服務暫時不可用，請稍後再試', 'AI 服務暫時不可用，請稍後再試', 'AI is unavailable right now, please retry'],
  ['AI 暫時不可用，請稍後再試', 'AI 暫時不可用，請稍後再試', 'AI is unavailable right now, please retry'],
  ['AI 服務無回應', 'AI 服務無回應', 'AI did not respond'],
  ['請上傳截圖或者輸入訊息內容', '請上傳截圖或者輸入訊息內容', 'Upload a screenshot or paste the message'],
  ['讀取檔案失敗', '讀取檔案失敗', 'Could not read the file'],
  ['冇權限訪問呢個家庭', '沒有權限訪問這個家庭', 'No access to this circle'],
  ['获取验证码', '獲取驗證碼', 'Send code'],
  ['请先', '請先', 'Please first '],

  ['登录后参与评论。', '登入後參與評論。', 'Log in to join the conversation.'],
  ['举报帖子', '舉報帖子', 'Report post'],
  ['拉黑作者', '封鎖作者', 'Block author'],

  ['夜深了。', '夜深了。', 'It is late. '],
  ['早上好。', '早上好。', 'Good morning. '],
  ['上午好。', '上午好。', 'Good morning. '],
  ['中午好。', '中午好。', 'Good day. '],
  ['下午好。', '下午好。', 'Good afternoon. '],
  ['晚上好。', '晚上好。', 'Good evening. '],
  ['今天有什么想聊的，或者想让我帮你记住的？', '今天有甚麼想聊的，或者想讓我幫你記住的？', 'Want to chat, or is there something you would like me to remember?'],
  ['回复', '回覆', 'Reply'],
  ['世界动态', '世界動態', 'World activity'],
  ['发了帖子', '發了帖子', 'Posted'],
  ['评论了', '評論了', 'Commented'],
  ['帖子已经消失啦~', '帖子已經消失啦~', 'This post is gone~'],
  ['主页动态公开（别人能看到我发过和评论过的帖子）', '主頁動態公開（別人能看到我發過和評論過的帖子）', 'Show my activity (others can see my posts and comments)'],
  ['试试换个主题', '試試換個主題', 'Try a different theme'],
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
    // React 改了文字（如复制分享链接→链接已复制）时，当前值和上次译文对不上，
    // 说明是新原文，更新缓存，别拿旧原文翻译
    const prev = originals.get(node)
    if (!prev || (node.nodeValue !== prev.raw && node.nodeValue !== prev.out)) {
      originals.set(node, { raw: node.nodeValue, out: node.nodeValue })
    }
    const entry = originals.get(node)
    const raw = entry.raw
    const key = raw.trim()
    if (!key) continue
    if (!dict) { entry.out = raw; node.nodeValue = raw; continue }
    if (dict[key]) { entry.out = raw.replace(key, dict[key]); node.nodeValue = entry.out; continue }
    let out = raw
    for (const zh of Object.keys(dict).sort((a, b) => b.length - a.length)) {
      if (zh.length >= 2 && out.includes(zh)) out = out.split(zh).join(dict[zh])
    }
    entry.out = out
    node.nodeValue = out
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

const TITLES = { en: 'Ukkei Daily', 'zh-Hans': 'Ukkei 日常', 'zh-Hant': 'Ukkei 日常' }
export function applyLang(lang) {
  document.documentElement.lang = lang
  document.title = TITLES[lang] || 'Ukkei Daily'
  translateNode(document.body, lang)
}

export function watchLang() {
  let lang = getLang()
  applyLang(lang)
  const onLang = (e) => { lang = e.detail; applyLang(lang) }
  window.addEventListener('ukkei-lang', onLang)
  // MutationObserver 是微任务，React 渲染后、绘制前就跑，切换无闪烁。
  // 翻译时先 disconnect，免得自己的改动又触发一轮，死循环
  const obs = new MutationObserver(() => {
    obs.disconnect()
    try { applyLang(lang) } finally { observe() }
  })
  function observe() {
    obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'title'] })
  }
  observe()
  return () => { obs.disconnect(); window.removeEventListener('ukkei-lang', onLang) }
}
