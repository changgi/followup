import { describe, it, expect } from "vitest";
import {
  analyze, parseCsvLine, parseTable, parseDate, typeKind, statusKind, yesKind,
  classify, expectedDue, rowVerdict, gradeOf, bandOf, toCsv,
  AXES, VERSION, RULE_DATE, TERM_MONTHS,
} from "../assets/followup.js";
import { SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN, SAMPLE_CLEAN_EN } from "../data/samples.js";

const AS = "2026-12-09";
const run = (t, asOf = AS) => analyze(t, { asOf });
const row = (t, i = 0) => parseTable(t).rows[i];

describe("CSV 읽기", () => {
  it("쉼표와 따옴표를 읽는다", () => {
    expect(parseCsvLine('"견적, 2곳",F-01,시정', ",")).toEqual(["견적, 2곳", "F-01", "시정"]);
  });
  it("탭을 구분자로 알아본다", () => {
    const t = parseTable("지적번호\t지적내용\nF-01\t 견적 2곳 ");
    expect(t.delim).toBe("\t");
    expect(t.rows[0].id).toBe("F-01");
    expect(t.rows[0].finding).toBe("견적 2곳");
  });
  it("머리글이 없으면 header 오류", () => {
    expect(parseTable("가,나,다\n1,2,3").error).toBe("header");
  });
  it("빈 입력은 empty 오류", () => {
    expect(parseTable(" \n ").error).toBe("empty");
  });
  it("열 이름이 조금 달라도 찾는다", () => {
    const t = parseTable("지적ID,감사,지적일자,지적사항,처분요구,근거,처리기한,소관부서,책임자,이행상태,완료일,이행내용,증빙자료,지적유형,반복,회보일,공개\nF-9,자체감사,2026-03-12,견적 2곳,시정,계약법,2026-05-12,재무과,김,완료,2026-05-01,서식 개정,서식,계약,아니오,2026-05-10,예");
    expect(t.rows[0].id).toBe("F-9");
    expect(t.rows[0].statusRaw).toBe("완료");
    expect(t.rows[0].personRaw).toBe("김");
    expect(t.rows[0].repeatRaw).toBe("아니오");
  });
  it("영문 머리글도 찾는다", () => {
    const t = parseTable("Finding ID,Audit,Found on,Finding,Measure,Due,Assignee,Status,Recurrence\nF-1,Self-audit,2026-03-12,Quotes,Correction,2026-05-12,Kim,Done,No");
    expect(t.rows[0].typeRaw).toBe("Correction");
    expect(t.rows[0].personRaw).toBe("Kim");
    expect(t.rows[0].repeatRaw).toBe("No");
  });
});

describe("값 해석", () => {
  it("처분 구분을 가른다", () => {
    expect(typeKind("시정")).toBe("correction");
    expect(typeKind("개선")).toBe("improvement");
    expect(typeKind("주의")).toBe("caution");
    expect(typeKind("권고")).toBe("recommendation");
    expect(typeKind("고발")).toBe("accusation");
    expect(typeKind("징계")).toBe("discipline");
    expect(typeKind("변상")).toBe("restitution");
    expect(typeKind("Correction")).toBe("correction");
    expect(typeKind("")).toBeNull();
    expect(typeKind("기타")).toBe("other");
  });
  it("조치 상태를 가른다", () => {
    expect(statusKind("완료")).toBe("done");
    expect(statusKind("진행")).toBe("progress");
    expect(statusKind("미착수")).toBe("none");
    expect(statusKind("Done")).toBe("done");
    expect(statusKind("In progress")).toBe("progress");
    expect(statusKind("Not started")).toBe("none");
    expect(statusKind("")).toBeNull();
  });
  it("예·아니오·해당없음을 가른다", () => {
    expect(yesKind("예")).toBe(true);
    expect(yesKind("No")).toBe(false);
    expect(yesKind("없음")).toBe(false);
    expect(yesKind("해당없음")).toBeNull();
    expect(yesKind("")).toBeNull();
  });
  it("날짜를 UTC로 읽는다", () => {
    expect(parseDate("2026-05-12").toISOString().slice(0, 10)).toBe("2026-05-12");
    expect(parseDate("2026년 5월 12일").toISOString().slice(0, 10)).toBe("2026-05-12");
    expect(parseDate("2026-02-30")).toBeNull();
    expect(parseDate("")).toBeNull();
  });
  it("처분별 기준 기한을 더한다", () => {
    const d = parseDate("2026-03-12");
    expect(expectedDue(d, "correction").toISOString().slice(0, 10)).toBe("2026-05-12");
    expect(expectedDue(d, "discipline").toISOString().slice(0, 10)).toBe("2026-04-12");
    expect(expectedDue(d, "restitution").toISOString().slice(0, 10)).toBe("2026-06-12");
    expect(expectedDue(d, "accusation")).toBeNull();
    expect(expectedDue(d, null)).toBeNull();
    expect(TERM_MONTHS.correction).toBe(2);
  });
});

