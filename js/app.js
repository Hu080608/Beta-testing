/* ==========================================================
   app.js — 交互逻辑与初始化
   ========================================================== */
(function (global) {
  'use strict';

  var util = global.CW.util;
  var store = global.CW.store;
  var api = global.CW.api;
  var ui = global.CW.ui;
  var $ = util.$;
  var $$ = util.$$;

  var state = store.state;
  var selectedImage = null;

  /* ---------------- 列表加载 ---------------- */

  function currentQuery(page) {
    return {
      sort: state.filters.sort,
      category: state.filters.category,
      keyword: state.filters.keyword,
      page: page,
      pageSize: state.pageSize
    };
  }

  var feedSeq = 0;

  function reloadFeed() {
    var seq = ++feedSeq;
    state.loading = true;
    ui.setLoading(true);

    api.fetchPosts(currentQuery(1)).then(function (res) {
      if (seq !== feedSeq) return;
      state.loading = false;
      state.page = 1;
      state.view = res.items;
      state.hasMore = res.hasMore;
      state.total = res.total;

      ui.setLoading(false);
      ui.renderPosts(state.view);
      ui.updateResultCount(state.posts.length);
      ui.updateLoadMore(res.hasMore, res.items.length === 0);

      var empty = res.items.length === 0;
      ui.showEmpty(empty, {
        title: theEmptyTitle(),
        desc: theEmptyDesc()
      });
    });
  }

  function theEmptyTitle() {
    if (state.filters.keyword) return '没有找到相关的帖子';
    return '这个板块还很安静';
  }

  function theEmptyDesc() {
    if (state.filters.keyword) return '换个关键词试试，或者切换一下板块';
    return '还没有人来这里发帖，成为第一个吧～';
  }

  function loadMore() {
    if (!state.hasMore) return;

    var btn = $('#loadMoreBtn');
    if (btn) btn.textContent = '加载中…';

    var page = state.page + 1;

    api.fetchPosts(currentQuery(page)).then(function (res) {
      state.page = page;
      state.hasMore = res.hasMore;
      state.view = state.view.concat(res.items);

      if (btn) btn.textContent = '加载更多';
      ui.renderPosts(state.view);
      ui.updateLoadMore(res.hasMore, false);
    });
  }

  /* ---------------- 帖子交互 ---------------- */

  function closeAllMenus() {
    $$('.post-menu').forEach(function (m) { m.hidden = true; });
    $$('[data-action="menu"]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
  }

  function handleLike(id) {
    api.likePost(id).then(function () {
      ui.renderPosts(state.view);
    });
  }

  function toggleComments(id) {
    if (state.openComments[id]) {
      delete state.openComments[id];
    } else {
      state.openComments[id] = true;
    }
    ui.renderPosts(state.view);

    var input = document.querySelector('[data-comments="' + id + '"] .input');
    if (input) input.focus();
  }

  function handleDelete(id) {
    if (!global.confirm('确定要删除这条帖子吗？删除后不可恢复。')) return;
    api.deletePost(id).then(function () {
      ui.toast('帖子已删除', 'success');
      reloadFeed();
      ui.updateSideCounts();
      ui.renderHotList();
    });
  }

  function handleCommentSubmit(form) {
    var id = form.getAttribute('data-id');
    var input = form.querySelector('.input');
    var text = input ? input.value : '';
    if (!text.trim()) {
      ui.toast('评论内容不能为空', 'error');
      return;
    }
    var btn = form.querySelector('button[type="submit"]');
    if (btn) btn.disabled = true;

    api.addComment(id, {
      id: util.uid('c'),
      author: '我',
      avatar: '🦉',
      content: text,
      createdAt: Date.now()
    }).then(function () {
      if (btn) btn.disabled = false;
      ui.renderPosts(state.view);
      ui.toast('评论成功', 'success');
    });
  }

  /* ---------------- 发布 ---------------- */

  function resetComposer() {
    var content = $('#composerContent');
    if (content) content.value = '';
    var count = $('#charCount');
    if (count) count.textContent = '0';
    selectedImage = null;
    var preview = $('#composerPreview');
    if (preview) preview.hidden = true;
    var panel = $('#stickerPanel');
    if (panel) panel.hidden = true;
    var stickerBtn = $('#stickerBtn');
    if (stickerBtn) stickerBtn.setAttribute('aria-expanded', 'false');
  }

  function handlePublish() {
    var contentEl = $('#composerContent');
    var nickEl = $('#composerNickname');
    var catEl = $('#composerCategory');
    var content = contentEl.value;

    if (!content) {
      ui.toast('内容不能为空', 'error');
      contentEl.focus();
      return;
    }

    var payload = {
      author: (nickEl.value || '匿名同学').trim() || '匿名同学',
      avatar: '🦉',
      category: catEl.value,
      content: content,
      images: selectedImage ? [selectedImage] : []
    };

    api.createPost(payload).then(function () {
      state.filters.sort = 'latest';
      syncTabs();
      resetComposer();
      ui.toast('发布成功', 'success');
      reloadFeed();
      ui.updateSideCounts();
      ui.renderHotList();
    });
  }

  /* ---------------- 筛选与搜索 ---------------- */

  function syncTabs() {
    $$('#sortTabs .tab').forEach(function (tab) {
      var on = tab.getAttribute('data-sort') === state.filters.sort;
      tab.classList.toggle('is-active', on);
      tab.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function syncSideNav() {
    $$('#sideNav .side-item').forEach(function (item) {
      item.classList.toggle('is-active', item.getAttribute('data-category') === state.filters.category);
    });
  }

  function runSearch(keyword) {
    state.filters.keyword = keyword;
    reloadFeed();
  }

  /* ---------------- 初始化 ---------------- */

  function bindEvents() {
    // 排序
    $('#sortTabs').addEventListener('click', function (e) {
      var tab = e.target.closest('.tab');
      if (!tab) return;
      state.filters.sort = tab.getAttribute('data-sort');
      syncTabs();
      reloadFeed();
    });

    // 板块
    $('#sideNav').addEventListener('click', function (e) {
      var item = e.target.closest('.side-item');
      if (!item) return;
      e.preventDefault();
      state.filters.category = item.getAttribute('data-category');
      syncSideNav();
      reloadFeed();
    });

    // 搜索输入
    $('#search').addEventListener('input', function (e) {
      var value = e.target.value;
      $('#searchClear').hidden = !value;
      runSearch(value);
    });

    $('#searchClear').addEventListener('click', function () {
      var input = $('#search');
      input.value = '';
      $('#searchClear').hidden = true;
      input.focus();
    });

    // 发布
    $('#publishBtn').addEventListener('click', handlePublish);

    $('#openComposerBtn').addEventListener('click', function () {
      var box = $('#composer');
      if (box) box.scrollIntoView({ behavior: 'smooth', block: 'center' });
      var content = $('#composerContent');
      if (content) content.focus({ preventScroll: true });
    });

    // 字数统计
    $('#composerContent').addEventListener('input', function (e) {
      var len = e.target.value.length;
      var counter = $('.char-count');
      $('#charCount').textContent = String(len);
      if (len > 200) {
        counter.classList.add('is-over');
      } else {
        counter.classList.remove('is-over');
      }
    });

    // 贴纸面板
    var stickerGrid = $('#stickerGrid');
    stickerGrid.innerHTML = global.CW_SEED.stickers.map(function (src, i) {
      return '<button type="button" class="sticker-item" data-src="' + src + '" aria-label="配图 ' + (i + 1) + '">' +
               '<img src="' + src + '" alt="">' +
             '</button>';
    }).join('');

    $('#stickerBtn').addEventListener('click', function () {
      var panel = $('#stickerPanel');
      var open = panel.hidden;
      panel.hidden = !open;
      this.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    stickerGrid.addEventListener('click', function (e) {
      var item = e.target.closest('.sticker-item');
      if (!item) return;
      selectedImage = item.getAttribute('data-src');
      $$('.sticker-item').forEach(function (n) { n.classList.remove('is-selected'); });
      item.classList.add('is-selected');
      $('#composerPreviewImg').src = selectedImage;
      $('#composerPreview').hidden = false;
      $('#stickerPanel').hidden = true;
      $('#stickerBtn').setAttribute('aria-expanded', 'false');
    });

    $('#previewRemove').addEventListener('click', function () {
      selectedImage = null;
      $('#composerPreview').hidden = true;
      $$('.sticker-item').forEach(function (n) { n.classList.remove('is-selected'); });
    });

    // 列表事件委托
    $('#postList').addEventListener('click', onListClick);
    $('#postList').addEventListener('submit', function (e) {
      var form = e.target.closest('.comment-form');
      if (!form) return;
      e.preventDefault();
      handleCommentSubmit(form);
      form.reset();
    });

    // 热榜
    $('#hotList').addEventListener('click', function (e) {
      var item = e.target.closest('.hot-item');
      if (!item) return;
      var id = item.getAttribute('data-id');
      var inView = document.querySelector('.post-card[data-id="' + id + '"]');
      if (inView) {
        inView.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        ui.toast('这条帖子不在当前列表里');
      }
    });

    // ESC 收起菜单
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeAllMenus();
    });

    document.addEventListener('click', function (e) {
      if (!e.target.closest('.post-more')) closeAllMenus();
    });
  }

  function onListClick(e) {
    var card = e.target.closest('.post-card');
    var actionEl = e.target.closest('[data-action]');
    if (!card || !actionEl) return;

    var id = card.getAttribute('data-id');
    var action = actionEl.getAttribute('data-action');

    if (action === 'like') {
      handleLike(id);
    } else if (action === 'comment') {
      toggleComments(id);
    } else if (action === 'share') {
      ui.toast('分享链接已复制（演示）');
    } else if (action === 'menu') {
      var menu = card.querySelector('.post-menu');
      var willOpen = menu.hidden;
      closeAllMenus();
      menu.hidden = !willOpen;
      actionEl.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      if (willOpen) e.stopPropagation();
    } else if (action === 'delete') {
      closeAllMenus();
      handleDelete(id);
    } else if (action === 'copy') {
      closeAllMenus();
      ui.toast('链接已复制（演示）');
    } else if (action === 'report') {
      closeAllMenus();
      ui.toast('已收到举报，我们会尽快处理');
    }
  }

  function init() {
    store.load();
    bindEvents();
    syncTabs();
    syncSideNav();
    ui.updateSideCounts();
    ui.renderHotList();
    reloadFeed();
  }

  global.CW = global.CW || {};
  global.CW.app = {
    reloadFeed: reloadFeed,
    loadMore: loadMore,
    handlePublish: handlePublish
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
