/*!
 * followup.js — 감사 지적사항 조치 대장의 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거는 다음이다.
 *  · 「공공감사에 관한 법률」 제23조② — 감사결과에 변상명령, 징계·문책, 시정, 주의, 개선,
 *    권고, 고발 등의 처분 요구 또는 조치사항이 포함되어야 한다.
 *  · 같은 조 제3항 — 감사결과를 통보받은 기관의 장은 정당한 사유가 없으면 조치사항을
 *    이행하고 그 이행결과를 통보해야 한다.
 *  · 「중앙행정기관 및 지방자치단체 자체감사기준」(감사원규칙) 제25조 — 처분요구의 종류와 기준.
 *  · 같은 기준 제28조제2항 — 처리기한: 변상 3개월, 징계·문책 1개월, 시정 2개월,
 *    개선·권고·통보 2개월(집행에 2개월 이상 걸리면 집행계획을 먼저 회보).
 *  · 같은 기준 제29조(감사결과의 공개), 제31조(이행결과의 확인·보완자료 요구·독촉).
 *
 * 이 도구는 대장에 적힌 사실만 센다. 조치가 실제로 있었는지, 증빙이 진짜인지는 열어 보지 않는다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";

export const AXES = [
  { key: "identify", ko: "지적 식별", en: "Identity", max: 8 },
  { key: "type", ko: "처분 구분", en: "Measure type", max: 10 },
  { key: "deadline", ko: "기한 준수", en: "Deadline", max: 18 },
  { key: "owner", ko: "담당 지정", en: "Owner", max: 10 },
  { key: "action", ko: "조치 내용", en: "Action", max: 18 },
  { key: "evidence", ko: "증빙", en: "Evidence", max: 16 },
  { key: "repeat", ko: "재발", en: "Recurrence", max: 12 },
  { key: "report", ko: "보고·공개", en: "Reporting", max: 8 },
];

/* 처분요구별 기본 처리기한(개월) — 자체감사기준 제28조제2항 */
export const TERM_MONTHS = { restitution: 3, discipline: 1, correction: 2, improvement: 2, recommendation: 2, notice: 2, caution: 2, accusation: null, onsite: 0 };

const NONE = /^(없음|없|무|미기재|미정|해당\s*없음|해당없음|미해당|비해당|no|none|n|-|—|na|n\/a|not set)$/i;

const COLS = {
  id: ["지적번호", "지적id", "지적번호명", "번호", "id", "finding id"],
  audit: ["감사명", "감사", "감사종류", "감사구분", "audit", "audit name"],
  found: ["지적일", "지적일자", "통보일", "감사일", "found", "found on"],
  finding: ["지적내용", "지적사항", "내용", "지적", "finding", "issue"],
  type: ["처분구분", "처분요구", "처분", "요구구분", "type", "measure"],
  basis: ["근거조항", "근거", "관련법령", "법령", "basis"],
  due: ["개선기한", "처리기한", "조치기한", "이행기한", "기한", "due", "due date"],
  owner: ["담당부서", "부서", "소관부서", "소관", "owner", "department"],
  person: ["담당자", "담당", "책임자", "person", "assignee"],
  status: ["조치상태", "이행상태", "상태", "status", "measure status"],
  done: ["조치일", "완료일", "이행일", "done", "done on"],
  action: ["조치내용", "조치", "이행내용", "조치사항", "action"],
  evidence: ["증빙", "증빙자료", "증거", "증빙유무", "evidence"],
  kind: ["유형", "지적유형", "분야", "kind", "category"],
  repeat: ["재발여부", "재발", "반복", "repeat", "recurrence", "recurred"],
  reported: ["보고일", "회보일", "이행보고일", "결과보고일", "reported", "reported on"],
  public: ["공개여부", "공개", "공개여부값", "public"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const low = (s) => norm(s).toLowerCase();
const hkey = (s) => low(s).replace(/[\s·・.\-_/()[\]{}]/g, "");

function splitLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
}

function detectDelim(line) {
  const tabs = (line.match(/\t/g) || []).length;
  const commas = (line.match(/,/g) || []).length;
  return tabs > commas ? "\t" : ",";
}

export function parseCsvLine(line, delim) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((v) => v.trim());
}

