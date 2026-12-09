/* ==========================================================
   api.js — 模拟后端接口（setTimeout + Promise，无真实网络）
   ========================================================== */
(function (global) {
  'use strict';

  var store = global.CW.store;
  var util = global.CW.util;

  /**
   * 各接口的模拟耗时。
   * "热门" 需要聚合点赞与评论数，服务端耗时明显更长，这是有意的真实模拟。
   */
  var LATENCY = {
    list: 280,
    listHotExtra: 1600,
    keywordPerChar: 40,
    create: 900,
    like: 260,
    comment: 320,
    remove: 320
  };

  function respond(ms, producer) {
    return new Promise(function (resolve) {
      setTimeout(function () {
        resolve(producer());
      }, ms);
    });
  }

  function listDelay(options) {
    var opts = options || {};
    var ms = LATENCY.list;
    if (opts.sort === 'hot') ms += LATENCY.listHotExtra;
    if (opts.keyword) ms += Math.min(opts.keyword.length, 6) * LATENCY.keywordPerChar;
    return ms;
  }

  function matches(post, keyword) {
    if (!keyword) return true;
    var kw = keyword.toLowerCase();
    var haystack = (post.content + ' ' + post.author + ' ' + util.categoryInfo(post.category).label).toLowerCase();
    return haystack.indexOf(kw) !== -1;
  }

  var Api = {
    /** 拉取帖子列表（分页） */
    fetchPosts: function (options) {
      var opts = options || {};
      var sort = opts.sort || 'latest';
      var category = opts.category || 'all';
      var keyword = (opts.keyword || '').trim();
      var page = opts.page || 1;
      var pageSize = opts.pageSize || 6;

      return respond(listDelay(opts), function () {
        var list = store.state.posts.slice();

        if (category !== 'all') {
          list = list.filter(function (p) { return p.category === category; });
        }
        if (keyword) {
          list = list.filter(function (p) { return matches(p, keyword); });
        }

        if (sort === 'hot') {
          list.sort(function (a, b) {
            return (b.likes + b.comments.length * 2) - (a.likes + a.comments.length * 2);
          });
        } else {
          list.sort(function (a, b) { return b.createdAt - a.createdAt; });
        }

        var total = list.length;
        var start = (page - 1) * pageSize;
        var items = list.slice(start, start + pageSize);

        return {
          items: items,
          total: total,
          hasMore: start + items.length < total
        };
      });
    },

    /** 发布帖子 */
    createPost: function (payload) {
      return respond(LATENCY.create, function () {
        return store.addPost(payload);
      });
    },

    /** 点赞 / 取消点赞 */
    likePost: function (id) {
      return respond(LATENCY.like, function () {
        return store.toggleLike(id);
      });
    },

    /** 发表评论 */
    addComment: function (id, comment) {
      return respond(LATENCY.comment, function () {
        return store.addComment(id, comment);
      });
    },

    /** 删除帖子 */
    deletePost: function (id) {
      return respond(LATENCY.remove, function () {
        store.removePost(id);
        return true;
      });
    }
  };

  global.CW = global.CW || {};
  global.CW.api = Api;
})(window);
