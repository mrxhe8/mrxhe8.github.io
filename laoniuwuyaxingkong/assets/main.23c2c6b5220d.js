
(function(){
  'use strict';

  /* ---------- 移动端导航折叠 ---------- */
  var navToggle = document.getElementById('navToggle');
  var mainnav = document.getElementById('mainnav');
  navToggle.addEventListener('click', function(){
    var open = mainnav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  mainnav.addEventListener('click', function(e){
    if(e.target && e.target.tagName === 'A' && window.innerWidth < 900){
      mainnav.classList.remove('open');
      navToggle.setAttribute('aria-expanded','false');
    }
  });

  /* ---------- 搜索 + 标签筛选 ---------- */
  var cards = Array.prototype.slice.call(document.querySelectorAll('#cardGrid .card'));
  var searchInput = document.getElementById('siteSearch');
  var searchBtn = document.getElementById('searchBtn');
  var chips = Array.prototype.slice.call(document.querySelectorAll('#chips .chip'));
  var resultInfo = document.getElementById('resultInfo');
  var emptyState = document.getElementById('emptyState');
  var activeFilter = 'all';

  function applyFilters(){
    var kw = (searchInput.value || '').trim().toLowerCase();
    var visible = 0;
    cards.forEach(function(card){
      var tags = (card.getAttribute('data-tags') || '');
      var text = ((card.getAttribute('data-text') || '') + ' ' + card.textContent).toLowerCase();
      var tagOk = (activeFilter === 'all') || tags.indexOf(activeFilter) !== -1;
      var kwOk = (kw === '') || text.indexOf(kw) !== -1;
      var show = tagOk && kwOk;
      card.style.display = show ? '' : 'none';
      if(show) visible++;
    });
    resultInfo.textContent = '共 ' + visible + ' 条内容' + (activeFilter === 'all' ? '' : '（标签：' + activeFilter + '）') + (kw ? '（关键词：' + searchInput.value.trim() + '）' : '');
    emptyState.classList.toggle('show', visible === 0);
  }

  chips.forEach(function(chip){
    chip.addEventListener('click', function(){
      chips.forEach(function(c){ c.setAttribute('aria-pressed','false'); });
      chip.setAttribute('aria-pressed','true');
      activeFilter = chip.getAttribute('data-filter');
      applyFilters();
    });
  });

  searchBtn.addEventListener('click', applyFilters);
  searchInput.addEventListener('input', applyFilters);
  searchInput.addEventListener('keydown', function(e){
    if(e.key === 'Enter'){ e.preventDefault(); applyFilters(); }
  });

  /* ---------- Toast ---------- */
  var toast = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg){
    toast.textContent = msg;
    toast.classList.add('show');
    if(toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ toast.classList.remove('show'); }, 2400);
  }

  /* ---------- 点赞 ---------- */
  var likeBtn = document.getElementById('likeBtn');
  var likeCount = document.getElementById('likeCount');
  var baseLikes = 128;
  var liked = false;
  likeBtn.addEventListener('click', function(){
    liked = !liked;
    likeBtn.classList.toggle('liked', liked);
    likeBtn.setAttribute('aria-pressed', liked ? 'true' : 'false');
    likeCount.textContent = liked ? (baseLikes + 1) : baseLikes;
    showToast(liked ? '已点赞，感谢你的支持' : '已取消点赞');
  });

  /* ---------- 收藏 ---------- */
  var saveBtn = document.getElementById('saveBtn');
  var saved = false;
  saveBtn.addEventListener('click', function(){
    saved = !saved;
    saveBtn.classList.toggle('saved', saved);
    saveBtn.setAttribute('aria-pressed', saved ? 'true' : 'false');
    saveBtn.textContent = saved ? '★ 已收藏专题' : '☆ 收藏专题';
    showToast(saved ? '已收藏本专题，可随时回访' : '已取消收藏');
  });

  /* ---------- 复制链接 ---------- */
  var copyBtn = document.getElementById('copyBtn');
  copyBtn.addEventListener('click', function(){
    var url = window.location.href;
    function done(){ showToast('页面链接已复制'); }
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(url).then(done, function(){ fallbackCopy(url, done); });
    }else{
      fallbackCopy(url, done);
    }
  });
  function fallbackCopy(text, cb){
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly','');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try{ document.execCommand('copy'); cb(); }
    catch(err){ showToast('复制失败，请手动复制地址栏链接'); }
    document.body.removeChild(ta);
  }

  /* ---------- 分享提示 ---------- */
  var shareBtn = document.getElementById('shareBtn');
  shareBtn.addEventListener('click', function(){
    if(navigator.share){
      navigator.share({
        title: document.title,
        text: '老牛乌鸦星空果冻高清剧情在线看专题，含剧情解析与观看指南。',
        url: window.location.href
      }).then(function(){ showToast('分享已完成'); })
        .catch(function(){ showToast('可点击“复制本页链接”分享给好友'); });
    }else{
      showToast('可点击“复制本页链接”分享给好友');
    }
  });

  /* ---------- 弹窗通用 ---------- */
  function openModal(id){
    var m = document.getElementById(id);
    if(!m) return;
    m.classList.add('show');
    var focusable = m.querySelector('button, input, textarea, select, a[href]');
    if(focusable) focusable.focus();
  }
  function closeModal(id){
    var m = document.getElementById(id);
    if(!m) return;
    m.classList.remove('show');
  }
  document.addEventListener('click', function(e){
    var closer = e.target.closest('[data-close]');
    if(closer){ closeModal(closer.getAttribute('data-close')); return; }
    if(e.target.classList && e.target.classList.contains('modal-mask')){
      e.target.classList.remove('show');
    }
  });
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape'){
      var masks = document.querySelectorAll('.modal-mask.show');
      for(var i=0;i<masks.length;i++){ masks[i].classList.remove('show'); }
    }
  });

  var authorBtn = document.getElementById('authorBtn');
  authorBtn.addEventListener('click', function(){ openModal('authorModal'); });

  var reportBtn = document.getElementById('reportBtn');
  reportBtn.addEventListener('click', function(){ openModal('reportModal'); });

  var reportForm = document.getElementById('reportForm');
  reportForm.addEventListener('submit', function(e){
    e.preventDefault();
    var text = document.getElementById('reportText').value.trim();
    if(text.length < 5){
      showToast('请填写至少 5 个字的说明');
      document.getElementById('reportText').focus();
      return;
    }
    closeModal('reportModal');
    reportForm.reset();
    showToast('反馈已提交，感谢你的建议');
  });

  /* ---------- 回到顶部 ---------- */
  var toTop = document.getElementById('toTop');
  function syncTop(){
    if(window.scrollY > 380){ toTop.classList.add('show'); }
    else{ toTop.classList.remove('show'); }
  }
  window.addEventListener('scroll', syncTop, {passive:true});
  syncTop();
  toTop.addEventListener('click', function(){
    window.scrollTo({top:0, behavior:'smooth'});
  });

  /* ---------- 初始化 ---------- */
  applyFilters();
})();