function mapHeader(header) {
  const keys = header.map(hkey);
  const map = {};
  const used = new Set();
  for (const [field, aliases] of Object.entries(COLS)) {
    const idx = keys.findIndex((h, i) => !used.has(i) && aliases.some((a) => hkey(a) === h));
    if (idx >= 0) { map[field] = idx; used.add(idx); }
  }
  return map;
}

export function parseTable(text) {
  const lines = splitLines(text);
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines[0]);
  const header = parseCsvLine(lines[0], delim);
  const map = mapHeader(header);
  if (map.id === undefined && map.finding === undefined) return { ok: false, error: "header" };
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const pick = (k) => (map[k] === undefined ? "" : norm(cells[map[k]]));
    rows.push({
      i: rows.length + 1,
      line: i + 1,
      id: pick("id"),
      audit: pick("audit"),
      foundRaw: pick("found"),
      finding: pick("finding"),
      typeRaw: pick("type"),
      basisRaw: pick("basis"),
      dueRaw: pick("due"),
      ownerRaw: pick("owner"),
      personRaw: pick("person"),
      statusRaw: pick("status"),
      doneRaw: pick("done"),
      actionRaw: pick("action"),
      evidenceRaw: pick("evidence"),
      kindRaw: pick("kind"),
      repeatRaw: pick("repeat"),
      reportedRaw: pick("reported"),
      publicRaw: pick("public"),
    });
  }
  if (!rows.length) return { ok: false, error: "empty" };
  return { ok: true, header, map, rows, delim };
}

/* ── 값 해석 ─────────────────────────────────────────── */
export function typeKind(raw) {
  const s = low(raw);
  if (!s || NONE.test(s)) return null;
  if (/변상|restitution|compensat/.test(s)) return "restitution";
  if (/징계|문책|discipline|disciplinary/.test(s)) return "discipline";
  if (/시정|correction|correct/.test(s)) return "correction";
  if (/개선|improvement|improve/.test(s)) return "improvement";
  if (/권고|recommendation|recommend/.test(s)) return "recommendation";
  if (/주의|caution/.test(s)) return "caution";
  if (/통보|notice/.test(s)) return "notice";
  if (/고발|accusation|prosecut/.test(s)) return "accusation";
  if (/현지|onsite|on-site/.test(s)) return "onsite";
  return "other";
}

export function statusKind(raw) {
  const s = low(raw);
  if (!s || NONE.test(s)) return null;
  if (/완료|이행\s*완료|조치\s*완료|done|complete|completed|closed/.test(s)) return "done";
  if (/진행|추진|일부|중|partial|in progress|ongoing/.test(s)) return "progress";
  if (/미착수|미이행|미조치|계획|예정|not started|none|pending|planned/.test(s)) return "none";
  return "other";
}

export function yesKind(raw) {
  const s = low(raw);
  if (!s) return null;
  if (/^(해당\s*없음|해당없음|미해당|비해당|n\/a|na|not applicable|not set|미기재|미정|—|-)$/i.test(s)) return null;
  if (/^(없음|없|무|no|none|n)$/i.test(s)) return false;
  if (/^(예|유|있음|있|적용|실시|yes|y|true|o|○|✓)$/i.test(s)) return true;
  if (/^(아니오|아니요|미적용|미실시|no|n|false|x|×)$/i.test(s)) return false;
  return null;
}

export function parseDate(raw) {
  const s = norm(raw).replace(/\([^)]*\)/g, "").trim();
  if (!s || NONE.test(low(s))) return null;
  let m = s.match(/(\d{4})[-./](\d{1,2})[-./](\d{1,2})/);
  if (!m) m = s.match(/(\d{4})\s*년\s*(\d{1,2})\s*월\s*(\d{1,2})\s*일?/);
  if (!m) return null;
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  const dt = new Date(Date.UTC(y, mo - 1, d, 12));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return dt;
}

export function parseAsOf(v) {
  if (v instanceof Date) return v;
  return parseDate(v) || parseDate(RULE_DATE);
}

const DAY = 86400000;
export function daysBetween(a, b) {
  if (!a || !b) return null;
  return Math.round((b.getTime() - a.getTime()) / DAY);
}

/* 정상 처리기한(개월)을 더한 날짜 — 없으면 null */
export function expectedDue(found, type) {
  if (!found || type == null) return null;
  const months = TERM_MONTHS[type];
  if (months == null) return null;
  const d = new Date(found.getTime());
  d.setUTCMonth(d.getUTCMonth() + months);
  return d;
}

