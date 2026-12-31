
(function () {
  'use strict';

  /* ---------- 移动端导航折叠 ---------- */
  var navToggle = document.getElementById('navToggle');
  var mainNav = document.getElementById('mainNav');

  function closeNav() {
    mainNav.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', '打开导航菜单');
  }

  navToggle.addEventListener('click', function () {
    var open = mainNav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navToggle.setAttribute('aria-label', open ? '关闭导航菜单' : '打开导航菜单');
  });

  mainNav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A' && window.innerWidth < 900) {
      closeNav();
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeNav();
      closeModal();
    }
  });

  /* ---------- Toast ---------- */
  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    if (toastTimer) { clearTimeout(toastTimer); }
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('show');
    }, 2200);
  }

  /* ---------- 点赞 / 收藏 ---------- */
  function bindToggle(btn, activeClass, onMsg, offMsg) {
    btn.addEventListener('click', function () {
      var active = btn.classList.toggle(activeClass);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      var countEl = btn.querySelector('.count');
      if (countEl) {
        var n = parseInt(countEl.textContent, 10) || 0;
        countEl.textContent = active ? n + 1 : Math.max(0, n - 1);
      }
      if (activeClass === 'liked') {
        btn.firstChild.textContent = active ? '♥' : '♡';
        btn.firstChild.nextSibling.textContent = active ? ' 已赞 ' : ' 点赞 ';
      } else if (activeClass === 'saved') {
        btn.firstChild.textContent = active ? '★' : '☆';
        btn.firstChild.nextSibling.textContent = active ? ' 已收藏 ' : ' 收藏 ';
      }
      showToast(active ? onMsg : offMsg);
    });
  }

  var likeBtns = document.querySelectorAll('.like-btn');
  likeBtns.forEach(function (b) { bindToggle(b, 'liked', '已为这条一线一品精老牛久干视频点赞', '已取消点赞'); });

  var saveBtns = document.querySelectorAll('.save-btn');
  saveBtns.forEach(function (b) { bindToggle(b, 'saved', '已收藏，稍后可回看', '已取消收藏'); });

  /* ---------- 标签筛选 + 搜索过滤 ---------- */
  var chips = document.querySelectorAll('.chip');
  var cards = Array.prototype.slice.call(document.querySelectorAll('.video-card'));
  var searchInput = document.getElementById('searchInput');
  var searchBtn = document.getElementById('searchBtn');
  var searchTip = document.getElementById('searchTip');
  var emptyState = document.getElementById('emptyState');
  var currentFilter = 'all';
  var currentQuery = '';

  function normalize(str) {
    return (str || '').toLowerCase().replace(/\s+/g, '');
  }

  function applyFilter() {
    var visible = 0;
    cards.forEach(function (card) {
      var tags = card.getAttribute('data-tags') || '';
      var text = normalize(card.textContent);
      var matchTag = (currentFilter === 'all') || tags.indexOf(currentFilter) > -1;
      var matchQuery = (!currentQuery) || text.indexOf(currentQuery) > -1;
      var show = matchTag && matchQuery;
      card.style.display = show ? '' : 'none';
      if (show) { visible++; }
    });
    emptyState.classList.toggle('show', visible === 0);

    if (!currentQuery && currentFilter === 'all') {
      searchTip.textContent = '当前展示全部 ' + cards.length + ' 条视频，可配合标签筛选一起使用。';
    } else {
      var parts = [];
      if (currentFilter !== 'all') { parts.push('标签「' + currentFilter + '」'); }
      if (currentQuery) { parts.push('关键词「' + searchInput.value.trim() + '」'); }
      searchTip.textContent = '已按 ' + parts.join(' + ') + ' 过滤，共找到 ' + visible + ' 条一线一品精老牛久干视频。';
    }
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      chips.forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
      chip.setAttribute('aria-pressed', 'true');
      currentFilter = chip.getAttribute('data-filter');
      applyFilter();
    });
  });

  function doSearch() {
    currentQuery = normalize(searchInput.value);
    applyFilter();
    if (currentQuery) {
      var v = cards.filter(function (c) { return c.style.display !== 'none'; }).length;
      if (v === 0) {
        showToast('没有找到匹配内容，试试其他关键词');
      } else {
        showToast('已为你检索到 ' + v + ' 条内容');
      }
    }
  }

  searchBtn.addEventListener('click', doSearch);
  searchInput.addEventListener('input', function () {
    currentQuery = normalize(searchInput.value);
    applyFilter();
  });
  searchInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); doSearch(); }
  });

  /* ---------- FAQ 展开折叠 ---------- */
  document.querySelectorAll('.faq-q').forEach(function (q) {
    q.addEventListener('click', function () {
      var item = q.closest('.faq-item');
      var open = q.getAttribute('aria-expanded') === 'true';
      q.setAttribute('aria-expanded', open ? 'false' : 'true');
      item.classList.toggle('open', !open);
    });
  });

  /* ---------- 复制链接 ---------- */
  var copyLink = document.getElementById('copyLink');
  copyLink.addEventListener('click', function () {
    var url = window.location.href;
    function ok() { showToast('链接已复制，快去分享给朋友吧'); }
    function fail() { showToast('复制失败，请手动复制地址栏链接'); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(ok).catch(fail);
    } else {
      try {
        var ta = document.createElement('textarea');
        ta.value = url;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        var done = document.execCommand('copy');
        document.body.removeChild(ta);
        done ? ok() : fail();
      } catch (err) {
        fail();
      }
    }
  });

  /* ---------- 投稿弹窗 ---------- */
  var modal = document.getElementById('submitModal');
  var openSubmit = document.getElementById('openSubmit');
  var closeSubmit = document.getElementById('closeSubmit');
  var submitForm = document.getElementById('submitForm');

  function openModal() {
    modal.classList.add('show');
    var first = modal.querySelector('input, select, textarea');
    if (first) { first.focus(); }
  }
  function closeModal() {
    modal.classList.remove('show');
  }

  openSubmit.addEventListener('click', openModal);
  closeSubmit.addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) {
    if (e.target === modal) { closeModal(); }
  });

  submitForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = document.getElementById('authorName').value.trim();
    if (!name) {
      showToast('请先填写你的称呼');
      return;
    }
    submitForm.reset();
    closeModal();
    showToast('投稿已收到，感谢你为一线一品精老牛久干视频添砖加瓦');
  });

  /* ---------- 回到顶部 ---------- */
  var toTop = document.getElementById('toTop');
  function onScroll() {
    if (window.scrollY > 420) {
      toTop.classList.add('show');
    } else {
      toTop.classList.remove('show');
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------- 锚点平滑滚动（考虑吸顶头部） ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var id = link.getAttribute('href');
      if (id === '#' || id.length < 2) { return; }
      var target = document.querySelector(id);
      if (!target) { return; }
      e.preventDefault();
      var headerH = document.querySelector('.site-header').offsetHeight;
      var top = target.getBoundingClientRect().top + window.pageYOffset - headerH - 10;
      window.scrollTo({ top: top, behavior: 'smooth' });
      if (window.innerWidth < 900) { closeNav(); }
    });
  });

})();
