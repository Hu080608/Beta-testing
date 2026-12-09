# 校园墙 · CampusWall

一个纯前端的校园信息分享社区 Demo：发帖、浏览、点赞、评论、搜索、板块筛选、分页加载，全部在浏览器本地完成，不依赖任何后端服务。

> 这是一个用于产品演示的仿真项目，所有数据均为模拟数据，仅保存在当前标签页的 `sessionStorage` 中，
> 不会上传到任何服务器；**新开一个标签页就是全新的初始数据**，多个人同时体验互不干扰。

---

## 功能一览

| 模块 | 说明 |
|---|---|
| 发帖 | 支持昵称、分类、正文（500 字）、配图（内置图库），发布后立即插入列表 |
| 信息流 | 支持「最新 / 热门」两种排序，分页加载（每页 4 条，滚动到底自动加载 + 手动按钮） |
| 板块筛选 | 全部 / 表白墙 / 二手集市 / 求助问答 / 失物招领 / 校园吐槽 / 活动公告 |
| 搜索 | 按正文、作者、板块名关键词实时检索（带防抖） |
| 互动 | 点赞、评论（展开式评论区）、分享、举报、删除自己的帖子 |
| 状态 | 加载骨架屏、空状态、Toast 提示、相对时间自动刷新 |
| 响应式 | 桌面三栏、平板两栏、移动端单栏 |

## 技术栈

- 原生 HTML + CSS + JavaScript（ES5 语法，无构建步骤、无第三方依赖）
- 模拟接口：`Promise` + `setTimeout`，不同查询有不同的模拟耗时
- 数据持久化：`sessionStorage`（键名 `campuswall:posts:v2`）——**每个标签页独立，关掉浏览器即自动恢复初始数据**
- 所有图片均为内联 SVG（data URI），**不发起任何外部网络请求**

## 目录结构

```
campuswall/
├── index.html            # 页面骨架
├── css/
│   ├── base.css          # 设计变量、重置、排版、通用组件
│   ├── layout.css        # 顶栏、三栏骨架、响应式断点
│   └── components.css    # 发布框、卡片、评论、骨架屏、Toast
├── js/
│   ├── util.js           # 工具函数（时间格式化、防抖、DOM 选择器）
│   ├── store.js          # 全局状态与 localStorage 持久化
│   ├── api.js            # 模拟后端接口
│   ├── ui.js             # 视图层渲染
│   └── app.js            # 事件绑定与初始化
└── data/
    └── seed.js           # 首次访问时注入的模拟数据（18 条帖子 + 内置图库）
```

## 本地运行

**方式一：直接打开**

双击 `index.html` 即可。所有资源均为相对路径，无需服务器。

**方式二：本地静态服务器（推荐）**

```bash
# Python 3
python -m http.server 8080

# 或 Node.js
npx serve .
```

然后访问 <http://localhost:8080>。

## 部署到 GitHub Pages

1. 新建一个 GitHub 仓库（例如 `campus-wall`），把本目录下的所有文件推送到 `main` 分支根目录：

   ```bash
   git init
   git add .
   git commit -m "init: campus wall"
   git branch -M main
   git remote add origin https://github.com/<你的用户名>/campus-wall.git
   git push -u origin main
   ```

2. 打开仓库的 **Settings → Pages**；
3. **Source** 选择 `Deploy from a branch`，**Branch** 选择 `main` / `root`，点击 Save；
4. 等待 1–2 分钟，访问 `https://<你的用户名>.github.io/campus-wall/`。

> 项目全部使用相对路径（`css/`、`js/`、`data/`），放在仓库根目录或子目录下都能正常访问，无需额外配置。
> 建议在根目录添加一个空的 `.nojekyll` 文件，跳过 Jekyll 构建。

## 数据与重置

| 场景 | 数据行为 |
|---|---|
| 刷新页面（F5） | **保留**当前标签页的数据（发帖、点赞、删除都会保留） |
| 关掉标签页 / 重新打开网址 | **自动回到初始的 18 条数据** |
| 换一个人、换台设备、换浏览器 | 完全独立，互不影响 |
| 同一标签页内想立刻重置 | 控制台执行 `sessionStorage.clear(); location.reload();` |

> 因为用的是 `sessionStorage`，多人同时体验同一个线上地址时，每个人的数据天然隔离，**不需要手动清缓存**。

## 浏览器支持

Chrome / Edge / Safari / Firefox 最近两个大版本，以及 iOS Safari 15+、Android Chrome 100+。

## 说明

- 本项目为纯前端演示，不存在真实服务器，所有"接口请求"均为本地模拟。
- 帖子内容仅保存在当前标签页中，换设备、换标签页或关闭浏览器后不会同步。
- 项目中的昵称、头像、内容均为虚构，与任何真实个人无关。