describe("표본 판정", () => {
  it("표본 대장은 71.5 C", () => {
    const r = run(SAMPLE_BAD_KO);
    expect(r.score).toBe(71.5);
    expect(r.grade).toBe("C");
    expect(r.band).toBe("partial");
  });
  it("표본 지적은 11가지(7·3·1)", () => {
    const r = run(SAMPLE_BAD_KO);
    expect(r.stats.findings).toBe(11);
    expect([r.stats.highCount, r.stats.medCount, r.stats.lowCount]).toEqual([7, 3, 1]);
  });
  it("표본 지적 코드가 모두 있다", () => {
    const codes = run(SAMPLE_BAD_KO).findings.map((f) => f.code);
    for (const c of ["late_done", "evidence_missing", "overdue", "not_started", "repeat_finding",
      "due_missing", "status_missing", "in_progress", "report_missing", "action_thin", "basis_missing"]) {
      expect(codes).toContain(c);
    }
  });
  it("완료·미착수·기한 경과를 센다", () => {
    const s = run(SAMPLE_BAD_KO).stats;
    expect([s.done, s.progress, s.notStarted, s.overdue, s.lateDone, s.noEvidence, s.repeated])
      .toEqual([7, 2, 2, 3, 1, 3, 2]);
  });
  it("영문 표본도 같은 점수", () => {
    expect(run(SAMPLE_BAD_EN).score).toBe(71.5);
  });
  it("갖춘 대장은 100.0 A+, 지적 0", () => {
    const r = run(SAMPLE_CLEAN_KO);
    expect(r.score).toBe(100);
    expect(r.grade).toBe("A+");
    expect(r.band).toBe("ready");
    expect(r.stats.findings).toBe(0);
    expect(run(SAMPLE_CLEAN_EN).score).toBe(100);
  });
  it("여덟 축의 합이 총점", () => {
    const r = run(SAMPLE_BAD_KO);
    const sum = AXES.reduce((s, a) => s + r.axes[a.key], 0);
    expect(Number(sum.toFixed(1))).toBe(r.score);
    expect(AXES.reduce((s, a) => s + a.max, 0)).toBe(100);
  });
  it("행별 점수와 평균", () => {
    const r = run(SAMPLE_BAD_KO);
    expect(r.rowScore).toHaveLength(12);
    expect(r.rowScore[0].score).toBe(74);
    expect(r.rowScore[6].score).toBe(60);
    expect(r.stats.avgRow).toBe(83.7);
    expect(r.stats.worst.i).toBe(7);
  });
});

describe("판정과 등급", () => {
  it("행 판정 여섯 가지", () => {
    const r = run(SAMPLE_BAD_KO);
    expect(rowVerdict(r.rows[0], { asOf: AS })).toBe("late");
    expect(rowVerdict(r.rows[1], { asOf: AS })).toBe("fixed");
    expect(rowVerdict(r.rows[2], { asOf: AS })).toBe("open");
    expect(rowVerdict(r.rows[3], { asOf: AS })).toBe("open");
    expect(rowVerdict(r.rows[4], { asOf: AS })).toBe("thin");
    expect(rowVerdict(r.rows[9], { asOf: AS })).toBe("unknown");
  });
  it("등급과 구간", () => {
    expect(gradeOf(100)).toBe("A+");
    expect(gradeOf(85)).toBe("A");
    expect(gradeOf(75)).toBe("B");
    expect(gradeOf(71.5)).toBe("C");
    expect(gradeOf(10)).toBe("D");
    expect(bandOf(90)).toBe("ready");
    expect(bandOf(70)).toBe("partial");
    expect(bandOf(69.9)).toBe("poor");
  });
});