/* ── 행의 성격 ───────────────────────────────────────── */
export function classify(row) {
  const type = typeKind(row.typeRaw);
  const status = statusKind(row.statusRaw);
  const found = parseDate(row.foundRaw);
  const due = parseDate(row.dueRaw);
  const done = parseDate(row.doneRaw);
  const reported = parseDate(row.reportedRaw);
  const repeat = yesKind(row.repeatRaw);
  const publicOk = yesKind(row.publicRaw);
  const expected = expectedDue(found, type);
  const hasEvidence = Boolean(row.evidenceRaw && !NONE.test(low(row.evidenceRaw)) && !/^(없음|없|no|none|n)$/i.test(low(row.evidenceRaw)));
  return {
    type, status, found, due, done, reported, repeat, publicOk, expected, hasEvidence,
    done_: status === "done", progress: status === "progress", notStarted: status === "none",
  };
}

/* ── 점수 ─────────────────────────────────────────────── */
const round1 = (v) => Math.round(v * 10) / 10;

export function gradeOf(score) {
  if (score >= 95) return "A+";
  if (score >= 85) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  return "D";
}

export function bandOf(score) {
  if (score >= 90) return "ready";
  if (score >= 70) return "partial";
  return "poor";
}

export function analyze(text, opts = {}) {
  const table = parseTable(text);
  if (!table.ok) return { ok: false, error: table.error };
  const asOf = parseAsOf(opts.asOf);
  const rows = table.rows;
  const findings = [];
  const add = (code, severity, row, data = {}) => {
    let f = findings.find((x) => x.code === code);
    if (!f) {
      f = { code, severity, rows: [], data: {} };
      findings.push(f);
    }
    if (row != null && !f.rows.includes(row)) f.rows.push(row);
    for (const [k, v] of Object.entries(data)) {
      if (Array.isArray(v)) f.data[k] = [...new Set([...(f.data[k] || []), ...v])];
      else if (typeof v === "number") f.data[k] = (f.data[k] || 0) + v;
      else if (f.data[k] === undefined) f.data[k] = v;
    }
    const rank = { high: 3, med: 2, low: 1 };
    if (rank[severity] > rank[f.severity]) f.severity = severity;
  };

  const flags = Object.fromEntries(AXES.map((a) => [a.key, new Set()]));
  const applicable = Object.fromEntries(AXES.map((a) => [a.key, 0]));
  const flag = (axis, row) => flags[axis].add(row);

  for (const r of rows) {
    const c = classify(r);

    /* 1 — 지적 식별 */
    applicable.identify++;
    if (!r.id) { flag("identify", r.i); add("id_missing", "low", r.i); }
    if (!r.audit) { flag("identify", r.i); add("audit_missing", "low", r.i); }
    if (!c.found) { flag("identify", r.i); add("found_missing", "med", r.i); }
    if (!r.finding) { flag("identify", r.i); add("finding_empty", "med", r.i); }

    /* 2 — 처분 구분 */
    applicable.type++;
    if (c.type === null) { flag("type", r.i); add("type_missing", "med", r.i); }
    else if (c.type === "other") { flag("type", r.i); add("type_unclear", "low", r.i, { sample: r.typeRaw }); }
    if (["correction", "improvement", "recommendation"].includes(c.type) && (!r.basisRaw || NONE.test(low(r.basisRaw)))) {
      flag("type", r.i); add("basis_missing", "low", r.i);
    }

    /* 3 — 기한 준수 */
    applicable.deadline++;
    if (!c.due) { flag("deadline", r.i); add("due_missing", "high", r.i); }
    else {
      if (c.found && c.due.getTime() < c.found.getTime()) { flag("deadline", r.i); add("due_before", "high", r.i); }
      if (c.expected && c.due.getTime() > c.expected.getTime() + 30 * DAY) {
        flag("deadline", r.i); add("due_loose", "med", r.i);
      }
      if (c.found && daysBetween(c.found, c.due) < 7) { flag("deadline", r.i); add("due_tight", "low", r.i); }
      if (c.done_ && c.done && c.done.getTime() > c.due.getTime()) {
        flag("deadline", r.i); add("late_done", "high", r.i, { daysList: [daysBetween(c.due, c.done)] });
      }
      if (c.done_ && !c.done) { flag("deadline", r.i); add("done_missing", "med", r.i); }
      const open = c.notStarted || c.progress;
      if (open && c.due.getTime() < asOf.getTime()) {
        flag("deadline", r.i); add("overdue", "high", r.i, { daysList: [daysBetween(c.due, asOf)] });
      }
    }

    /* 4 — 담당 지정 */
    applicable.owner++;
    if (!r.ownerRaw || NONE.test(low(r.ownerRaw))) { flag("owner", r.i); add("owner_missing", "med", r.i); }
    if (!r.personRaw || NONE.test(low(r.personRaw))) { flag("owner", r.i); add("person_missing", "low", r.i); }

    /* 5 — 조치 내용 */
    applicable.action++;
    if (c.status === null) { flag("action", r.i); add("status_missing", "high", r.i); }
    else if (c.status === "other") { flag("action", r.i); add("status_unclear", "low", r.i, { sample: r.statusRaw }); }
    if (c.notStarted) { flag("action", r.i); add("not_started", "high", r.i); }
    if (c.progress) { flag("action", r.i); add("in_progress", "med", r.i); }
    if (c.done_ && (!r.actionRaw || NONE.test(low(r.actionRaw)))) { flag("action", r.i); add("action_thin", "med", r.i); }

    /* 6 — 증빙 */
    if (c.done_) {
      applicable.evidence++;
      if (!c.hasEvidence) { flag("evidence", r.i); add("evidence_missing", "high", r.i); }
    }

    /* 7 — 재발 */
    applicable.repeat++;
    if (c.repeat === true) { flag("repeat", r.i); add("repeat_finding", "high", r.i); }
    else if (c.repeat === null && r.repeatRaw && NONE.test(low(r.repeatRaw))) { /* 해당없음 — 세지 않음 */ }

    /* 8 — 보고·공개 */
    if (c.done_) {
      applicable.report++;
      if (!c.reported) { flag("report", r.i); add("report_missing", "med", r.i); }
      if (c.publicOk === false) { flag("report", r.i); add("public_missing", "low", r.i); }
    }
  }

  /* 식별자 중복 */
  const ids = new Map();
  for (const r of rows) {
    if (!r.id) continue;
    const key = low(r.id);
    if (!ids.has(key)) ids.set(key, []);
    ids.get(key).push(r.i);
  }
  for (const [, list] of ids) {
    if (list.length > 1) for (const i of list) { flag("identify", i); add("dup_id", "med", i); }
  }

  const axes = {};
  for (const a of AXES) {
    const den = applicable[a.key];
    const ratio = den > 0 ? Math.min(1, flags[a.key].size / den) : 0;
    axes[a.key] = round1(a.max * (1 - ratio));
  }
  const score = round1(AXES.reduce((s, a) => s + axes[a.key], 0));

  /* 행별 점수 */
  const rowScore = [];
  for (const r of rows) {
    const c = classify(r);
    let lost = 0;
    if (!r.id) lost += 2;
    if (!r.audit) lost += 2;
    if (!c.found) lost += 4;
    if (!r.finding) lost += 4;
    if (c.type === null) lost += 8;
    else if (c.type === "other") lost += 3;
    if (["correction", "improvement", "recommendation"].includes(c.type) && (!r.basisRaw || NONE.test(low(r.basisRaw)))) lost += 2;
    if (!c.due) lost += 18;
    else {
      if (c.found && c.due.getTime() < c.found.getTime()) lost += 16;
      if (c.expected && c.due.getTime() > c.expected.getTime() + 30 * DAY) lost += 5;
      if (c.done_ && c.done && c.done.getTime() > c.due.getTime()) lost += 14;
      if (c.done_ && !c.done) lost += 6;
      if ((c.notStarted || c.progress) && c.due.getTime() < asOf.getTime()) lost += 14;
    }
    if (!r.ownerRaw || NONE.test(low(r.ownerRaw))) lost += 6;
    if (!r.personRaw || NONE.test(low(r.personRaw))) lost += 2;
    if (c.status === null) lost += 14;
    else if (c.status === "other") lost += 4;
    if (c.notStarted) lost += 12;
    if (c.progress) lost += 5;
    if (c.done_ && (!r.actionRaw || NONE.test(low(r.actionRaw)))) lost += 6;
    if (c.done_ && !c.hasEvidence) lost += 12;
    if (c.repeat === true) lost += 10;
    if (c.done_ && !c.reported) lost += 5;
    if (c.done_ && c.publicOk === false) lost += 2;

    rowScore.push({
      i: r.i,
      title: r.finding ? r.finding.slice(0, 30) : (r.id || `#${r.i}`),
      type: c.type,
      status: c.status,
      score: Math.max(0, round1(100 - lost)),
      lost: round1(lost),
      open: (c.notStarted || c.progress) && c.due && c.due.getTime() < asOf.getTime(),
      notStarted: c.notStarted,
      noEvidence: c.done_ && !c.hasEvidence,
    });
  }

  const counts = { high: 0, med: 0, low: 0 };
  for (const f of findings) counts[f.severity]++;

  const classes = rows.map(classify);
  const stats = {
    rows: rows.length,
    done: classes.filter((c) => c.done_).length,
    progress: classes.filter((c) => c.progress).length,
    notStarted: classes.filter((c) => c.notStarted).length,
    overdue: classes.filter((c) => (c.notStarted || c.progress) && c.due && c.due.getTime() < asOf.getTime()).length,
    lateDone: classes.filter((c) => c.done_ && c.done && c.due && c.done.getTime() > c.due.getTime()).length,
    noEvidence: classes.filter((c) => c.done_ && !c.hasEvidence).length,
    repeated: classes.filter((c) => c.repeat === true).length,
    findings: findings.length,
    highCount: counts.high,
    medCount: counts.med,
    lowCount: counts.low,
    worst: rowScore.slice().sort((x, y) => x.score - y.score)[0] || null,
    avgRow: round1(rowScore.reduce((s, x) => s + x.score, 0) / Math.max(1, rowScore.length)),
  };

  const order = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => order[a.severity] - order[b.severity]);

  return {
    ok: true, score, grade: gradeOf(score), band: bandOf(score), axes, findings,
    rows, rowScore, stats, asOf: asOf.toISOString().slice(0, 10), ruleDate: RULE_DATE, version: VERSION,
  };
}

