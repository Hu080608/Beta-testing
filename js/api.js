/* ==========================================================
   api.js — 模拟后端接口（setTimeout + Promise，无真实网络）
   ========================================================== */
(function (global) {
  'use strict';

  var store = global.CW.store;
  var util = global.CW.util;

  /** 基础网络耗时，不同查询复杂度会有不同的服务端耗时 */
  function networkDelay(options) {
    var base = 260;
    if (options && options.sort === 'hot') {
      // 热门排序需要聚合点赞与评论，服务端耗时更长
      base += 520;
    }
    if (options && options.keyword) {
      base += Math.min(options.keyword.length, 8) * 40;
    }
    return base;
  }

  function respond(options, producer) {
    return new Promise(function (resolve) {
      setTimeout(function () {
        resolve(producer());
      }, networkDelay(options));
    });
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

      return respond(opts, function () {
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
      return respond({}, function () {
        return store.addPost(payload);
      });
    },

    /** 点赞 / 取消点赞 */
    likePost: function (id) {
      return respond({}, function () {
        return store.toggleLike(id);
      });
    },

    /** 发表评论 */
    addComment: function (id, comment) {
      return respond({}, function () {
        return store.addComment(id, comment);
      });
    },

    /** 删除帖子 */
    deletePost: function (id) {
      return respond({}, function () {
        store.removePost(id);
        return true;
      });
    }
  };

  global.CW = global.CW || {};
  global.CW.api = Api;
})(window);
