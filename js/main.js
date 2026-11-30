let NEWS_DATA_CACHE = null;

async function getNewsData() {
  if (NEWS_DATA_CACHE) return NEWS_DATA_CACHE;
  const res = await fetch('js/news-data.json');
  NEWS_DATA_CACHE = await res.json();
  return NEWS_DATA_CACHE;
}

function filterNews(btn, cat) {
  document.querySelectorAll('.news-filter-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');

  document.querySelectorAll('#news-grid .news-card').forEach(card => {
    if (cat === 'all' || card.dataset.cat === cat) {
      card.style.display = '';
    } else {
      card.style.display = 'none';
    }
  });
}

async function openNewsDrawer(newsId, opts) {
  opts = opts || {};
  const newsData = await getNewsData();
  const item = newsData[newsId];
  if (!item) return;

  const metaEl = document.getElementById('drawer-meta');
  const titleEl = document.getElementById('drawer-title');
  const bodyEl = document.getElementById('drawer-body');
  const topBarEl = document.getElementById('drawer-top-bar');

  if (!metaEl || !titleEl || !bodyEl) return;

  metaEl.innerHTML = `
    <span class="news-date">${item.date || ''}</span>
    <span class="news-tag-pill ${item.tagClass || ''}">${item.tag || ''}</span>
    ${item.version ? `<span class="news-source-badge">${item.version}</span>` : ''}
  `;

  titleEl.textContent = item.title || '';
  if (topBarEl) topBarEl.className = `drawer-top-bar ${item.tagClass || ''}`;

  bodyEl.innerHTML = '';

  (item.body || []).forEach(block => {
    let el;

    if (block.type === 'section') {
      el = document.createElement('h3');
      el.textContent = block.title || '';
    } else if (block.type === 'p') {
      el = document.createElement('p');
      el.textContent = block.text || '';
    } else if (block.type === 'highlight') {
      el = document.createElement('div');
      el.className = 'info-box';
      el.innerHTML = `<p>${block.text || ''}</p>`;
    } else if (block.type === 'ul') {
      el = document.createElement('ul');
      el.className = 'doc-ul';
      (block.items || []).forEach(text => {
        const li = document.createElement('li');
        li.innerHTML = text;
        el.appendChild(li);
      });
    } else if (block.type === 'link') {
      el = document.createElement('p');
      el.innerHTML = `<a href="${block.href || '#'}" target="_blank" rel="noopener">${block.text || ''}</a>`;
    } else if (block.type === 'image') {
      el = document.createElement('img');
      el.src = block.src;
      el.alt = block.alt || '';
      el.className = 'news-image';
    }else if (block.type === 'table') {
      const wrap = document.createElement('div');
      wrap.className = 'drawer-table-wrap';
      const table = document.createElement('table');
      table.className = 'drawer-table';
      const thead = document.createElement('thead');
      const tr = document.createElement('tr');
      block.headers.forEach(h => {
        const th = document.createElement('th');
        th.textContent = h;
        tr.appendChild(th);
      });
      thead.appendChild(tr);
      table.appendChild(thead);
      const tbody = document.createElement('tbody');
      block.rows.forEach(row => {
        if (row.type === 'section') {
        const tr = document.createElement('tr');
        tr.className = 'drawer-table-section-row';
          const td = document.createElement('td');
          td.colSpan = block.headers.length;
          td.textContent = row.text;
          tr.appendChild(td);
          tbody.appendChild(tr);
          return;
        }
        const tr = document.createElement('tr');
        row.forEach(cell => {
          const td = document.createElement('td');
          if (typeof cell === "object" && cell.href) {
            const a = document.createElement('a');
            a.href = cell.href;
            a.target = "_blank";
            a.rel = "noopener";
            a.textContent = cell.text;
            a.className = "drawer-link";
            td.appendChild(a);
        } else {
            td.textContent = cell;
        }
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      wrap.appendChild(table);
      el = wrap;
    }else if (block.type === 'spacer') {
     el = document.createElement('div');
      el.style.height = '20px';
    }else if (block.type === 'roadmap') {
      const wrap = document.createElement('div');
      wrap.className = 'drawer-roadmap';
     (block.phases || []).forEach(phase => {
        const item = document.createElement('div');
        item.className = 'roadmap-item';
        const title = document.createElement('div');
        title.className = 'roadmap-title';
        title.textContent = phase.title;
        const meta = document.createElement('div');
        meta.className = 'roadmap-meta';
        const label = document.createElement('span');
        label.className = `roadmap-label ${phase.cls}`;
        label.textContent = phase.label;
        const progress = document.createElement('div');
        progress.className = 'roadmap-progress';
        const bar = document.createElement('div');
        bar.className = 'roadmap-bar';
        bar.style.width = (phase.pct || 0) + "%";
        progress.appendChild(bar);
        meta.appendChild(label);
        item.appendChild(title);
        item.appendChild(meta);
        item.appendChild(progress);
        wrap.appendChild(item);
     });
      el = wrap;
    }
    if (el) bodyEl.appendChild(el);
  });

  document.getElementById('news-drawer-overlay')?.classList.add('open');
  document.getElementById('news-drawer')?.classList.add('open');
  document.body.style.overflow = 'hidden';

  // 기사 직링크(#news/<id>)로 URL 갱신 — 라우터가 연 경우는 제외
  if (!opts.fromRouter && location.hash !== '#news/' + newsId) {
    location.hash = '#news/' + newsId;
  }
}

function closeNewsDrawer(opts) {
  opts = opts || {};
  document.getElementById('news-drawer-overlay')?.classList.remove('open');
  document.getElementById('news-drawer')?.classList.remove('open');
  document.body.style.overflow = '';

  // 기사 링크에서 목록 링크(#news)로 되돌림 — 라우터가 닫은 경우는 제외
  if (!opts.fromRouter && location.hash.indexOf('#news/') === 0) {
    location.hash = '#news';
  }
}

// ── Logo inject ──
const LOGO_B64 = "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";
document.getElementById('nav-logo-img').src = 'data:image/jpeg;base64,' + LOGO_B64;
updateForumCount();

// ── Page navigation ──
function showPage(id, opts) {
  opts = opts || {};
  const pageEl = document.getElementById('page-' + id);
  if (!pageEl) return;
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  pageEl.classList.add('active');
  document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
  const navEl = document.getElementById('nav-' + id);
  if (navEl) navEl.classList.add('active');
  window.scrollTo(0, 0);
  triggerReveal();
  // 사용자 조작(클릭)으로 전환된 경우 URL 해시를 갱신해 직링크로 공유 가능하게 함
  if (!opts.fromRouter && location.hash.split('/')[0] !== '#' + id) {
    location.hash = '#' + id;
  }
}
// ── Hash 기반 직링크(Deep link) 라우팅 ──
const ROUTE_PAGES = ['home', 'github', 'overview', 'news', 'community', 'download'];

function handleRoute() {
  const raw = (location.hash || '').replace(/^#/, '');
  const [page, sub] = raw.split('/');

  // 알 수 없는 경로는 홈으로
  const target = ROUTE_PAGES.includes(page) ? page : 'home';
  showPage(target, { fromRouter: true });

  if (target === 'news') {
    if (sub) {
      openNewsDrawer(sub, { fromRouter: true });
    } else {
      closeNewsDrawer({ fromRouter: true });
    }
  } else {
    closeNewsDrawer({ fromRouter: true });
  }

  // Overview 문서 직링크: #overview/<docId> (예: #overview/doc-release)
  if (target === 'overview') {
    // 유효한 문서 id가 아니면 기본 문서(소개)로
    const docId = (sub && document.getElementById(sub)) ? sub : 'doc-intro';
    setDoc(null, docId, { fromRouter: true });
  }
}

window.addEventListener('hashchange', handleRoute);

// ── Doc section switching ──
function setDoc(navEl, docId, opts) {
  opts = opts || {};
  document.querySelectorAll('.doc-section-content').forEach(d => d.style.display = 'none');
  const el = document.getElementById(docId);
  if (el) el.style.display = 'block';
  document.querySelectorAll('.nav-item, .nav-sub').forEach(i => i.classList.remove('active'));
  // navEl이 실제 nav-item/nav-sub이면 그대로 사용, 아니면 docId로 자동 탐색
  let target = (navEl && navEl.classList &&
    (navEl.classList.contains('nav-item') || navEl.classList.contains('nav-sub'))) ? navEl : null;
  if (!target) {
    target = document.querySelector(`.nav-item[onclick*="${docId}"], .nav-sub[onclick*="${docId}"]`);
  }
  if (target) target.classList.add('active');

  // 문서 직링크(#overview/<docId>)로 URL 갱신 — 라우터가 연 경우는 제외
  if (!opts.fromRouter && location.hash !== '#overview/' + docId) {
    location.hash = '#overview/' + docId;
  }
}

// ── Sidebar group toggle ──
function toggleGroup(hdr) {
  hdr.classList.toggle('collapsed');
  hdr.nextElementSibling.classList.toggle('collapsed');
}

// ── Scroll reveal ──
function triggerReveal() {
  setTimeout(() => {
    const reveals = document.querySelectorAll('.reveal');
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e, i) => {
        if (e.isIntersecting) {
          setTimeout(() => { e.target.classList.add('visible'); }, i * 80);
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.1 });
    reveals.forEach(r => obs.observe(r));
  }, 100);
}

// ── Community tab switching ──
function switchComm(tab, panelId) {
  document.querySelectorAll('.comm-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.comm-panel').forEach(p => p.classList.remove('active'));
  tab.classList.add('active');
  document.getElementById(panelId).classList.add('active');
}

// ── Forum category filter ──

//===========================================================================
//Community Page Detail

// ── Thread detail data ──
var threadData = {};

// Mapping: threadId → news-data key + forum-specific overrides

var threadNewsMap = [
  { id: 14, newsKey: 'news-KACI-AI-Cloud-SC-11th',        avatar: 'K', avatarClass: 'avatar-blue',   author: 'openKcloud 커뮤니티', date: '2026-11-30', cat: 'announce' },
  { id: 13, newsKey: 'news-openKcloud-DevDay-2026-pt',        avatar: 'K', avatarClass: 'avatar-blue',   author: 'openKcloud 커뮤니티', date: '2026-11-30', cat: 'announce' },
  { id: 11, newsKey: 'news-k-cloud-tech-day-2026',        avatar: 'K', avatarClass: 'avatar-blue',   author: 'openKcloud 커뮤니티', date: '2026-11-04', cat: 'announce' },
  { id: 12, newsKey: 'news-v020',        avatar: 'K', avatarClass: 'avatar-teal',   author: 'openKcloud 커뮤니티', date: '2026-11-27', cat: 'release' },
  { id: 10, newsKey: 'news-openKcloud-DevDay-2026-before',        avatar: 'K', avatarClass: 'avatar-blue',   author: 'openKcloud 커뮤니티', date: '2026-11-02', cat: 'announce' },
  { id: 9, newsKey: 'news-k-cloud-workshop-2026',        avatar: 'K', avatarClass: 'avatar-blue',   author: 'openKcloud 커뮤니티', date: '2026-07-22', cat: 'announce' },
  { id: 8, newsKey: 'news-PoC-Service-2026',        avatar: 'K', avatarClass: 'avatar-blue',   author: 'openKcloud 커뮤니티', date: '2026-07-09', cat: 'announce' },
  { id: 7, newsKey: 'news-v015',        avatar: 'K', avatarClass: 'avatar-teal',   author: 'openKcloud 커뮤니티', date: '2026-06-30', cat: 'release' },
  { id: 1, newsKey: 'news-collabday1-2026',   avatar: 'K', avatarClass: 'avatar-blue',   author: 'openKcloud 커뮤니티', date: '2026-05-01', cat: 'announce' },
  { id: 2, newsKey: 'news-collabday-2026',   avatar: 'K', avatarClass: 'avatar-blue',   author: 'openKcloud 커뮤니티', date: '2026-05-01', cat: 'announce' },
  { id: 3, newsKey: 'news-ecosystem-1', avatar: 'K', avatarClass: 'avatar-green',  author: 'openKcloud 커뮤니티', date: '2025-12-25', cat: 'announce' },
  { id: 4, newsKey: 'news-v010',        avatar: 'K', avatarClass: 'avatar-teal',   author: 'openKcloud 커뮤니티', date: '2025-11-27', cat: 'release' },
  { id: 5, newsKey: 'news-ecosystem',   avatar: 'K', avatarClass: 'avatar-blue',   author: 'openKcloud 커뮤니티', date: '2025-10-25', cat: 'announce' },
  { id: 6, newsKey: 'news-kcloud',   avatar: 'K', avatarClass: 'avatar-blue',   author: 'openKcloud 커뮤니티', date: '2025-06-08', cat: 'announce' } 

];

function newsBodyToHtml(body) {
  if (!body || !body.length) return '';
  var html = '';
  for (var i = 0; i < body.length; i++) {
    var b = body[i];
    if (b.type === 'highlight') html += '<p style="background:rgba(26,111,216,0.06);border-left:3px solid var(--primary);padding:12px 16px;border-radius:6px;font-weight:600;">' + b.text + '</p>';
    else if (b.type === 'p') html += '<p>' + b.text + '</p>';
    else if (b.type === 'section') html += '<p><strong>' + b.title + '</strong></p>';
    else if (b.type === 'ul') html += '<p>' + b.items.map(function(item){ return '• ' + item; }).join('<br>') + '</p>';
    else if (b.type === 'link') html += '<p><a href="' + b.href + '" target="_blank" style="color:var(--primary);font-weight:600;">' + b.text + '</a></p>';
    else if (b.type === 'table' && b.headers && b.rows) {
      html += '<table style="width:100%;border-collapse:collapse;font-size:13px;margin:12px 0;">';
      html += '<thead><tr>' + b.headers.map(function(h){ return '<th style="text-align:left;padding:8px 10px;border-bottom:2px solid var(--border);font-weight:700;color:var(--text);">' + h + '</th>'; }).join('') + '</tr></thead><tbody>';
      for (var r = 0; r < b.rows.length; r++) {
        var row = b.rows[r];
        if (row.type === 'section') {
          html += '<tr><td colspan="' + b.headers.length + '" style="padding:10px;font-weight:700;background:var(--surface);color:var(--primary);">' + row.text + '</td></tr>';
        } else if (Array.isArray(row)) {
          html += '<tr>' + row.map(function(cell){
            if (typeof cell === 'object' && cell.href) return '<td style="padding:8px 10px;border-bottom:1px solid var(--border-light);"><a href="' + cell.href + '" target="_blank" style="color:var(--primary);font-weight:600;">' + cell.text + '</a></td>';
            return '<td style="padding:8px 10px;border-bottom:1px solid var(--border-light);">' + cell + '</td>';
          }).join('') + '</tr>';
        }
      }
      html += '</tbody></table>';
    }
    else if (b.type === 'image') html += '<p><img src="' + b.src + '" alt="' + (b.alt||'') + '" style="max-width:100%;border-radius:8px;margin:8px 0;"></p>';
    else if (b.type === 'tags' && b.items) html += '<div style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0;">' + b.items.map(function(t){ return '<span class="thread-detail-tag">' + t + '</span>'; }).join('') + '</div>';
  }
  return html;
}

async function initThreadDataFromNews() {
  var newsData = {};
  try { newsData = await getNewsData(); } catch(e) { return; }

  for (var i = 0; i < threadNewsMap.length; i++) {
    var m = threadNewsMap[i];
    var news = newsData[m.newsKey];
    if (!news) continue;

    var tags = [];
    // extract tags from news body if available
    for (var j = 0; j < (news.body || []).length; j++) {
      if (news.body[j].type === 'tags' && news.body[j].items) {
        tags = news.body[j].items;
        break;
      }
    }
    if (tags.length === 0) tags = [news.tag || 'openKcloud'];

    threadData[m.id] = {
      title: '📢 ' + news.title,
      badge: '<span class="thread-badge badge-announce">ANNOUNCE</span>',
      avatar: m.avatar, avatarClass: m.avatarClass,
      author: m.author, date: m.date, comments: 0,
      tags: tags,
      content: newsBodyToHtml(news.body),
      commentsList: []
    };
  }
}

initThreadDataFromNews();

// sync comment counts in forum list from threadData
document.querySelectorAll('.forum-thread').forEach(function(el) {
  var onclick = el.getAttribute('onclick') || '';
  var match = onclick.match(/openThreadDetail\((\d+)\)/);
  if (match) {
    var id = parseInt(match[1]);
    var t = threadData[id];
    if (t) {
      var statEl = el.querySelector('.thread-stat-num');
      if (statEl) statEl.textContent = '💬 ' + (t.commentsList ? t.commentsList.length : 0);
    }
  }
});

//커뮤니티 게시글 갯수 + 1
var nextThreadId = 9;

// ── localStorage persistence helpers ──
function saveUserPosts() {
  try {
    var userPosts = [];
    for (var id in threadData) {
      if (threadData.hasOwnProperty(id) && threadData[id]._userCreated) {
        userPosts.push({ id: parseInt(id), data: threadData[id] });
      }
    }
    localStorage.setItem('okc_userPosts', JSON.stringify(userPosts));
    localStorage.setItem('okc_nextThreadId', nextThreadId.toString());
  } catch(e) { /* localStorage 사용 불가 시 무시 */ }
}

function loadUserPosts() {
  try {
    var saved = localStorage.getItem('okc_userPosts');
    var savedNextId = localStorage.getItem('okc_nextThreadId');
    if (!saved) return;
    var userPosts = JSON.parse(saved);
    if (savedNextId) nextThreadId = parseInt(savedNextId);

    for (var i = 0; i < userPosts.length; i++) {
      var post = userPosts[i];
      var id = post.id;
      var t = post.data;
      threadData[id] = t;

      // DOM에 게시글 복원
      var badgeClass = catBadgeClassMap[t._category] || 'badge-discuss';
      var badgeText = t._category === 'question' ? 'QUESTION' : (t._category || 'QUESTION').toUpperCase();
      var tagsDisplay = t.tags.slice(1).join(' / ');
      var threadHtml =
        '<div class="forum-thread" data-cat="' + (t._category || 'question') + '" onclick="openThreadDetail(' + id + ')">' +
          '<div class="thread-avatar ' + t.avatarClass + '">' + t.avatar + '</div>' +
          '<div class="thread-body">' +
            '<div class="thread-title-row">' +
              '<span class="thread-title">' + t.title + '</span>' +
              '<span class="thread-badge ' + badgeClass + '">' + badgeText + '</span>' +
            '</div>' +
            '<div class="thread-meta"><span>' + t.author + '</span><span>·</span><span>' + (t._moduleName || '') + ' / ' + tagsDisplay + '</span></div>' +
          '</div>' +
          '<div class="thread-stats"><span class="thread-stat-num">💬 ' + (t.commentsList ? t.commentsList.length : 0) + '</span><span class="thread-time">' + t.date + '</span></div>' +
        '</div>';

      var forumThreads = document.querySelector('.forum-threads');
      if (forumThreads) {
        var firstNonPinned = forumThreads.querySelector('.forum-thread:not(.pinned)');
        if (firstNonPinned) {
          firstNonPinned.insertAdjacentHTML('beforebegin', threadHtml);
        } else {
          forumThreads.insertAdjacentHTML('beforeend', threadHtml);
        }
      }
    }
    updateForumCount();
  } catch(e) { /* 파싱 실패 시 무시 */ }
}

var catBadgeMap = {
  'question': '<span class="thread-badge badge-question">QUESTION</span>',
  'discuss': '<span class="thread-badge badge-discuss">DISCUSSION</span>',
  'contrib': '<span class="thread-badge badge-discuss">CONTRIB</span>',
  'roadmap': '<span class="thread-badge badge-announce">ROADMAP</span>',
  'announce': '<span class="thread-badge badge-announce">ANNOUNCE</span>'
};
var catBadgeClassMap = {
  'question': 'badge-question', 'discuss': 'badge-discuss',
  'contrib': 'badge-discuss', 'roadmap': 'badge-announce', 'announce': 'badge-announce'
};
var avatarColors = ['avatar-blue','avatar-teal','avatar-purple','avatar-orange','avatar-green'];

// 페이지 로드 시 저장된 게시글 복원 (catBadgeClassMap, avatarColors 선언 이후)
loadUserPosts();

function submitNewPost() {
  var nicknameEl = document.getElementById('newpost-nickname');
  var titleEl = document.getElementById('newpost-title');
  var contentEl = document.getElementById('newpost-content');
  var categoryEl = document.getElementById('newpost-category');
  var moduleEl = document.getElementById('newpost-module');
  var tagsEl = document.getElementById('newpost-tags');
  var errorEl = document.getElementById('newpost-error');

  var nickname = nicknameEl.value.trim();
  var title = titleEl.value.trim();
  var content = contentEl.value.trim();
  var category = categoryEl.value;
  var moduleName = moduleEl.value;
  var tagsRaw = tagsEl.value.trim();

  // validation
  if (!nickname || !title || !content) {
    errorEl.style.display = 'block';
    errorEl.textContent = '닉네임, 제목, 내용을 모두 입력해주세요.';
    if (!nickname) nicknameEl.style.borderColor = '#dc2626';
    if (!title) titleEl.style.borderColor = '#dc2626';
    if (!content) contentEl.style.borderColor = '#dc2626';
    setTimeout(function(){ errorEl.style.display='none'; nicknameEl.style.borderColor=''; titleEl.style.borderColor=''; contentEl.style.borderColor=''; }, 2500);
    return;
  }

  // build data
  var now = new Date();
  var y = now.getFullYear();
  var mo = ('0'+(now.getMonth()+1)).slice(-2);
  var d = ('0'+now.getDate()).slice(-2);
  var dateStr = y + '-' + mo + '-' + d;

  var safeTitle = title.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  var avatarLetter = nickname.charAt(0).toUpperCase();
  var safeNickname = nickname.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  var safeContent = content.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\n/g,'<br>');
  var tags = tagsRaw ? tagsRaw.split(',').map(function(t){ return t.trim(); }).filter(function(t){ return t.length > 0; }) : [moduleName];
  if (tags.indexOf(moduleName) === -1) tags.unshift(moduleName);

  var threadId = nextThreadId++;
  var avatarClass = avatarColors[threadId % avatarColors.length];
  var badge = catBadgeMap[category] || catBadgeMap['discuss'];

  // add to threadData
  threadData[threadId] = {
    title: safeTitle,
    badge: badge,
    avatar: avatarLetter, avatarClass: avatarClass,
    author: safeNickname, date: dateStr, comments: 0,
    tags: tags,
    content: '<p>' + safeContent + '</p>',
    commentsList: [],
    _userCreated: true,
    _category: category,
    _moduleName: moduleName
  };

  // build thread HTML and prepend to forum-threads list
  //var badgeText = categoryEl.options[categoryEl.selectedIndex].text.split('(')[0].trim().toUpperCase();
  var badgeText = 'QUESTION';

  var badgeClass = catBadgeClassMap[category] || 'badge-discuss';
  var threadHtml =
    '<div class="forum-thread" data-cat="' + category + '" onclick="openThreadDetail(' + threadId + ')" style="animation:fadeInNew 0.4s ease;">' +
      '<div class="thread-avatar ' + avatarClass + '">' + avatarLetter + '</div>' +
      '<div class="thread-body">' +
        '<div class="thread-title-row">' +
          '<span class="thread-title">' + safeTitle + '</span>' +
          '<span class="thread-badge ' + badgeClass + '">' + badgeText + '</span>' +
        '</div>' +
        '<div class="thread-meta"><span>' + safeNickname + '</span><span>·</span><span>' + moduleName + ' / ' + tags.slice(1).join(' / ') + '</span></div>' +
      '</div>' +
      '<div class="thread-stats"><span class="thread-stat-num">💬 0</span><span class="thread-time">' + dateStr + '</span></div>' +
    '</div>';

  var forumThreads = document.querySelector('.forum-threads');
  // insert after pinned posts (first child that is not pinned), or at beginning
  var firstNonPinned = forumThreads.querySelector('.forum-thread:not(.pinned)');
  if (firstNonPinned) {
    firstNonPinned.insertAdjacentHTML('beforebegin', threadHtml);
  } else {
    forumThreads.insertAdjacentHTML('beforeend', threadHtml);
  }

  // update thread count text
  /*var countText = document.querySelector('.forum-header p');
  if (countText) {
    var match = countText.textContent.match(/총\s*(\d+)/);
    if (match) {
      var newCount = parseInt(match[1]) + 1;
      countText.textContent = countText.textContent.replace(/총\s*\d+/, '총 ' + newCount);
    }
  }*/

  // reset form and close
  nicknameEl.value = '';
  titleEl.value = '';
  contentEl.value = '';
  tagsEl.value = '';
  //categoryEl.selectedIndex = 0;
  categoryEl.value = 'question';
  moduleEl.selectedIndex = 0;
  errorEl.style.display = 'none';
  closeModal('modal-newpost');
  updateForumCount();
  saveUserPosts();
  // auto-open the new post
  setTimeout(function(){ openThreadDetail(threadId); }, 300);
}

var currentThreadId = null;

function openThreadDetail(threadId) {
  currentThreadId = threadId;
  var t = threadData[threadId];
  if (!t) return;
  var tagsHtml = t.tags.map(function(tag) { return '<span class="thread-detail-tag">' + tag + '</span>'; }).join('');
  var commentsHtml = buildCommentsHtml(t);
    var isQuestion = (t.badge.indexOf('QUESTION') !== -1);
  var deleteBtn = isQuestion ? '<button onclick="deleteThread(' + threadId + ')" style="margin-left:auto;font-size:11px;font-weight:600;color:#dc2626;background:none;border:1px solid #fecaca;padding:5px 12px;border-radius:6px;cursor:pointer;transition:all 0.15s;" onmouseover="this.style.background=\'#fef2f2\'" onmouseout="this.style.background=\'none\'">🗑 삭제</button>' : '';
  document.getElementById('thread-detail-body').innerHTML =
    '<div class="thread-detail-header"><div class="thread-detail-avatar ' + t.avatarClass + '">' + t.avatar + '</div><div class="thread-detail-info"><div class="thread-detail-title">' + t.title + '</div><div class="thread-detail-meta">' + t.badge + '<span><strong>' + t.author + '</strong></span><span>' + t.date + '</span><span>💬 ' + t.comments + '개 댓글</span>' + deleteBtn + '</div></div></div>' +
    '<div class="thread-detail-content">' + t.content + '</div>' +
    '<div class="thread-detail-tags">' + tagsHtml + '</div>' +
    '<div class="thread-comments-section" id="thread-comments-list"><h3>💬 댓글 (' + t.commentsList.length + ')</h3>' + commentsHtml + '</div>' +
    '<div class="thread-reply-box"><div style="display:flex;gap:10px;margin-bottom:10px;"><input type="text" id="comment-nickname" class="form-input" placeholder="닉네임" maxlength="20" style="flex:0 0 160px;font-size:13px;padding:10px 12px;"></div><textarea id="thread-reply-textarea" placeholder="댓글을 작성해주세요..."></textarea><div class="thread-reply-actions"><button class="btn-primary" style="font-size:13px;padding:9px 20px;" onclick="submitComment()">댓글 등록</button></div></div>';
  openModal('modal-thread-detail');
  setTimeout(function(){ var ta = document.getElementById('thread-reply-textarea'); if(ta) ta.focus(); }, 300);
}

function deleteThread(threadId) {
  if (!confirm('이 질문을 삭제하시겠습니까?')) return;

  // remove from DOM list
  var threadEls = document.querySelectorAll('.forum-thread');
  threadEls.forEach(function(el) {
    if (el.getAttribute('onclick') && el.getAttribute('onclick').indexOf('openThreadDetail(' + threadId + ')') !== -1) {
      el.style.animation = 'fadeOutThread 0.3s ease forwards';
      setTimeout(function(){ el.remove(); }, 300);
    }
  });

  // remove from data
  delete threadData[threadId];
  saveUserPosts();

  // update thread count
  /*var countText = document.querySelector('#comm-forum .forum-header p');
  if (countText) {
    var match = countText.textContent.match(/총\s*(\d+)/);
    if (match) {
      var newCount = Math.max(0, parseInt(match[1]) - 1);
      countText.textContent = countText.textContent.replace(/총\s*\d+/, '총 ' + newCount);
    }
  }*/
  setTimeout(function(){ updateForumCount(); }, 350);
  // close modal
  closeModal('modal-thread-detail');
}

function buildCommentsHtml(t) {
  return t.commentsList.map(function(c) {
    return '<div class="thread-comment"><div class="comment-avatar ' + c.avatarClass + '">' + c.avatar + '</div><div class="comment-body"><div class="comment-header"><span class="comment-author">' + c.author + '</span><span class="comment-time">' + c.time + '</span></div><div class="comment-text">' + c.text + '</div></div></div>';
  }).join('');
}

function submitComment() {
  var nicknameEl = document.getElementById('comment-nickname');
  var textarea = document.getElementById('thread-reply-textarea');
    if (!textarea || !nicknameEl) return;
  var nickname = nicknameEl.value.trim();
  var text = textarea.value.trim();
 if (!nickname || !text) {
    if (!nickname) nicknameEl.style.borderColor = '#dc2626';
    if (!text) textarea.style.borderColor = '#dc2626';
    setTimeout(function(){ nicknameEl.style.borderColor = ''; textarea.style.borderColor = ''; }, 1500);
    return;
  }
  var t = threadData[currentThreadId];
  if (!t) return;

  // format current time
  var now = new Date();
  var y = now.getFullYear();
  var mo = ('0' + (now.getMonth()+1)).slice(-2);
  var d = ('0' + now.getDate()).slice(-2);
  var h = ('0' + now.getHours()).slice(-2);
  var mi = ('0' + now.getMinutes()).slice(-2);
  var timeStr = y + '-' + mo + '-' + d + ' ' + h + ':' + mi;

// escape HTML
  var safeText = text.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\n/g,'<br>');
  var safeNick = nickname.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  var avatarLetter = nickname.charAt(0).toUpperCase();
  var avatarColors = ['avatar-blue','avatar-teal','avatar-purple','avatar-orange','avatar-green'];
  var avatarClass = avatarColors[Math.floor(Math.random() * avatarColors.length)];

  var newComment = { avatar: avatarLetter, avatarClass: avatarClass, author: safeNick, time: timeStr, text: safeText };
  t.commentsList.push(newComment);
  t.comments = t.comments + 1;

  // update comments section
  var commentsSection = document.getElementById('thread-comments-list');
  if (commentsSection) {
    commentsSection.innerHTML = '<h3>💬 댓글 (' + t.commentsList.length + ')</h3>' + buildCommentsHtml(t);
  }

  // update header comment count
  var metaSpans = document.querySelectorAll('.thread-detail-meta span');
  metaSpans.forEach(function(span) {
    if (span.textContent.indexOf('개 댓글') !== -1) {
      span.textContent = '💬 ' + t.comments + '개 댓글';
    }
  });

  // update forum list comment count
  var threadEls = document.querySelectorAll('.forum-thread');
  if (threadEls[currentThreadId - 1]) {
    var statNum = threadEls[currentThreadId - 1].querySelector('.thread-stat-num');
    if (statNum) statNum.textContent = '💬 ' + t.comments;
  }

  // clear textarea (keep nickname)
  textarea.value = '';

  // save to localStorage if user-created post
  if (t._userCreated) saveUserPosts();

  // scroll to new comment
  var allComments = commentsSection.querySelectorAll('.thread-comment');
  if (allComments.length > 0) {
    allComments[allComments.length - 1].scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

function updateForumCount() {
  var threads = document.querySelectorAll('.forum-thread');
  var counts = {};
  threads.forEach(function(t) {
    var cat = t.dataset.cat;
    if (cat) counts[cat] = (counts[cat] || 0) + 1;
  });
  var catNames = { 'announce': '공지', 'question': '질문', 'discuss': '토론', 'contrib': '기여', 'roadmap': '로드맵' };
  var parts = [];
  var order = ['announce', 'question', 'discuss', 'contrib', 'roadmap'];
  order.forEach(function(key) {
    if (counts[key]) parts.push(catNames[key] + ' ' + counts[key] + '개');
  });
  var el = document.getElementById('forum-count-text');
  if (el) el.textContent = parts.join(', ');
}

function filterForum(btn, cat) {
  document.querySelectorAll('.forum-cat-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.querySelectorAll('.forum-thread').forEach(t => {
    if (cat === 'all' || t.dataset.cat === cat) {
      t.style.display = '';
    } else {
      t.style.display = 'none';
    }
  });
  var qBtn = document.getElementById('btn-new-question');
  if (qBtn) qBtn.style.display = (cat === 'question') ? '' : 'none';
}

// ── Issue status filter ──
function filterIssue(btn, status) {
  document.querySelectorAll('.issue-filter-group:first-child .issue-filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.querySelectorAll('.issue-item').forEach(i => {
    if (i.dataset.status === status) {
      i.style.display = '';
    } else {
      i.style.display = 'none';
    }
  });
}

// ── Modal helpers ──
function openModal(id) {
  const modal = document.getElementById(id);
  if (modal) {
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  }
}
function closeModal(id) {
  const modal = document.getElementById(id);
  if (modal) {
    modal.style.display = 'none';
    document.body.style.overflow = '';
  }
}

// ── Close modal on Escape key ──
document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay').forEach(m => {
      m.style.display = 'none';
    });
    document.body.style.overflow = '';
  }
});
// ── GitHub Stats Auto-Fetch with localStorage Cache ──
document.addEventListener('DOMContentLoaded', function () {
  (function () {
    var org = 'openkcloud';
    var repo = 'openkcloud';
    var CACHE_KEY = 'okc_gh_stats_v2';
    var CACHE_TTL = 60 * 60 * 1000; // 1시간

    var ghHeaders = {
      'Accept': 'application/vnd.github.v3+json'
    };

    function ghFetch(url) {
      return fetch(url, { headers: ghHeaders });
    }

    function formatNumber(value) {
    if (
      value === undefined ||
      value === null ||
      value === '' ||
      value === '–' ||
      value === '-'
    ) {
      return '–';
    }

    var num = Number(value);

    if (!Number.isFinite(num)) {
      return '–';
    }

    return num.toLocaleString('en-US');
  }

    function applyStats(data) {
      var el = document.getElementById('gh-repo-stats');

      if (el) {
        var spans = el.querySelectorAll('span');

        if (spans[0]) spans[0].textContent = '⭐ Stars: ' + formatNumber(data.stars);
        if (spans[1]) spans[1].textContent = '🍴 Forks: ' + formatNumber(data.forks);
        if (spans[2]) spans[2].textContent = '📝 Commits: ' + formatNumber(data.commits);
        if (spans[3]) {spans[3].textContent ='🌿 ' + formatNumber(data.branches) + ' Branch · ' + formatNumber(data.tags) + ' Tag';}
        if (spans[4]) spans[4].textContent = data.langText || '💻 Languages: –';
      }

      var ghRepos = document.getElementById('gh-repos');
      var ghStars = document.getElementById('gh-stars');
      var ghForks = document.getElementById('gh-forks');
      var ghCommits = document.getElementById('gh-commits');

      if (ghRepos) ghRepos.textContent = formatNumber(data.repoCount);
      if (ghStars) ghStars.textContent = formatNumber(data.stars);
      if (ghForks) ghForks.textContent = formatNumber(data.forks);
      if (ghCommits) ghCommits.textContent = formatNumber(data.commits);
    }

    function applyFallback() {
      applyStats({
        repoCount: null,
        stars: null,
        forks: null,
        commits: null,
        branches: null,
        tags: null,
        langText: '💻 Languages: –'
      });
    }

    async function fetchAllOrgRepos() {
      var allRepos = [];
      var page = 1;

      while (true) {
        var url = 'https://api.github.com/orgs/' + org + '/repos?type=public&per_page=100&page=' + page;
        var res = await ghFetch(url);

        if (!res.ok) {
          throw new Error('GitHub org repos API error: ' + res.status);
        }

        var data = await res.json();

        if (!Array.isArray(data) || data.length === 0) {
          break;
        }

        allRepos = allRepos.concat(data);

        if (data.length < 100) {
          break;
        }

        page += 1;
      }

      return allRepos;
    }

    async function getCountFromPaginatedEndpoint(url) {
      var res = await ghFetch(url + '?per_page=1');

      if (!res.ok) {
        return 0;
      }

      var link = res.headers.get('Link') || '';
      var match = link.match(/[?&]page=(\d+)>;\s*rel="last"/);

      if (match) {
        return parseInt(match[1], 10);
      }

      var data = await res.json();
      return Array.isArray(data) ? data.length : 0;
    }

    function buildLanguageText(languages) {
      var total = 0;

      Object.keys(languages).forEach(function (lang) {
        total += languages[lang];
      });

      if (!total) {
        return '💻 Languages: –';
      }

      var sorted = Object.keys(languages).sort(function (a, b) {
        return languages[b] - languages[a];
      });

      var icons = {
        'Python': '🐍',
        'Go': '🔵',
        'JavaScript': '🟡',
        'TypeScript': '🔷',
        'Shell': '🐚',
        'CSS': '🎨',
        'HTML': '🌐',
        'Dockerfile': '🐳',
        'Makefile': '⚙️'
      };

      var topLang = sorted[0];
      var icon = icons[topLang] || '💻';

      var parts = sorted.slice(0, 3).map(function (lang) {
        var percent = (languages[lang] / total * 100).toFixed(1);
        return lang + ' ' + percent + '%';
      });

      return icon + ' ' + parts.join(' · ');
    }

    async function collectStats() {
      var statsEl = document.getElementById('gh-repo-stats');

      if (!statsEl) {
        return;
      }

      try {
        var cached = JSON.parse(localStorage.getItem(CACHE_KEY));

        if (cached && cached.timestamp && cached.data && Date.now() - cached.timestamp < CACHE_TTL) {
          applyStats(cached.data);
          return;
        }
      } catch (e) {
        // 캐시 무시
      }

      try {
        var repos = await fetchAllOrgRepos();

        var totalStars = 0;
        var totalForks = 0;

        repos.forEach(function (r) {
          totalStars += r.stargazers_count || 0;
          totalForks += r.forks_count || 0;
        });

        var repoBase = 'https://api.github.com/repos/' + org + '/' + repo;

        var repoInfoRes = await ghFetch(repoBase);
        var languagesRes = await ghFetch(repoBase + '/languages');

        var repoInfo = repoInfoRes.ok ? await repoInfoRes.json() : {};
        var languages = languagesRes.ok ? await languagesRes.json() : {};

        var commitCount = await getCountFromPaginatedEndpoint(repoBase + '/commits');
        var branchCount = await getCountFromPaginatedEndpoint(repoBase + '/branches');
        var tagCount = await getCountFromPaginatedEndpoint(repoBase + '/tags');

        var statsData = {
          repoCount: repos.length,
          stars: totalStars,
          forks: totalForks,
          commits: commitCount,
          branches: branchCount,
          tags: tagCount,
          langText: buildLanguageText(languages)
        };

        applyStats(statsData);

        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify({
            timestamp: Date.now(),
            data: statsData
          }));
        } catch (e) {
          // localStorage 저장 실패 무시
        }

      } catch (error) {
        console.error('GitHub stats fetch failed:', error);
        applyFallback();
      }
    }

    collectStats();
  })();
});

// ── Initial reveal ──
triggerReveal();

// ── 최초 로드 시 URL 해시에 맞는 페이지/기사로 이동 (직링크 진입) ──
if (location.hash) {
  handleRoute();
}
