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
"01 — 대장": "01 — Ledger",
"02 — 판정": "02 — Verdict",
"03 — 지적별": "03 — By finding",
"04 — 할 일": "04 — To do",
"05 — 보고서": "05 — Report",
"06 — 규칙": "06 — Rules",
"12행 · 17열": "12 rows · 17 columns",
"75–90점": "75–90",
"75점 미만": "under 75",
"90점 미만": "under 90",
"90점 이상": "90 and above",
"CSV 저장": "Save CSV",
"F-01 견적": "F-01 quotes",
"F-02 정산": "F-02 settlement",
"F-03 파기": "F-03 disposal",
"Followup — 지적은 실제로 고쳐졌나": "Followup — was the finding actually fixed",
"Followup 홈": "Followup home",
"Followup 화면 — 감사 지적 대장의 여덟 신호 판정": "Followup — eight signals on an audit finding ledger",
"GitHub 저장소": "GitHub repository",
"MIT 라이선스": "MIT licence",
"Markdown 저장": "Save Markdown",
"© 2026 송창기 · MIT License · 개인정보 처리 없음": "© 2026 Song Chang-gi · MIT License · no personal data processed",
"· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
"가장 낮은 행": "lowest row",
"감사 지적 대장의 지적마다 처분 구분·근거, 개선기한, 담당, 조치 상태, 증빙, 재발, 보고·공개를 여덟 신호로 판정하고 기한을 넘긴 지적과 증빙 없는 완료를 행 번호로 짚어 줍니다. 대장은 브라우저를 떠나지 않습니다.": "Judge every audit finding on measure and basis, due date, owner, action status, evidence, recurrence and reporting in eight signals, and see a finding past its date and a completion with no evidence by row number. The ledger never leaves the browser.",
"감사 지적 대장의 지적마다 처분 구분·근거, 개선기한, 담당, 조치 상태, 증빙, 재발, 보고·공개를 여덟 신호로 판정하고 기한을 넘긴 지적을 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that judges every audit finding on measure and basis, due date, owner, action status, evidence, recurrence and reporting in eight signals, and points at the findings past their date. It neither stores nor sends the ledger anywhere.",
"감사 지적 대장의 지적마다 처분 구분과 근거, 개선기한, 담당, 조치 상태, 증빙, 재발, 보고·공개를 여덟 신호로 판정합니다. 기한을 넘겨 끝난 시정, 증빙 없이 완료로 적힌 조치, 두 해에 걸쳐 되풀이된 지적을 행 번호로 짚고 고칠 순서를 남깁니다. 대장은 저장되지도 전송되지도 않습니다.": "For every finding in an audit ledger, Followup judges eight signals: measure and basis, due date, owner, action status, evidence, recurrence, and reporting. A correction finished after its date, a completion written down with no evidence, and a finding repeated across two years are listed with row numbers and an order to fix. The ledger is neither stored nor sent.",
"감사 지적 조치 판정": "Audit finding follow-through",
"감사 지적의 기한·조치·증빙·재발을 여덟 신호로. 대장은 전송되지 않습니다.": "Deadline, action, evidence and recurrence of audit findings on eight signals. The ledger is never sent.",
"같은 기준 제31조는 제출된 이행결과를 검토하고 보완자료를 요구하거나 이행을 독촉할 수 있게 하며, 정당한 사유 없이 이행하지 않으면 다시 감사할 수 있게 합니다. 완료로 적힌 지적에 증빙이 없거나 이행결과 보고일이 없으면, 조치가 있었어도 그것을 확인할 방법이 없습니다. 공개 여부는 같은 기준 제29조와 기관의 공개 계획을 따릅니다.": "Article 31 of the same standards lets the audit body review the reported result, ask for supporting material or press for implementation, and audit again where there is no just reason for inaction. When a finding marked done has no evidence or no date the result was reported, there is no way to confirm the action even if it happened. Publication follows Article 29 and the agency's disclosure plan.",
"개선": "improvement",
"규칙": "Rules",
"기한": "Due",
"기한 경과": "past due",
"기한 준수": "Deadline",
"기한 초과": "late",
"기한을 넘긴 시정, 증빙 없는 완료, 되풀이된 지적을 지적마다 짚습니다.": "A correction finished late, a completion with no evidence, a finding that came back — caught finding by finding.",
"끝났다는 말에는 증빙과 보고가 따라야": "“Done” needs evidence and a report behind it",
"낮음": "Low",
"내 대장 넣기": "Try my own ledger",
"높음": "High",
"대장": "Ledger",
"대장 파일 고르기": "Choose a ledger file",
"대장은 남지 않는다": "The ledger does not stay",
"막대 하나가 지적 한 건이고, 길이는 그 행의 점수입니다. 점수가 낮은 지적부터 고치면 대장 전체가 가장 빨리 올라갑니다. 90점 아래 행은 표시를 붙였습니다.": "One bar is one finding, and its length is that row's score. Fixing the lowest scores first lifts the whole ledger fastest. Rows under 90 are marked.",
"만든 사람": "Made by",
"머리글 예 — 지적번호, 감사명, 지적일, 지적내용, 처분구분, 근거조항, 개선기한, 담당부서, 담당자, 조치상태, 조치일, 조치내용, 증빙, 유형, 재발여부, 보고일, 공개여부. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — Finding ID, Audit, Found on, Finding, Measure, Basis, Due, Department, Assignee, Status, Done on, Action, Evidence, Type, Recurrence, Reported on, Public. Slightly different column names are recognised, and missing columns are skipped.",
"머리글 한 줄과 지적 한 건당 한 줄입니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 처분 구분은 시정·개선·주의·권고·통보·고발·징계·변상 가운데, 조치 상태는 완료·진행·미착수 가운데 하나로 적어 주세요. 증빙은 자료 이름을 적으면 되고, 재발 여부와 공개 여부는 예·아니오로 적습니다. 대장은 브라우저 안에서만 읽습니다.": "One header line, then one line per finding. Commas and tabs both work, and a table copied from a spreadsheet can be pasted as it is. Write the measure as correction, improvement, caution, recommendation, notice, accusation, discipline or restitution; the status as done, in progress or not started; the evidence as the name of the material; recurrence and publication as yes or no. The ledger is read inside the browser only.",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"문장 복사": "Copy the text",
"문제 유형 필터": "Problem filter",
"미조치": "open",
"미착수": "not started",
"바닥글 링크": "Footer links",
"바로 판정하기": "Try the sample",
"발견한 것": "What was found",
"버전": "Version",
"보고서": "Report",
"보통": "Medium",
"붙여넣은 대장은 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 기관(한빛구청)의 가상 대장이며, 실제 감사나 인물과 관계가 없습니다.": "A pasted ledger is read inside the browser and nothing is stored when the check ends. The report and CSV are created only when you save them yourself. Every sample is a fictional ledger of a fictional agency (Hanbit District Office) and has nothing to do with a real audit or real people.",
"비우기": "Clear",
"사용 안내": "How to use",
"숫자에 조건을 붙여": "Put the conditions under the number",
"시정": "correction",
"시정은 두 달, 개선·권고도 두 달": "Two months for a correction — and for improvement and recommendation",
"실제로 고쳐졌나": "was it actually fixed?",
"심각도 필터": "Severity filter",
"어느 지적부터 다시 볼까": "Which finding to look at first",
"여덟 신호": "Eight signals",
"여덟 신호 가운데 넷": "Four of the eight signals",
"완료": "done",
"이 대장은 지적을 끝까지 갔나": "Did this ledger carry the findings through?",
"이 도구는 대장에 적힌 글자만 셉니다. 조치가 실제로 있었는지, 증빙이 그 조치를 보여 주는지, 지적 내용이 타당했는지는 열어 보지 않습니다. 기관이 정한 감사 처리 기준과 처분요구의 성격에 따라 달리 판단할 수 있으므로, 낮은 점수는 “틀렸다”가 아니라 “사람이 다시 보라”는 뜻입니다. 이 페이지는 감사나 법률 자문이 아닙니다.": "This tool counts only what the ledger says. It does not open anything to see whether a measure was actually carried out, whether the evidence shows it, or whether the finding itself was sound. An agency's own audit rules and the nature of the measure can lead to a different judgement, so a low score means “a person should look again”, not “this is wrong”. This page is not an audit or legal advice.",
"이 도구는 브라우저에서 대장을 판정합니다. JavaScript를 켜 주세요.": "This tool checks the ledger in your browser. Please turn on JavaScript.",
"이번에 고칠 세 가지": "Three things to fix now",
"이행 점수": "Follow-through score",
"인쇄 · PDF": "Print · PDF",
"자체감사기준 제28조제2항은 시정요구를 2개월 안에 처리하고 결과를 회보하도록, 개선요구·권고·통보는 2개월 안에 조치하거나 집행계획을 먼저 회보하도록 정합니다. 징계·문책은 1개월, 변상은 3개월입니다. 이 도구는 지적일과 처분 구분으로 그 기한을 계산해, 적힌 기한이 지나치게 늘어나 있거나 조치가 기한을 넘겼는지를 봅니다.": "Article 28(2) of the Self-Audit Standards requires a correction to be handled and reported within two months, and an improvement, recommendation or notice to be acted on — or an implementation plan reported first — within two months. Discipline is one month and restitution three. This tool computes that period from the finding date and the measure, then checks whether the written due date is stretched too far or the action ran past it.",
"재발": "Recurrence",
"전송": "sent",
"전체": "All",
"점수는 여덟 신호의 합입니다. 신호마다 그 신호가 걸리는 지적만 분모로 셉니다. 증빙과 보고는 완료로 적힌 지적에만 묻고, 조치가 끝난 지적의 기한 초과는 완료일과 기한을 견줍니다.": "The score is the sum of eight signals. Each signal counts only the findings it applies to: evidence and reporting are asked only of findings marked done, and a late completion is measured between the completion date and the due date.",
"점수를 가장 많이 잃은 신호부터 정합니다. 고친 뒤 같은 대장을 다시 넣어 점수와 지적 행 수가 어떻게 움직이는지 남기세요.": "Start with the signal that lost the most points. After fixing, put the same ledger back in and record how the score and the number of flagged rows moved.",
"조치": "Action",
"조치 내용": "Action",
"조치 완료": "fixed",
"주요 섹션": "Main sections",
"증빙": "Evidence",
"증빙 없음": "no evidence",
"지적": "Finding",
"지적 11건": "11 findings",
"지적 대장": "Finding ledger",
"지적 대장 넣기로 바로 가기": "Skip to the finding ledger",
"지적 수": "findings",
"지적마다 그 숫자가 나온 조건(지적 수, 적용한 기준과 그 근거)을 함께 적습니다. 이 보고서는 사람을 평가하지 않고, 다시 볼 지적과 자리를 정리할 뿐입니다.": "Every number is written with the conditions it came from — how many findings, which rule, and on what basis. This report does not evaluate anyone; it only lists the findings and places to look at again.",
"지적마다 한 줄이면 됩니다": "One line per finding is enough",
"지적별": "By finding",
"지적은 실제로 고쳐졌나": "Was the finding actually fixed?",
"지적은,": "The finding —",
"처분": "Measure",
"처분·기한·조치": "Measure, due date, action",
"판정": "Verdict",
"판정 규칙": "Verdict rules",
"판정 기준": "Verdict rules",
"판정 신호": "decision signals",
"판정하기": "Judge",
"표본 · 한빛구청 감사담당관 2026년 지적 대장": "Sample · Hanbit District Office, 2026 finding ledger",
"표본 — 기한을 넘긴 지적이 있는 대장": "Sample — a ledger with a finding past its date",
"표본 — 조치까지 끝난 대장": "Sample — a ledger fully acted on",
"표본 지적": "sample findings",
"표본 지적 대장 판정 요약": "Sample finding ledger verdict summary",
"할 일": "To do",
"행 평균": "row average",
"행별 점수": "Score by row",
"확인 목록": "Checklist"
};
  var RULES = [];
  var TITLE_EN = "Followup — was the finding actually fixed";
  var META_EN = {"og:locale": "en_US", "og:title": "Was the finding actually fixed", "og:description": "Deadline, action, evidence and recurrence of audit findings, judged on eight signals. The ledger is never sent.", "twitter:title": "Followup — was the finding actually fixed", "twitter:description": "A correction finished late, a completion with no evidence, a finding that came back — caught finding by finding.", "description": "Judge an audit finding ledger on measure and basis, due date, owner, action, evidence, recurrence, reporting and identity in eight signals, and see which findings passed their date or were closed without evidence. The ledger never leaves the browser."};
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