export function rowVerdict(row, opts = {}) {
  const c = classify(row);
  const asOf = parseAsOf(opts.asOf);
  if (c.done_ && c.due && c.done && c.done.getTime() > c.due.getTime()) return "late";
  if (c.done_ && (!c.hasEvidence || !c.reported)) return "thin";
  if (c.notStarted) return "open";
  if (c.progress) return c.due && c.due.getTime() < asOf.getTime() ? "open" : "running";
  if (c.done_) return "fixed";
  return "unknown";
}

export function toCsv(r, lang = "ko") {
  const en = lang === "en";
  const head = en
    ? ["Row", "Finding ID", "Audit", "Found on", "Finding", "Measure", "Basis", "Due", "Department", "Owner", "Status", "Done on", "Action", "Evidence", "Type", "Recurred", "Reported on", "Public", "Verdict", "Row score"]
    : ["행", "지적번호", "감사명", "지적일", "지적내용", "처분구분", "근거조항", "개선기한", "담당부서", "담당자", "조치상태", "조치일", "조치내용", "증빙", "유형", "재발여부", "보고일", "공개여부", "판정", "행 점수"];
  const vmap = en
    ? { fixed: "fixed", late: "late", thin: "thin", open: "open", running: "running", unknown: "unknown" }
    : { fixed: "조치 완료", late: "기한 초과", thin: "증빙·보고 미비", open: "미조치", running: "진행 중", unknown: "확인 불가" };
  const lines = [head.join(",")];
  for (const row of r.rows) {
    const rs = r.rowScore.find((x) => x.i === row.i) || { score: 0 };
    const cells = [
      String(row.i), row.id, row.audit, row.foundRaw, row.finding, row.typeRaw, row.basisRaw,
      row.dueRaw, row.ownerRaw, row.personRaw, row.statusRaw, row.doneRaw, row.actionRaw,
      row.evidenceRaw, row.kindRaw, row.repeatRaw, row.reportedRaw, row.publicRaw,
      vmap[rowVerdict(row, { asOf: r.asOf })] || "", rs.score.toFixed(1),
    ];
    lines.push(cells.map((c) => (/[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : String(c))).join(","));
  }
  return lines.join("\n") + "\n";
}
