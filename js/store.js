/* ==========================================================
   store.js — 全局状态 + localStorage 持久化
   ========================================================== */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'campuswall:posts:v1';
  var PAGE_SIZE = 6;

  var state = {
    // 全量数据源（写入 localStorage）
    posts: [],
    // 当前已加载到列表里的数据（仅内存）
    view: [],
    // 当前用户点过赞的帖子 id
    liked: {},
    // 展开了评论区的帖子 id
    openComments: {},
    filters: {
      sort: 'latest',
      category: 'all',
      keyword: ''
    },
    page: 1,
    pageSize: PAGE_SIZE,
    hasMore: false,
    total: 0,
    loading: false
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function load() {
    var raw = null;
    try {
      raw = global.localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      raw = null;
    }

    if (raw) {
      try {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) {
          state.posts = parsed;
          return;
        }
      } catch (e) {
        /* 数据损坏则回落到种子数据 */
      }
    }

    state.posts = clone(global.CW_SEED.posts);
    save();
  }

  function save() {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.posts));
    } catch (e) {
      /* 配额满等情况静默失败 */
    }
  }

  function resetAll() {
    try {
      global.localStorage.removeItem(STORAGE_KEY);
    } catch (e) { /* ignore */ }
    state.posts = clone(global.CW_SEED.posts);
    state.view = [];
    state.liked = {};
    state.openComments = {};
    state.page = 1;
    save();
  }

  function findPost(id) {
    for (var i = 0; i < state.posts.length; i++) {
      if (state.posts[i].id === id) return state.posts[i];
    }
    return null;
  }

  function findInView(id) {
    for (var i = 0; i < state.view.length; i++) {
      if (state.view[i].id === id) return state.view[i];
    }
    return null;
  }

  function isLiked(id) {
    return state.liked[id] === true;
  }

  function toggleLike(id) {
    var post = findPost(id);
    if (!post) return null;
    if (isLiked(id)) {
      delete state.liked[id];
      post.likes += 1;
    } else {
      state.liked[id] = true;
      post.likes += 1;
    }
    save();
    return post;
  }

  function addPost(payload) {
    var post = {
      id: 'p_' + Date.now().toString(36),
      author: payload.author,
      avatar: payload.avatar,
      category: payload.category,
      content: payload.content,
      images: payload.images || [],
      likes: 0,
      comments: [],
      createdAt: Date.now(),
      mine: true
    };
    state.posts.unshift(post);
    save();
    return post;
  }

  function removePost(id) {
    for (var i = 0; i < state.posts.length; i++) {
      if (state.posts[i].id === id) {
        state.posts.splice(i, 1);
        break;
      }
    }
    for (var j = state.view.length - 1; j >= 0; j--) {
      if (state.view[j].id === id) state.view.splice(j, 1);
    }
  }

  function addComment(id, comment) {
    var post = findPost(id);
    if (!post) return null;
    post.comments.push(comment);
    save();
    return comment;
  }

  function countByCategory() {
    var counts = { all: state.posts.length };
    state.posts.forEach(function (p) {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return counts;
  }

  global.CW = global.CW || {};
  global.CW.store = {
    STORAGE_KEY: STORAGE_KEY,
    state: state,
    load: load,
    save: save,
    resetAll: resetAll,
    findPost: findPost,
    findInView: findInView,
    isLiked: isLiked,
    toggleLike: toggleLike,
    addPost: addPost,
    removePost: removePost,
    addComment: addComment,
    countByCategory: countByCategory
  };
})(window);