describe("가장자리", () => {
  const base = "지적번호,감사명,지적일,지적내용,처분구분,근거조항,개선기한,담당부서,담당자,조치상태,조치일,조치내용,증빙,재발여부,보고일\n";
  it("기한을 넘긴 완료를 지적한다", () => {
    const t = base + "F-1,감사,2026-03-12,견적,시정,계약법,2026-05-12,재무과,김,완료,2026-06-01,서식 개정,서식,아니오,2026-06-10";
    const r = run(t);
    expect(r.findings.find((f) => f.code === "late_done").data.daysList).toEqual([20]);
  });
  it("기한 안 완료는 지적하지 않는다", () => {
    const t = base + "F-1,감사,2026-03-12,견적,시정,계약법,2026-05-12,재무과,김,완료,2026-05-01,서식 개정,서식,아니오,2026-05-10";
    const r = run(t);
    expect(r.score).toBe(100);
    expect(r.findings).toHaveLength(0);
  });
  it("기한이 지난 진행을 지적한다", () => {
    const t = base + "F-1,감사,2026-03-12,견적,시정,계약법,2026-05-12,재무과,김,진행,,계획,,아니오,";
    const codes = run(t).findings.map((f) => f.code);
    expect(codes).toContain("overdue");
    expect(codes).toContain("in_progress");
  });
  it("기한이 지나치게 길면 지적한다", () => {
    const t = base + "F-1,감사,2026-03-12,견적,시정,계약법,2026-12-31,재무과,김,완료,2026-05-01,서식,서식,아니오,2026-05-10";
    expect(run(t).findings.map((f) => f.code)).toContain("due_loose");
  });
  it("기한이 지적일보다 앞서면 지적한다", () => {
    const t = base + "F-1,감사,2026-03-12,견적,시정,계약법,2026-03-01,재무과,김,완료,2026-03-05,서식,서식,아니오,2026-03-10";
    expect(run(t).findings.map((f) => f.code)).toContain("due_before");
  });
  it("완료인데 증빙이 없으면 지적한다", () => {
    const t = base + "F-1,감사,2026-03-12,견적,시정,계약법,2026-05-12,재무과,김,완료,2026-05-01,서식,,아니오,2026-05-10";
    const r = run(t);
    expect(r.findings.map((f) => f.code)).toContain("evidence_missing");
  });
  it("재발 지적을 센다", () => {
    const t = base + "F-1,감사,2026-03-12,견적,시정,계약법,2026-05-12,재무과,김,완료,2026-05-01,서식,서식,예,2026-05-10";
    const r = run(t);
    expect(r.findings.map((f) => f.code)).toContain("repeat_finding");
    expect(r.stats.repeated).toBe(1);
  });
  it("지적번호 중복을 지적한다", () => {
    const t = base + "F-1,감사,2026-03-12,견적,시정,계약법,2026-05-12,재무과,김,완료,2026-05-01,서식,서식,아니오,2026-05-10\n"
      + "F-1,감사,2026-03-12,정산,시정,계약법,2026-05-12,재무과,김,완료,2026-05-01,서식,서식,아니오,2026-05-10";
    expect(run(t).findings.find((f) => f.code === "dup_id").rows).toEqual([1, 2]);
  });
});

describe("내보내기", () => {
  it("CSV에 판정과 행 점수가 붙는다", () => {
    const csv = toCsv(run(SAMPLE_BAD_KO), "ko");
    const lines = csv.trim().split("\n");
    expect(lines[0]).toContain("판정");
    expect(lines[0]).toContain("행 점수");
    expect(lines).toHaveLength(13);
    expect(lines[1]).toContain("기한 초과");
  });
  it("영문 CSV 머리글", () => {
    const csv = toCsv(run(SAMPLE_BAD_EN), "en");
    expect(csv.split("\n")[0]).toContain("Verdict");
    expect(csv).toContain("late");
  });
  it("메타 값", () => {
    expect(VERSION).toBe("1.0.0");
    expect(RULE_DATE).toBe("2026-12-09");
    expect(run(SAMPLE_BAD_KO).asOf).toBe(AS);
  });
});
