/*!
 * app.js — Followup 화면. 셈은 followup.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import {
  analyze, toCsv, AXES, TERM_MONTHS,
  classify, rowVerdict, daysBetween,
} from "./followup.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";
let codeFilter = "all";

const d1 = (v) => Number(v).toFixed(1);

const T = {
  ko: {
    ready: (s) => `지적 ${NF.format(s.stats.rows)}건 · 완료 ${NF.format(s.stats.done)} · 미착수 ${NF.format(s.stats.notStarted)} · 기한 경과 ${NF.format(s.stats.overdue)} · 규칙 ${s.ruleDate}`,
    empty: "지적 대장을 기다리는 중입니다.",
    noDoc: "판정할 대장이 없습니다.",
    badHeader: "머리글에서 지적번호(또는 지적내용) 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "대장에 읽을 행이 없습니다.",
    scoreNote: (v, a) => `규칙 ${v} · 기준일 ${a}`,
    axesNote: (p) => `${p} / 8 신호`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 실제 조치와 대장이 맞는지 사람이 대조하는 몫입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    code: {
      id_missing: { title: () => "지적번호가 없습니다", text: (d) => `${NF.format(d.n)}건에 지적번호가 없습니다. 조치와 지적을 맞추려면 번호가 필요합니다.` },
      audit_missing: { title: () => "감사명이 없습니다", text: (d) => `${NF.format(d.n)}건에 어느 감사의 지적인지 적혀 있지 않습니다.` },
      found_missing: { title: () => "지적일이 없습니다", text: (d) => `${NF.format(d.n)}건에 지적일이 없습니다. 그 날짜가 처리기한의 출발점입니다.` },
      finding_empty: { title: () => "지적 내용이 비어 있습니다", text: (d) => `${NF.format(d.n)}건에 무엇을 고치라는 것인지 적혀 있지 않습니다.` },
      type_missing: { title: () => "처분 구분이 없습니다", text: (d) => `${NF.format(d.n)}건에 처분 구분이 없습니다. 시정인지 개선인지에 따라 처리기한이 달라집니다.` },
      type_unclear: { title: () => "처분 구분을 알아보지 못했습니다", text: (d) => `${NF.format(d.n)}건에 “${d.sample || "—"}” 같은 값이 있습니다. 시정·개선·주의·권고·통보·고발·징계·변상 가운데 하나로 적어 주세요.` },
      basis_missing: { title: () => "근거 조항이 없습니다", text: (d) => `${NF.format(d.n)}건은 시정·개선·권고인데 근거 조항이 비어 있습니다. 무엇을 근거로 고치라는 것인지 남겨야 이행을 확인할 수 있습니다.` },
      due_missing: { title: () => "개선기한이 없습니다", text: (d) => `${NF.format(d.n)}건에 개선기한이 없습니다. 기한이 없으면 늦었다는 것도 말할 수 없습니다.` },
      due_before: { title: () => "기한이 지적일보다 앞섭니다", text: (d) => `${NF.format(d.n)}건은 개선기한이 지적일보다 앞섭니다. 날짜를 다시 확인해 주세요.` },
      due_loose: { title: () => "기한이 기준보다 넉넉합니다", text: (d) => `${NF.format(d.n)}건은 처분 구분의 기준 처리기한(시정 2개월·징계 1개월·변상 3개월)보다 한 달 넘게 길게 잡혀 있습니다. 늘릴 사유를 적어 두세요.` },
      due_tight: { title: () => "기한이 일주일 안입니다", text: (d) => `${NF.format(d.n)}건은 지적일에서 일주일 안에 기한이 닥칩니다. 이행에 시간이 걸리는 조치인지 확인해 주세요.` },
      late_done: { title: () => "기한을 넘겨 끝났습니다", text: (d) => `${NF.format(d.n)}건은 완료됐지만 기한을 넘겼습니다(가장 긴 지연 ${NF.format(Math.max(...(d.daysList || [0])))}일). 늦어진 사유와 늦춘 근거를 함께 남기세요.` },
      done_missing: { title: () => "완료인데 조치일이 없습니다", text: (d) => `${NF.format(d.n)}건은 완료로 적혔지만 언제 끝났는지가 없습니다. 기한 안이었는지 확인할 수 없습니다.` },
      overdue: { title: () => "기한이 지났는데 끝나지 않았습니다", text: (d) => `${NF.format(d.n)}건은 개선기한이 지났는데 아직 완료가 아닙니다(가장 오래 ${NF.format(Math.max(...(d.daysList || [0])))}일 경과). 집행에 오래 걸리는 사항이면 집행계획이라도 먼저 회보해야 합니다.` },
      owner_missing: { title: () => "담당부서가 없습니다", text: (d) => `${NF.format(d.n)}건에 담당부서가 없습니다. 누구 일인지 모르면 아무도 이행하지 않습니다.` },
      person_missing: { title: () => "담당자가 없습니다", text: (d) => `${NF.format(d.n)}건에 담당자가 없습니다. 부서만으로는 확인할 사람이 없습니다.` },
      status_missing: { title: () => "조치 상태가 없습니다", text: (d) => `${NF.format(d.n)}건에 조치 상태가 없습니다. 완료·진행·미착수 가운데 하나여야 이행 여부를 셀 수 있습니다.` },
      status_unclear: { title: () => "조치 상태를 알아보지 못했습니다", text: (d) => `${NF.format(d.n)}건에 “${d.sample || "—"}” 같은 값이 있습니다. 완료·진행·미착수로 적어 주세요.` },
      not_started: { title: () => "조치가 시작되지 않았습니다", text: (d) => `${NF.format(d.n)}건은 미착수입니다. 기한이 남았더라도 담당과 계획이 없으면 기한 안에 끝나지 않습니다.` },
      in_progress: { title: () => "조치가 진행 중입니다", text: (d) => `${NF.format(d.n)}건은 진행 중입니다. 끝난 날짜와 결과를 대장에 남겨 완료로 바꾸세요.` },
      action_thin: { title: () => "완료인데 조치 내용이 없습니다", text: (d) => `${NF.format(d.n)}건은 완료로 적혔지만 무엇을 했는지가 비어 있습니다. 조치 내용이 없으면 이행을 확인할 수 없습니다.` },
      evidence_missing: { title: () => "완료인데 증빙이 없습니다", text: (d) => `${NF.format(d.n)}건은 완료로 적혔지만 증빙이 없습니다. 문서·사진·대장 가운데 무엇으로 확인할지 남기세요.` },
      repeat_finding: { title: () => "같은 지적이 되풀이됐습니다", text: (d) => `${NF.format(d.n)}건은 이전 감사에서도 나온 유형입니다. 한 건을 고치는 것으로 끝내지 말고 원인과 재발 방지책을 함께 남기세요.` },
      report_missing: { title: () => "이행결과 보고일이 없습니다", text: (d) => `${NF.format(d.n)}건은 완료로 적혔지만 이행결과를 언제 보고했는지가 없습니다. 조치와 보고는 따로 남겨야 합니다.` },
      public_missing: { title: () => "감사결과가 공개되지 않았습니다", text: (d) => `${NF.format(d.n)}건은 완료로 적혔지만 공개하지 않았습니다. 공개 계획과 견주어 보세요.` },
      dup_id: { title: () => "지적번호가 겹칩니다", text: (d) => `${NF.format(d.n)}건이 같은 번호를 씁니다. 지적마다 하나씩 부여하세요.` },
    },
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 실제 조치와 대장을 사람이 대조하는 몫입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      identify: "지적번호·감사명·지적일·지적 내용을 빠짐없이 적습니다. 지적일이 처리기한의 출발점입니다.",
      type: "처분 구분과 근거 조항을 적습니다. 시정·개선·권고에는 무엇을 근거로 고치라는 것인지가 남아야 합니다.",
      deadline: "처분 구분에 맞는 기한을 잡고(시정·개선·권고 2개월), 늘릴 때는 사유를 적습니다. 지난 기한은 집행계획이라도 먼저 회보합니다.",
      owner: "담당부서와 담당자를 지정합니다. 부서만 적으면 확인할 사람이 없습니다.",
      action: "미착수·진행 지적에 조치 계획과 끝낼 날짜를 정하고, 완료는 무엇을 했는지 한 줄로 남깁니다.",
      evidence: "완료로 바꾸기 전에 증빙을 붙입니다. 문서·사진·대장 가운데 무엇으로 확인하는지 적습니다.",
      repeat: "되풀이된 지적은 원인과 재발 방지책을 함께 남기고, 같은 유형이 다시 나오는지 다음 감사에서 확인합니다.",
      report: "이행결과 보고일과 공개 여부를 적습니다. 조치와 보고는 따로 남겨야 합니다.",
    },
    report: (r) => [
      `감사 지적 ${NF.format(r.stats.rows)}건을 처분 구분·근거, 개선기한, 담당, 조치 상태, 증빙, 재발, 보고·공개, 지적 식별의 여덟 신호에 견주었습니다(규칙 ${r.ruleDate}, 기준일 ${r.asOf}).`,
      `완료 ${NF.format(r.stats.done)}건, 진행 ${NF.format(r.stats.progress)}건, 미착수 ${NF.format(r.stats.notStarted)}건입니다. 기한이 지났는데 끝나지 않은 지적은 ${NF.format(r.stats.overdue)}건, 기한을 넘겨 끝난 지적은 ${NF.format(r.stats.lateDone)}건, 완료인데 증빙이 없는 지적은 ${NF.format(r.stats.noEvidence)}건, 되풀이된 지적은 ${NF.format(r.stats.repeated)}건입니다.`,
      `지적은 모두 ${NF.format(r.stats.findings)}가지(높음 ${NF.format(r.stats.highCount)}·보통 ${NF.format(r.stats.medCount)}·낮음 ${NF.format(r.stats.lowCount)})이고, 행 평균은 ${d1(r.stats.avgRow)}점입니다.`,
      `판정은 ${r.score.toFixed(1)} ${r.grade}입니다: ${AXES.map((s) => `${s.ko} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `이 도구는 대장에 적힌 글자만 셉니다. 조치가 실제로 있었는지, 증빙이 그 조치를 보여 주는지, 지적이 타당했는지는 확인하지 못합니다. 기준은 「공공감사에 관한 법률」 제23조(감사결과의 통보 및 처리)와 「중앙행정기관 및 지방자치단체 자체감사기준」 제25조(처리기준)·제28조(처리기한)·제29조(공개)·제31조(이행결과 확인)입니다. 이 페이지는 감사나 법률 자문이 아닙니다.`,
    ],
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.",
    savedMd: "Markdown을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "파일이 2MB를 넘습니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
    mapNote: (a) => `${NF.format(a)}행`,
    identNote: (n) => `${NF.format(n)}행`,
    identEmpty: "조건에 맞는 행이 없습니다.",
    identHint: (n) => (n ? `${NF.format(n)}행을 보여 줍니다. “기한 경과”는 기한이 지났는데 완료가 아닌 행, “미착수”는 조치가 시작되지 않은 행, “증빙 없음”은 완료로 적혔지만 증빙이 없는 행입니다.` : "—"),
    band: {
      ready: "그대로 두어도 되는 대장 — 남은 것은 실제 조치와 대조",
      partial: "기한을 넘긴 지적이 남은 대장 — 점수가 낮은 지적부터",
      poor: "먼저 조치해야 할 지적이 많은 대장 — 미착수·기한 경과",
    },
    headers: { id: "지적", type: "처분", due: "기한", status: "조치", verdict: "판정" },
    type: { correction: "시정", improvement: "개선", caution: "주의", recommendation: "권고", notice: "통보", accusation: "고발", discipline: "징계", restitution: "변상", onsite: "현지조치", other: "기타" },
    status: { done: "완료", progress: "진행", none: "미착수", other: "기타" },
    verdict: { fixed: "조치 완료", late: "기한 초과", thin: "증빙·보고 미비", open: "미조치", running: "진행 중", unknown: "확인 불가" },
    noDate: "—",
  },
  en: {
    ready: (s) => `${NF.format(s.stats.rows)} findings · done ${NF.format(s.stats.done)} · not started ${NF.format(s.stats.notStarted)} · past due ${NF.format(s.stats.overdue)} · rules ${s.ruleDate}`,
    empty: "Waiting for a finding ledger.",
    noDoc: "No ledger to check.",
    badHeader: "No finding ID (or finding) column was found in the header. Put the column names on the first line.",
    emptyTable: "The ledger has no readable row.",
    scoreNote: (v, a) => `rules ${v} · as of ${a}`,
    axesNote: (p) => `${p} / 8 signals`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing was flagged. What remains is a person checking the ledger against the actual measures.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    code: {
      id_missing: { title: () => "No finding ID", text: (d) => `${NF.format(d.n)} findings have no ID. A number is needed to line actions up with findings.` },
      audit_missing: { title: () => "No audit named", text: (d) => `${NF.format(d.n)} findings do not say which audit raised them.` },
      found_missing: { title: () => "No finding date", text: (d) => `${NF.format(d.n)} findings give no date. That date starts the processing deadline.` },
      finding_empty: { title: () => "The finding is empty", text: (d) => `${NF.format(d.n)} findings do not say what has to be fixed.` },
      type_missing: { title: () => "No measure type", text: (d) => `${NF.format(d.n)} findings give no measure. Correction, improvement or recommendation decides the deadline.` },
      type_unclear: { title: () => "The measure cannot be read", text: (d) => `${NF.format(d.n)} findings contain “${d.sample || "—"}”. Write correction, improvement, caution, recommendation, notice, accusation, discipline or restitution.` },
      basis_missing: { title: () => "No legal basis", text: (d) => `${NF.format(d.n)} corrections, improvements or recommendations give no basis. Without it, nobody can confirm what was to be fixed against what.` },
      due_missing: { title: () => "No due date", text: (d) => `${NF.format(d.n)} findings give no due date. Without one, nobody can say it is late.` },
      due_before: { title: () => "Due before the finding", text: (d) => `${NF.format(d.n)} findings fall due before they were raised. Check the dates.` },
      due_loose: { title: () => "Due date more generous than the standard", text: (d) => `${NF.format(d.n)} due dates run more than a month past the standard period (correction 2 months, discipline 1, restitution 3). Record why it was extended.` },
      due_tight: { title: () => "Due within a week", text: (d) => `${NF.format(d.n)} findings fall due within a week of being raised. Check whether the measure can be done that fast.` },
      late_done: { title: () => "Finished after the due date", text: (d) => `${NF.format(d.n)} findings were completed late (longest ${NF.format(d.days || 0)} days). Record the reason and the ground for the extension.` },
      done_missing: { title: () => "Marked done with no date", text: (d) => `${NF.format(d.n)} findings are marked done without a date, so nobody can tell whether it was on time.` },
      overdue: { title: () => "Past due and not finished", text: (d) => `${NF.format(d.n)} findings are past their due date and not done (oldest ${NF.format(d.days || 0)} days). If the work takes longer, an implementation plan should have been reported first.` },
      owner_missing: { title: () => "No department", text: (d) => `${NF.format(d.n)} findings name no department. Without one, nobody carries it out.` },
      person_missing: { title: () => "No assignee", text: (d) => `${NF.format(d.n)} findings name no assignee. A department alone gives nobody to check with.` },
      status_missing: { title: () => "No measure status", text: (d) => `${NF.format(d.n)} findings give no status. Done, in progress or not started is needed to count implementation.` },
      status_unclear: { title: () => "The status cannot be read", text: (d) => `${NF.format(d.n)} findings contain “${d.sample || "—"}”. Write done, in progress or not started.` },
      not_started: { title: () => "The measure has not started", text: (d) => `${NF.format(d.n)} findings are not started. Even with time left, no owner or plan means it will not finish on time.` },
      in_progress: { title: () => "The measure is in progress", text: (d) => `${NF.format(d.n)} measures are in progress. Record the date and result to close them.` },
      action_thin: { title: () => "Done with no action recorded", text: (d) => `${NF.format(d.n)} findings are marked done but say nothing about what was done.` },
      evidence_missing: { title: () => "Done with no evidence", text: (d) => `${NF.format(d.n)} findings are marked done with no evidence. Record whether a document, photo or ledger shows it.` },
      repeat_finding: { title: () => "The same finding came back", text: (d) => `${NF.format(d.n)} findings repeat an earlier audit's type. Fixing one case is not enough; record the cause and how it will not return.` },
      report_missing: { title: () => "No result reported", text: (d) => `${NF.format(d.n)} findings are marked done without a date the result was reported. The action and the report are separate records.` },
      public_missing: { title: () => "The audit result was not published", text: (d) => `${NF.format(d.n)} findings are done but not published. Check this against the disclosure plan.` },
      dup_id: { title: () => "Finding IDs overlap", text: (d) => `${NF.format(d.n)} findings share one ID. Give each its own.` },
    },
    fixLost: (v) => `−${d1(v)} pts`,
    fixEmpty: "No points lost. What remains is a person checking the ledger against the measures.",
    fixNote: (n) => `${NF.format(n)} to check`,
    next: {
      identify: "Fill in the finding ID, audit, date and text. The date starts the processing deadline.",
      type: "Write the measure and its basis. A correction, improvement or recommendation needs the ground it rests on.",
      deadline: "Set the due date the measure calls for (correction, improvement and recommendation: two months) and record any extension. For a lapsed date, report an implementation plan first.",
      owner: "Name the department and the assignee. A department alone gives nobody to check with.",
      action: "For not-started or in-progress findings, set a plan and a finish date; for done ones, write what was done in one line.",
      evidence: "Attach evidence before marking done, and record whether a document, photo or ledger shows it.",
      repeat: "For a repeated finding, record the cause and the prevention, and check at the next audit whether the type returns.",
      report: "Record the date the result was reported and whether it was published. The action and the report are separate records.",
    },
    report: (r) => [
      `${NF.format(r.stats.rows)} audit findings were judged on measure and basis, due date, owner, status, evidence, recurrence, reporting, and identity (rules ${r.ruleDate}, as of ${r.asOf}).`,
      `${NF.format(r.stats.done)} are done, ${NF.format(r.stats.progress)} in progress and ${NF.format(r.stats.notStarted)} not started. ${NF.format(r.stats.overdue)} are past due and unfinished, ${NF.format(r.stats.lateDone)} finished late, ${NF.format(r.stats.noEvidence)} are done without evidence, and ${NF.format(r.stats.repeated)} repeated an earlier finding.`,
      `${NF.format(r.stats.findings)} kinds of finding were raised (${NF.format(r.stats.highCount)} high, ${NF.format(r.stats.medCount)} medium, ${NF.format(r.stats.lowCount)} low); the average row scores ${d1(r.stats.avgRow)}.`,
      `The verdict is ${r.score.toFixed(1)} ${r.grade}: ${AXES.map((s) => `${s.en} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `This tool counts what the ledger says. It cannot check whether a measure was actually carried out, whether the evidence shows it, or whether the finding was sound. The basis is Article 23 of the Public Audit Act and Articles 25, 28, 29 and 31 of the Self-Audit Standards for Central and Local Governments. This page is not an audit or legal advice.`,
    ],
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it yourself.",
    savedMd: "Markdown saved.",
    savedCsv: "CSV saved.",
    fileBig: "The file is over 2 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} rows.`,
    fileError: "Could not read the file.",
    mapNote: (a) => `${NF.format(a)} rows`,
    identNote: (n) => `${NF.format(n)} rows`,
    identEmpty: "No row matches the filter.",
    identHint: (n) => (n ? `${NF.format(n)} rows shown. “Past due” means the date has passed and the finding is not done; “not started” means no measure has begun; “no evidence” means it is marked done without evidence.` : "—"),
    band: {
      ready: "A ledger fit to leave as it is — what remains is checking the measures",
      partial: "Findings past their date remain — start with the lowest score",
      poor: "Many findings need action first — not started, past due",
    },
    headers: { id: "Finding", type: "Measure", due: "Due", status: "Action", verdict: "Verdict" },
    type: { correction: "correction", improvement: "improvement", caution: "caution", recommendation: "recommendation", notice: "notice", accusation: "accusation", discipline: "discipline", restitution: "restitution", onsite: "on-site", other: "other" },
    status: { done: "done", progress: "in progress", none: "not started", other: "other" },
    verdict: { fixed: "fixed", late: "late", thin: "thin", open: "open", running: "running", unknown: "unknown" },
    noDate: "—",
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-rows"]) $(id).textContent = "0";
  for (const id of ["#k-avg", "#k-worst", "#k-flagged"]) $(id).textContent = "—";
  for (const id of ["#axis-bars", "#findings", "#row-chart", "#fix-cards", "#fix-list", "#report-body"]) $(id).innerHTML = "";
  $("#ident-table tbody").innerHTML = "";
  $("#map-note").textContent = "—";
  $("#ident-note").textContent = "—";
  $("#ident-hint").textContent = "—";
}

function run() {
  state = analyze($("#doc-text").value);
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader;
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate, r.asOf);
  const full = AXES.filter((s) => r.axes[s.key] >= s.max * 0.9).length;
  $("#axes-note").textContent = t.axesNote(full);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderRowChart(r);
  renderIdentTable(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingText(f) {
  const c = t.code[f.code] || { title: () => f.code, text: () => "" };
  const data = { ...f.data, n: f.rows.length || f.data.n || 0 };
  return { title: c.title(data), text: c.text(data) };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    if (f.rows.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      where.textContent = EN
        ? `row ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` +${f.rows.length - 8}` : ""}`
        : `행 ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` 외 ${f.rows.length - 8}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderRowChart(r) {
  const box = $("#row-chart");
  box.innerHTML = "";
  $("#map-note").textContent = t.mapNote(r.stats.rows);
  for (const row of r.rowScore) {
    const el = document.createElement("div");
    el.className = "srow";
    el.dataset.status = row.score >= 90 ? "ok" : row.score >= 75 ? "watch" : "tight";
    el.title = `${row.i}. ${row.title}`;
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = String(row.i).padStart(2, "0");
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, row.score))}%`;
    track.appendChild(fill);
    const mark = document.createElement("b");
    mark.className = "srow__cap";
    mark.style.left = "90%";
    track.appendChild(mark);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = d1(row.score);
    el.append(name, track, val);
    box.appendChild(el);
  }
  $("#k-rows").textContent = NF.format(r.stats.rows);
  $("#k-avg").textContent = d1(r.stats.avgRow);
  const worst = r.stats.worst;
  $("#k-worst").textContent = worst ? `${d1(worst.score)}` : "—";
  $("#k-worst").title = worst ? `${worst.i}. ${worst.title}` : "";
  $("#k-flagged").textContent = NF.format(r.rowScore.filter((x) => x.score < 90).length);
}

function flagsOf(row) {
  const c = classify(row);
  return {
    open: (c.notStarted || c.progress) && c.due && c.due.getTime() < new Date().getTime(),
    notStarted: c.notStarted,
    noEvidence: c.done_ && !c.hasEvidence,
  };
}

function renderIdentTable(r) {
  const tb = $("#ident-table tbody");
  tb.innerHTML = "";
  const rows = r.rows.filter((row) => (codeFilter === "all" ? true : flagsOf(row)[codeFilter]));
  $("#ident-note").textContent = t.identNote(rows.length);
  $("#ident-hint").textContent = t.identHint(rows.length);
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 5;
    td.textContent = t.identEmpty;
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const row of rows) {
    const c = classify(row);
    const verdict = rowVerdict(row, { asOf: r.asOf });
    const idText = row.id || "—";
    const head = row.finding ? (row.finding.length > 18 ? row.finding.slice(0, 18) + "…" : row.finding) : "";
    const whoText = head ? `${idText} ${head}` : idText;
    const typeText = c.type ? t.type[c.type] || c.type : t.noDate;
    const dueText = row.dueRaw || t.noDate;
    const statusText = c.status ? t.status[c.status] || c.status : t.noDate;
    const cells = [
      [whoText, ""],
      [typeText, c.type && c.type !== "other" ? "" : "warn"],
      [dueText, c.due && c.due.getTime() < new Date().getTime() && (c.notStarted || c.progress) ? "bad" : ""],
      [statusText, c.status === "done" ? "ok" : c.status === "none" ? "bad" : c.status === "progress" ? "warn" : ""],
      [t.verdict[verdict] || verdict, verdict === "fixed" ? "ok" : verdict === "running" ? "warn" : "bad"],
    ];
    const tr = document.createElement("tr");
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (cls) td.dataset.k = cls;
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = t.next[s.key];
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-bad").addEventListener("click", () => useSample("bad"));
  $("#sample-bad-2").addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((l) => l.trim()).length - 1);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $$(".seg2[data-code]").forEach((b) => {
    b.addEventListener("click", () => {
      codeFilter = b.dataset.code;
      $$(".seg2[data-code]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderIdentTable(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Audit findings — Followup" : "감사 지적 대장 — Followup"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("followup-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("followup-ledger.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("bad", false);
