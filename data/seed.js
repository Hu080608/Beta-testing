/* ==========================================================
   seed.js — 首次访问时注入的模拟数据（无后端，纯前端演示）
   ========================================================== */
(function () {
  'use strict';

  /**
   * 生成一张渐变占位图（内联 SVG，避免任何外网请求）
   */
  function poster(text, from, to) {
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420">' +
        '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="' + from + '"/>' +
          '<stop offset="1" stop-color="' + to + '"/>' +
        '</linearGradient></defs>' +
        '<rect width="640" height="420" fill="url(#g)"/>' +
        '<circle cx="520" cy="80" r="120" fill="rgba(255,255,255,.10)"/>' +
        '<circle cx="90" cy="360" r="90" fill="rgba(255,255,255,.08)"/>' +
        '<text x="320" y="222" font-size="38" font-family="PingFang SC,Microsoft YaHei,sans-serif" ' +
          'fill="rgba(255,255,255,.94)" text-anchor="middle">' + text + '</text>' +
      '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function emojiTile(emoji, from, to) {
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="240">' +
        '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="' + from + '"/>' +
          '<stop offset="1" stop-color="' + to + '"/>' +
        '</linearGradient></defs>' +
        '<rect width="320" height="240" fill="url(#g)"/>' +
        '<text x="160" y="150" font-size="88" text-anchor="middle">' + emoji + '</text>' +
      '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  var MIN = 60 * 1000;
  var now = Date.now();

  window.CW_SEED = {
    categories: [
      { key: 'all',        label: '全部',     emoji: '🌐' },
      { key: 'confession', label: '表白墙',   emoji: '💌' },
      { key: 'market',     label: '二手集市', emoji: '🛒' },
      { key: 'help',       label: '求助问答', emoji: '🙋' },
      { key: 'lost',       label: '失物招领', emoji: '🔍' },
      { key: 'rant',       label: '校园吐槽', emoji: '💬' },
      { key: 'event',      label: '活动公告', emoji: '🎉' }
    ],

    stickers: [
      poster('图书馆 · 傍晚', '#6366f1', '#8b5cf6'),
      poster('操场 · 落日',   '#f97316', '#f43f5e'),
      poster('食堂 · 夜宵',   '#0ea5e9', '#22d3ee'),
      poster('二教 · 走廊',   '#10b981', '#84cc16'),
      poster('宿舍楼 · 夜景', '#8b5cf6', '#ec4899'),
      poster('南门 · 银杏',   '#f59e0b', '#eab308')
    ],

    posts: [
      {
        id: 'p_1001',
        author: '匿名同学',
        avatar: '🦊',
        category: 'confession',
        content: '想问一下图书馆三楼靠窗那个每天下午都穿浅蓝色卫衣的同学，你是不是也在准备考研呀？每次路过都不敢打招呼，只敢在这里匿名问一句。',
        images: [],
        likes: 42,
        comments: [
          { id: 'c_1', author: '路过的同学', avatar: '🐼', content: '冲冲冲，勇敢一点！', createdAt: now - 26 * MIN },
          { id: 'c_2', author: '匿名同学', avatar: '🐧', content: '建议直接去问，别错过了。', createdAt: now - 18 * MIN }
        ],
        createdAt: now - 52 * MIN
      },
      {
        id: 'p_1002',
        author: '耳机转卖小哥',
        avatar: '🎧',
        category: 'market',
        content: '出闲置索尼 WH-1000XM4 头戴降噪耳机，9 成新，配件齐全，包装盒还在。价格 600，可小刀。三教或东门自提都行，可以先试听。',
        images: [poster('WH-1000XM4', '#334155', '#0f172a')],
        likes: 18,
        comments: [
          { id: 'c_3', author: '想买耳机的', avatar: '🐨', content: '500 出吗？', createdAt: now - 40 * MIN }
        ],
        createdAt: now - 95 * MIN
      },
      {
        id: 'p_1003',
        author: '热化了',
        avatar: '🥵',
        category: 'help',
        content: '有没有同学知道二教 305 的空调为什么一直不制冷？今天上午上了两节课，全班都快熟了，有没有渠道可以报修呀。',
        images: [],
        likes: 66,
        comments: [
          { id: 'c_4', author: '后勤小助手', avatar: '🛠', content: '可以打后勤服务中心电话 8888 报修，一般当天就会来人。', createdAt: now - 70 * MIN },
          { id: 'c_5', author: '同班同学', avatar: '🐸', content: '确认，305 那台确实坏了，我们一起报修吧。', createdAt: now - 63 * MIN }
        ],
        createdAt: now - 130 * MIN
      },
      {
        id: 'p_1004',
        author: '捡到卡的人',
        avatar: '🦉',
        category: 'lost',
        content: '在操场东侧看台捡到一张校园卡，姓氏是「林」，学号尾号 27。已经交到体育馆一楼的失物招领处了，失主可以去取。',
        images: [],
        likes: 31,
        comments: [],
        createdAt: now - 180 * MIN
      },
      {
        id: 'p_1005',
        author: '干饭人',
        avatar: '🍚',
        category: 'rant',
        content: '食堂三楼那位阿姨打菜的手真的很抖，两块钱的红烧肉只有三片，我怀疑她在做物理实验，测试自由落体。',
        images: [poster('食堂三楼', '#dc2626', '#f97316')],
        likes: 128,
        comments: [
          { id: 'c_6', author: '同感', avatar: '🥲', content: '哈哈哈哈哈哈哈过于真实', createdAt: now - 200 * MIN }
        ],
        createdAt: now - 240 * MIN
      },
      {
        id: 'p_1006',
        author: '社团联合会',
        avatar: '🎉',
        category: 'event',
        content: '本周六下午三点，大学生活动中心一楼大厅举办社团招新，共有 32 个社团参加，现场还有小礼品，欢迎各位同学来玩！',
        images: [poster('社团招新 · 周六见', '#7c3aed', '#2563eb')],
        likes: 54,
        comments: [],
        createdAt: now - 320 * MIN
      },
      {
        id: 'p_1007',
        author: '化学系小透明',
        avatar: '🧪',
        category: 'confession',
        content: '化学系的同学，你的实验报告好像落在阶梯教室 302 了，我帮你收好放在讲台抽屉里，记得去拿哦。',
        images: [],
        likes: 12,
        comments: [],
        createdAt: now - 400 * MIN
      },
      {
        id: 'p_1008',
        author: '考研上岸中',
        avatar: '📚',
        category: 'market',
        content: '转让考研英语全套资料，含近十年真题、阅读 100 篇和本人的手写笔记，打包 100 元。笔记很详细，适合基础一般想冲 70+ 的同学。',
        images: [poster('考研英语全套', '#0f766e', '#0d9488')],
        likes: 27,
        comments: [
          { id: 'c_7', author: '大二学弟', avatar: '🐣', content: '笔记可以单独出吗？', createdAt: now - 380 * MIN }
        ],
        createdAt: now - 470 * MIN
      },
      {
        id: 'p_1009',
        author: '自习室难民',
        avatar: '🥱',
        category: 'help',
        content: '求推荐一个靠谱的考研自习室，最好在校内或者学校附近，安静一点、能坐一整天的那种，价格别太离谱。',
        images: [],
        likes: 9,
        comments: [],
        createdAt: now - 540 * MIN
      },
      {
        id: 'p_1010',
        author: '选课受害者',
        avatar: '💢',
        category: 'rant',
        content: '为什么每次选课系统都会在最后一秒崩溃？抢了三轮，一门都没抢到，我怀疑这系统是用 IE6 写的。',
        images: [],
        likes: 203,
        comments: [
          { id: 'c_8', author: '同样受害', avatar: '😭', content: '我抢到了，然后又崩了，白抢。', createdAt: now - 600 * MIN }
        ],
        createdAt: now - 660 * MIN
      },
      {
        id: 'p_1011',
        author: '保温杯失主',
        avatar: '🫖',
        category: 'lost',
        content: '丢失一个黑色保温杯，杯身上贴了一只小猫贴纸，杯底有刻名字的缩写。最后一次见到是在体育馆二楼，捡到的同学麻烦联系我，谢谢！',
        images: [],
        likes: 7,
        comments: [],
        createdAt: now - 720 * MIN
      },
      {
        id: 'p_1012',
        author: '电影社',
        avatar: '🎬',
        category: 'event',
        content: '周末露天电影《海上钢琴师》，晚上七点半在操场草坪放映，自带小板凳和外套，现场提供热水，欢迎带朋友一起来。',
        images: [poster('露天电影 · 海上钢琴师', '#1e293b', '#4c1d95')],
        likes: 88,
        comments: [
          { id: 'c_9', author: '文艺青年', avatar: '🎹', content: '这片子我能看十遍。', createdAt: now - 700 * MIN }
        ],
        createdAt: now - 800 * MIN
      },
      {
        id: 'p_1013',
        author: '不会修车',
        avatar: '🚲',
        category: 'help',
        content: '请问有同学会修自行车吗？后轮一直有异响，骑起来咯噔咯噔的，可能是轴承的问题，有偿请教。',
        images: [],
        likes: 5,
        comments: [],
        createdAt: now - 900 * MIN
      },
      {
        id: 'p_1014',
        author: '搬宿舍中',
        avatar: '📦',
        category: 'market',
        content: '出一台九成新的护眼台灯，三档调光，原价 129，现在 20 元出，三教楼下自提。宿舍还有几本大学物理教材，可以一起送。',
        images: [poster('护眼台灯 · 20 元', '#f59e0b', '#fbbf24')],
        likes: 14,
        comments: [],
        createdAt: now - 1000 * MIN
      },
      {
        id: 'p_1015',
        author: '夜跑选手',
        avatar: '🏃',
        category: 'confession',
        content: '每天晚上九点操场夜跑的那位女生，你跑步的节奏特别稳，我跟着你的配速跑了三圈，谢谢你让我坚持了下来。',
        images: [],
        likes: 37,
        comments: [],
        createdAt: now - 1150 * MIN
      },
      {
        id: 'p_1016',
        author: '图书馆常客',
        avatar: '📖',
        category: 'help',
        content: '想问问图书馆四楼的研讨间怎么预约？在系统里找不到入口，想约一个四人小间做小组作业。',
        images: [],
        likes: 11,
        comments: [],
        createdAt: now - 1300 * MIN
      },
      {
        id: 'p_1017',
        author: '摄影社',
        avatar: '📷',
        category: 'event',
        content: '秋季校园摄影比赛开始征稿啦，主题「我眼中的校园」，10 月 20 日截止，奖品丰厚，欢迎投稿。',
        images: [poster('校园摄影比赛', '#be123c', '#7c3aed')],
        likes: 49,
        comments: [],
        createdAt: now - 1450 * MIN
      },
      {
        id: 'p_1018',
        author: '被吵醒的人',
        avatar: '😴',
        category: 'rant',
        content: '六号楼四层某宿舍，凌晨一点还在放音乐，声音穿过走廊特别清楚，麻烦考虑一下要早起上课的人，谢谢。',
        images: [],
        likes: 76,
        comments: [],
        createdAt: now - 1600 * MIN
      }
    ]
  };
})();
