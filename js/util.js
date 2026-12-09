/* ==========================================================
   util.js — 通用工具函数
   ========================================================== */
(function (global) {
  'use strict';

  function $(selector, scope) {
    return (scope || document).querySelector(selector);
  }

  function $$(selector, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
  }

  function uid(prefix) {
    return (prefix || 'id') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function debounce(fn, wait) {
    var timer = null;
    return function () {
      var ctx = this;
      var args = arguments;
      if (timer) clearTimeout(timer);
      timer = setTimeout(function () { fn.apply(ctx, args); }, wait);
    };
  }

  var MIN = 60 * 1000;
  var HOUR = 60 * MIN;
  var DAY = 24 * HOUR;

  /** 相对时间：刚刚 / x 分钟前 / x 小时前 / x 天前 */
  function formatRelative(ts) {
    var diff = Date.now() - ts;
    if (diff < MIN) return '刚刚';
    if (diff < HOUR) return Math.floor(diff / MIN) + ' 分钟前';
    if (diff < DAY) return Math.floor(diff / HOUR) + ' 小时前';
    if (diff < 30 * DAY) return Math.floor(diff / DAY) + ' 天前';
    return Math.floor(diff / (30 * DAY)) + ' 个月前';
  }

  /** 绝对时间，用于 time 元素的 title 悬浮提示 */
  function formatAbsolute(ts) {
    var d = new Date(ts);
    return d.toISOString().slice(0, 16).replace('T', ' ');
  }

  /** 卡片上展示的简短绝对时间（月-日 时:分） */
  function formatAbsoluteShort(ts) {
    return formatAbsolute(ts).slice(5);
  }

  function categoryInfo(key) {
    var list = (global.CW_SEED && global.CW_SEED.categories) || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].key === key) return list[i];
    }
    return { key: key, label: key, emoji: '📌' };
  }

  function pickAvatar() {
    var pool = ['🦊', '🐼', '🐧', '🐨', '🐸', '🦉', '🐣', '🐰'];
    return pool[Math.floor(Math.random() * pool.length)];
  }

  global.CW = global.CW || {};
  global.CW.util = {
    $: $,
    $$: $$,
    uid: uid,
    debounce: debounce,
    formatRelative: formatRelative,
    formatAbsolute: formatAbsolute,
    formatAbsoluteShort: formatAbsoluteShort,
    categoryInfo: categoryInfo,
    pickAvatar: pickAvatar,
    MIN: MIN,
    HOUR: HOUR,
    DAY: DAY
  };
})(window);
