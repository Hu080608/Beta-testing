/* ==========================================================
   ui.js — 视图层：模板拼装与渲染
   ========================================================== */
(function (global) {
  'use strict';

  var util = global.CW.util;
  var store = global.CW.store;
  var $ = util.$;

  var AVATAR_BG = ['#eef2ff', '#fef3c7', '#e0f2fe', '#d1fae5', '#ffe4e6', '#ede9fe'];

  function avatarBg(seed) {
    var h = 0;
    var s = String(seed || '');
    for (var i = 0; i < s.length; i++) {
      h = (h * 31 + s.charCodeAt(i)) | 0;
    }
    return AVATAR_BG[Math.abs(h) % AVATAR_BG.length];
  }

  /* ---------------- 片段模板 ---------------- */

  function imagesHTML(post) {
    if (!post.images || !post.images.length) return '';
    var cls = post.images.length === 1 ? 'post-images single' : 'post-images';
    var inner = post.images.map(function (src, i) {
      return '<img class="post-image" src="' + src + '" alt="帖子配图 ' + (i + 1) + '">';
    }).join('');
    return '<div class="' + cls + '">' + inner + '</div>';
  }

  function commentHTML(c) {
    return '' +
      '<div class="comment">' +
        '<div class="avatar" style="background:' + avatarBg(c.author) + '">' + (c.avatar || '🙂') + '</div>' +
        '<div class="comment-main">' +
          '<div class="comment-head">' +
            '<span class="comment-author">' + c.author + '</span>' +
            '<time class="comment-time" data-ts="' + c.createdAt + '" title="' +
              util.formatAbsolute(c.createdAt) + '">' + util.formatRelative(c.createdAt) + '</time>' +
          '</div>' +
          '<div class="comment-text">' + c.content + '</div>' +
        '</div>' +
      '</div>';
  }

  function commentsHTML(post) {
    if (!store.state.openComments[post.id]) return '';
    var body = post.comments.length
      ? post.comments.map(commentHTML).join('')
      : '<p class="comment-empty">还没有评论，来说两句吧～</p>';

    return '' +
      '<section class="comments" data-comments="' + post.id + '">' +
        '<div class="comment-list">' + body + '</div>' +
        '<form class="comment-form" data-id="' + post.id + '">' +
          '<input class="input" type="text" maxlength="200" placeholder="友善发言，说点什么…" aria-label="评论内容">' +
          '<button class="btn btn-primary" type="submit">发送</button>' +
        '</form>' +
      '</section>';
  }

  function postCardHTML(post) {
    var cat = util.categoryInfo(post.category);
    var liked = store.isLiked(post.id);
    var commentLabel = post.comments.length ? String(post.comments.length) : '评论';

    return '' +
      '<article class="card post-card" data-id="' + post.id + '">' +
        '<header class="post-head">' +
          '<div class="avatar" style="background:' + avatarBg(post.author) + '">' + (post.avatar || '🙂') + '</div>' +
          '<div class="post-meta">' +
            '<div class="post-author">' + post.author + '</div>' +
            '<div class="post-sub">' +
              '<a class="tag tag-' + post.category + '" href="#">' + cat.emoji + ' ' + cat.label + '</a>' +
              '<time class="post-time" data-ts="' + post.createdAt + '" title="' +
                util.formatAbsolute(post.createdAt) + '">' + util.formatRelative(post.createdAt) + '</time>' +
              '<span class="post-abs">' + util.formatAbsoluteShort(post.createdAt) + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="post-more">' +
            '<button type="button" class="icon-btn" data-action="menu" aria-label="更多操作" ' +
              'aria-expanded="false">⋯</button>' +
            '<div class="post-menu" hidden>' +
              '<button type="button" data-action="delete">删除</button>' +
              '<button type="button" data-action="copy">复制链接</button>' +
              '<button type="button" data-action="report">举报</button>' +
            '</div>' +
          '</div>' +
        '</header>' +
        '<div class="post-body">' +
          '<p class="post-content">' + post.content + '</p>' +
          imagesHTML(post) +
        '</div>' +
        '<footer class="post-actions">' +
          '<div class="action like-btn' + (liked ? ' is-liked' : '') + '" data-action="like">' +
            '<span class="action-icon">' + (liked ? '❤️' : '🤍') + '</span>' +
            '<span class="like-count">' + post.likes + '</span>' +
          '</div>' +
          '<div class="action" data-action="comment">💬 ' + commentLabel + '</div>' +
          '<div class="action" data-action="share">↗ 分享</div>' +
        '</footer>' +
        commentsHTML(post) +
      '</article>';
  }

  /* ---------------- 渲染入口 ---------------- */

  function renderPosts(list) {
    var container = $('#postList');
    if (!container) return;
    container.innerHTML = list.map(postCardHTML).join('');

    startTimeTickers();
    bindLoadMoreTriggers();
  }

  var tickerId = null;

  /** 用一个全局定时器批量刷新卡片上的相对时间 */
  function startTimeTickers() {
    if (tickerId) return;
    tickerId = setInterval(function () {
      var nodes = document.querySelectorAll('.post-time');
      for (var i = 0; i < nodes.length; i++) {
        var el = nodes[i];
        el.textContent = util.formatRelative(Number(el.getAttribute('data-ts')));
      }
    }, 1000);
  }

  function bindLoadMoreTriggers() {
    var btn = $('#loadMoreBtn');
    if (btn) {
      btn.addEventListener('click', function () {
        global.CW.app.loadMore();
      });
    }
    window.addEventListener('scroll', function () {
      var reachBottom = window.innerHeight + window.pageYOffset >= document.body.offsetHeight - 160;
      if (reachBottom) {
        global.CW.app.loadMore();
      }
    });
  }

  function updateResultCount(total) {
    var el = $('#resultCount');
    if (el) el.textContent = '共 ' + total + ' 条';
  }

  function updateSideCounts() {
    var counts = store.countByCategory();
    var nodes = document.querySelectorAll('[data-count]');
    for (var i = 0; i < nodes.length; i++) {
      var key = nodes[i].getAttribute('data-count');
      nodes[i].textContent = counts[key] || 0;
    }
  }

  function renderHotList() {
    var box = $('#hotList');
    if (!box) return;
    var top = store.state.posts.slice().sort(function (a, b) {
      return (b.likes + b.comments.length * 2) - (a.likes + a.comments.length * 2);
    }).slice(0, 5);

    box.innerHTML = top.map(function (p, i) {
      return '<li class="hot-item" data-id="' + p.id + '">' +
               '<span class="hot-rank">' + (i + 1) + '</span>' +
               '<button type="button" class="hot-text">' + p.content + '</button>' +
             '</li>';
    }).join('');
  }

  function setLoading(on) {
    var sk = $('#skeleton');
    var list = $('#postList');
    if (sk) sk.hidden = !on;
    if (list) list.hidden = on;
  }

  function showEmpty(on, message) {
    var box = $('#emptyState');
    if (!box) return;
    box.hidden = !on;
    if (on && message) {
      var t = box.querySelector('.empty-title');
      var d = box.querySelector('.empty-desc');
      if (t) t.textContent = message.title;
      if (d) d.textContent = message.desc;
    }
  }

  function updateLoadMore(hasMore, isEmpty) {
    var wrap = $('#loadMoreWrap');
    var btn = $('#loadMoreBtn');
    var end = $('#listEnd');
    if (!wrap) return;
    wrap.hidden = isEmpty;
    if (btn) btn.hidden = !hasMore;
    if (end) end.hidden = hasMore;
  }

  function toast(message, type) {
    var box = $('#toastContainer');
    if (!box) return;
    var el = document.createElement('div');
    el.className = 'toast' + (type ? ' is-' + type : '');
    el.textContent = message;
    box.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 2200);
  }

  global.CW = global.CW || {};
  global.CW.ui = {
    avatarBg: avatarBg,
    postCardHTML: postCardHTML,
    renderPosts: renderPosts,
    updateResultCount: updateResultCount,
    updateSideCounts: updateSideCounts,
    renderHotList: renderHotList,
    setLoading: setLoading,
    showEmpty: showEmpty,
    updateLoadMore: updateLoadMore,
    toast: toast
  };
})(window);
