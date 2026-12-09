/*!
 * i18n.template.js v2.1 — KO/EN bilingual overlay, zero network requests.
 *
 *   <script src="./i18n.js" data-base="ko" data-slot=".topbar__inner" data-theme="light" defer></script>
 *
 * Language resolution, highest priority first:
 *   1. URL            ?lang=ko | ?lang=en      (explicit; remembered for this browser)
 *   2. localStorage   i18n-lang                (the visitor pressed KO | EN)
 *   3. automatic      timezone Asia/Seoul or navigator.language "ko*" → ko, else en
 * Search/preview bots are left on the base language so the Korean original stays indexed.
 *
 * The KO/EN control sits in the header (data-slot); on ≤640px, or inside a header that
 * has backdrop-filter/transform, it moves to <body> as a fixed 44×44 pill (a fixed child
 * of a filtered element would be positioned by that element, not the viewport).
 * <html lang> and data-lang are set synchronously so hub-nav.js (which watches them)
 * follows without extra wiring.
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"/ 100": "/ 100",
"0.4초": "0.4 s",
"01 — 자막": "01 — Subtitles",
"02 — 점수": "02 — Score",
"03 — 리듬": "03 — Rhythm",
"04 — 목록": "04 — List",
"05 — 할 일": "05 — To fix",
"06 — 보고서": "06 — Report",
"07 — 규칙": "07 — Rules",
"14": "14",
"1곳": "1",
"27.5": "27.5",
"33초": "33 s",
"4": "4",
"8자/초·20자/줄 같은 값은 방송·영상 납품에서 흔히 쓰는 실무 기준을 이 도구가 정한 값입니다. 방송사·플랫폼·OTT의 납품 규격이 다르면 그 기준이 우선합니다. 이 도구는 규격 심사를 대신하지 않습니다.": "Values such as 8 cps and 20 characters a line are this tool's own reading of common broadcast delivery practice. Where a broadcaster, platform or OTT has its own specification, that one wins. This tool does not stand in for a specification review.",
"CSV 저장": "Save CSV",
"Captioncheck 홈": "Captioncheck home",
"GitHub 저장소": "GitHub repository",
"MIT 라이선스": "MIT licence",
"Markdown 저장": "Save Markdown",
"RULE 1": "RULE 1",
"RULE 2": "RULE 2",
"RULE 3": "RULE 3",
"SRT나 VTT를 그대로 넣으면 초당 글자수가 너무 높은 자막, 한 줄이 넘치는 자막, 0.4초 만에 지나가는 자막, 다음 자막을 침범한 자막, 두 줄의 균형이 무너진 자막을 찾습니다. 자막 번호와 함께 남기고, 규격에 맞춘 사본을 만들어 줍니다.": "Paste SRT or VTT as it is and Captioncheck finds cues with too many characters per second, lines that overflow, cues gone in 0.4 seconds, cues that run into the next one, and two lines out of balance. It leaves them with cue numbers and prepares a copy that fits the rules.",
"SRT와 WebVTT를 모두 읽습니다. 번호 줄이 없어도 시간 줄만 있으면 됩니다. 붙여넣은 자막은 저장되지도 전송되지도 않습니다.": "Reads both SRT and WebVTT. Time lines alone are enough; cue numbers are optional. Nothing is stored or sent.",
"© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Changgi Song · MIT License · no data processing (no server)",
"—": "—",
"가로축은 영상 길이입니다. 막대 하나가 자막 하나이고, 색은 읽기 속도입니다. 회색 틈이 거의 없이 붙어 있으면 숨 쉴 자리가 없는 자막입니다.": "The horizontal axis is the video length. One bar is one cue and the colour is reading speed. Where bars sit together with almost no gap, there is no room to breathe.",
"가장 빠른 자막": "Fastest cue",
"가장 짧은 표시": "Shortest on screen",
"값": "Value",
"겹친 자막": "Overlapping cues",
"겹침": "Overlap",
"고친 자막 내려받기": "Download fixed subtitles",
"고친 자막은 긴 줄을 나누고, 1초보다 짧은 자막을 늘리고, 겹친 끝을 당기고, 빈 자막을 뺍니다. 말을 줄이거나 번역을 고치는 일은 사람이 합니다. 표본은 합성이며, 붙여넣은 자막은 전송되지 않습니다.": "The fixed copy splits long lines, lengthens cues under a second, pulls overlapping ends back and drops empty cues. Cutting words or fixing a translation is left to a person. Samples are synthetic, and pasted subtitles are never sent.",
"고친 자막은 화면 안에서만 만들어 별도 파일로 내려받습니다. 붙여넣은 자막은 저장·전송하지 않으며, 표본은 가상 기관의 합성 대본입니다. 원본 파일을 덮어쓰지 않습니다.": "The fixed copy is made inside the page and downloaded as a separate file. Pasted subtitles are neither stored nor sent, and every sample is a synthetic script for a fictional organisation. The original file is never overwritten.",
"고칠 것": "Fix",
"고칠 자막 4개": "4 cues to fix",
"규격 점수": "Specification score",
"규칙": "Rules",
"균형": "Balance",
"글자": "Chars",
"기준값은 이 도구의 것": "The limits are this tool's own",
"길이": "Length",
"끝": "End",
"남은 확인 목록": "Remaining checklist",
"낮음": "Low",
"내 자막 넣기": "Add my subtitles",
"높음": "High",
"두 번째 자막입니다": "Second cue",
"리듬": "Rhythm",
"만든 사람": "Made by",
"목록": "List",
"무엇을 먼저 고칠까": "What to fix first",
"무엇을 세고, 무엇은 세지 않는가": "What it counts, and what it does not",
"문장": "Text",
"문장 복사": "Copy sentences",
"문장마다 그 숫자가 나온 조건(자막 수·언어 기준·판정 규칙)을 함께 적습니다. 고친 자막은 원본을 덮어쓰지 않는 별도 파일로 내려받습니다.": "Every sentence carries its condition: the cue count, the language limits, the rule date. The fixed copy is downloaded as a separate file, never over the original.",
"바닥글 링크": "Footer links",
"바로 점검하기": "Check a sample",
"발견한 것": "What was found",
"버전 v1.0.0 · 외부 CDN 0 · 정적 페이지": "Version v1.0.0 · no external CDN · static page",
"번호": "No.",
"보고서": "Report",
"보통": "Medium",
"비우기": "Clear",
"사용 안내": "How to use",
"설치": "install",
"속도": "Speed",
"숫자에 조건을 붙여": "Put conditions on the numbers",
"시간": "Time",
"시간은 시:분:초,밀리초 또는 분:초.밀리초로 읽습니다. 지금 화면 언어의 기준(한국어 8자/초·20자/줄, English 15자/초·42자/줄)으로 판정합니다.": "Times are read as hh:mm:ss,ms or mm:ss.ms. The limits follow the page language: Korean 8 cps and 20 characters a line, English 15 cps and 42 characters a line.",
"시작": "Start",
"실패": "Fail",
"심각도 필터": "Severity filter",
"여덟 축": "Eight axes",
"여유": "Clear",
"오늘 고칠 세 가지": "Three things to fix today",
"원본은 그대로": "The original stays as it is",
"이 도구는 브라우저에서 자막을 셉니다. JavaScript를 켜 주세요.": "This tool counts subtitles in your browser. Turn on JavaScript.",
"인쇄 · PDF": "Print · PDF",
"읽는 시간만 봄": "Reading time only",
"읽히는 속도로": "at a speed you can read",
"자막": "Cues",
"자막 14개": "14 cues",
"자막 14개 · 발견 19": "14 cues · 19 findings",
"자막 규격 점검": "Subtitle specification review",
"자막 넣기로 바로 가기": "Skip to subtitles",
"자막 띠": "Cue strip",
"자막 파일": "Subtitle file",
"자막 파일 고르기": "Choose a subtitle file",
"자막마다 남은 판정": "The verdict left on each cue",
"자막은,": "Subtitles,",
"자막을 그대로 넣으세요": "Paste the subtitles as they are",
"자막의 읽기 속도·줄 길이·표시 시간·겹침을 자막 번호와 함께 정리하고 고친 사본을 만드는 정적 페이지입니다. 원본 자막을 고치거나 어디로 보내지 않습니다.": "A static page that lists reading speed, line length, time on screen and overlaps by cue number and prepares a fixed copy. It does not change the original subtitles or send them anywhere.",
"자막이 지나가는 리듬": "The rhythm the cues keep",
"전송": "sent",
"전체": "All",
"점 만점": "points",
"점검하기": "Check",
"점수": "Score",
"점수는 여덟 축의 합입니다. 점수와 별도로, 이 도구가 판정하지 못한 것(발화와의 일치, 번역의 정확성, 낭독 속도)을 항상 함께 적습니다.": "The score is the sum of eight axes. Apart from the score, it always states what it cannot judge: whether the text matches the speech, whether the translation is right, and how fast the voice reads.",
"점수를 가장 많이 잃은 축부터 정합니다. 고치는 순서는 언제나 같습니다 — 시간을 늘릴 수 있으면 늘리고, 안 되면 말을 줄입니다.": "It starts with the axis that lost the most points. The order is always the same: borrow time when you can, cut words when you cannot.",
"주요 섹션": "Main sections",
"줄": "Lines",
"줄길이": "Length",
"줄수": "Lines",
"첫 번째 자막입니다": "First cue",
"초": "Sec",
"초당 글자수(한국어 8·영어 15), 한 줄 길이(20자·42자), 줄 수(2줄), 표시 시간(0.8초~7초), 자막 사이 틈(0.08초), 두 줄 균형(35%), 겹침·역순, 빈 자막·태그·겹낱자·말줄임을 셉니다. 발화와 자막이 맞는지, 번역이 정확한지, 성우가 그 속도로 읽는지는 판정하지 않습니다.": "It counts characters per second (Korean 8, English 15), line length (20 and 42 characters), line count (two), time on screen (0.8 to 7 seconds), the gap between cues (0.08 s), two-line balance (35%), overlap and order, empty cues, tags, broken characters and repeated ellipses. It does not judge whether the text matches the speech, whether the translation is right, or how fast the voice reads.",
"초당 글자수는 공백을 뺀 글자 수를 표시 시간으로 나눈 값입니다. 같은 말도 화면에 머무는 시간이 짧으면 읽히지 않습니다.": "Characters per second is the count without spaces divided by the time on screen. The same words go unread when they stay too briefly.",
"최대 CPS": "Max CPS",
"축": "axes",
"틈": "Gaps",
"판정": "Verdict",
"판정 규칙": "How it judges",
"표본 · 한빛시 기록원 소개 영상": "Sample · Hanbit City Archives, introduction video",
"표본 — 손볼 자막": "Sample — cues to fix",
"표본 — 정리된 자막": "Sample — tidy cues",
"표본 자막 점검 요약": "Sample subtitle check summary",
"할 일": "To fix",
"확인": "Check",
"확인할 자리": "Place to check"
};
  var RULES = [];
  var TITLE_EN = "Captioncheck — Subtitles at a speed you can read";
  var META_EN = {"description": "Paste SRT or VTT and Captioncheck finds cues that run too fast, lines that overflow, cues that flash by, overlaps and unbalanced lines — with cue numbers and a fixed copy. Subtitles never leave the browser.", "og:locale": "en_US", "og:title": "Subtitles at a speed you can read", "og:description": "Characters per second, line length, time on screen and overlaps, judged per cue, with a fixed SRT. Nothing is uploaded.", "twitter:title": "Captioncheck — Subtitles at a speed you can read", "twitter:description": "Find the cues that cannot be read, by number, and get a fixed copy. Inside your browser.", "og:image:alt": "Captioncheck screen — a rhythm strip of cues and a specification score"};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
