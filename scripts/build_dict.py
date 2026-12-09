#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Followup 영문 사전을 만든다(키 = 화면에 보이는 한국어 그대로).

  python3 scripts/build_dict.py     → data/i18n-ko-en.json
"""
from __future__ import annotations

import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]

DICT = {
    "__title_en": "Followup — was the finding actually fixed",
    "__meta": {
        "og:locale": "en_US",
        "og:title": "Was the finding actually fixed",
        "og:description": "Deadline, action, evidence and recurrence of audit findings, judged on eight signals. The ledger is never sent.",
        "twitter:title": "Followup — was the finding actually fixed",
        "twitter:description": "A correction finished late, a completion with no evidence, a finding that came back — caught finding by finding.",
        "description": "Judge an audit finding ledger on measure and basis, due date, owner, action, evidence, recurrence, reporting and identity in eight signals, and see which findings passed their date or were closed without evidence. The ledger never leaves the browser.",
    },
    "__css": "",
    # ── 머리말 · 내비 ──
    "Followup 홈": "Followup home",
    "감사 지적 조치 판정": "Audit finding follow-through",
    "주요 섹션": "Main sections",
    "대장": "Ledger",
    "판정": "Verdict",
    "지적별": "By finding",
    "할 일": "To do",
    "보고서": "Report",
    "규칙": "Rules",
    "지적 대장 넣기로 바로 가기": "Skip to the finding ledger",
    # ── 히어로 ──
    "지적은,": "The finding —",
    "실제로 고쳐졌나": "was it actually fixed?",
    "감사 지적 대장의 지적마다 처분 구분과 근거, 개선기한, 담당, 조치 상태, 증빙, 재발, 보고·공개를 여덟 신호로 판정합니다. 기한을 넘겨 끝난 시정, 증빙 없이 완료로 적힌 조치, 두 해에 걸쳐 되풀이된 지적을 행 번호로 짚고 고칠 순서를 남깁니다. 대장은 저장되지도 전송되지도 않습니다.": "For every finding in an audit ledger, Followup judges eight signals: measure and basis, due date, owner, action status, evidence, recurrence, and reporting. A correction finished after its date, a completion written down with no evidence, and a finding repeated across two years are listed with row numbers and an order to fix. The ledger is neither stored nor sent.",
    "바로 판정하기": "Try the sample",
    "내 대장 넣기": "Try my own ledger",
    "판정 규칙": "Verdict rules",
    "판정 신호": "decision signals",
    "표본 지적": "sample findings",
    "지적 11건": "11 findings",
    "기한 경과": "past due",
    "전송": "sent",
    "표본 · 한빛구청 감사담당관 2026년 지적 대장": "Sample · Hanbit District Office, 2026 finding ledger",
    "표본 지적 대장 판정 요약": "Sample finding ledger verdict summary",
    "12행 · 17열": "12 rows · 17 columns",
    "여덟 신호 가운데 넷": "Four of the eight signals",
    "기한 준수": "Deadline",
    "조치 내용": "Action",
    "증빙": "Evidence",
    "재발": "Recurrence",
    "지적": "Finding",
    "처분": "Measure",
    "기한": "Due",
    "F-01 견적": "F-01 quotes",
    "시정": "correction",
    "기한 초과": "late",
    "F-03 파기": "F-03 disposal",
    "개선": "improvement",
    "미조치": "open",
    "F-02 정산": "F-02 settlement",
    "조치 완료": "fixed",
    "완료": "done",
    "증빙 없음": "no evidence",
    # ── 01 대장 ──
    "01 — 대장": "01 — Ledger",
    "지적마다 한 줄이면 됩니다": "One line per finding is enough",
    "머리글 한 줄과 지적 한 건당 한 줄입니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 처분 구분은 시정·개선·주의·권고·통보·고발·징계·변상 가운데, 조치 상태는 완료·진행·미착수 가운데 하나로 적어 주세요. 증빙은 자료 이름을 적으면 되고, 재발 여부와 공개 여부는 예·아니오로 적습니다. 대장은 브라우저 안에서만 읽습니다.": "One header line, then one line per finding. Commas and tabs both work, and a table copied from a spreadsheet can be pasted as it is. Write the measure as correction, improvement, caution, recommendation, notice, accusation, discipline or restitution; the status as done, in progress or not started; the evidence as the name of the material; recurrence and publication as yes or no. The ledger is read inside the browser only.",
    "지적 대장": "Finding ledger",
    "대장 파일 고르기": "Choose a ledger file",
    "표본 — 기한을 넘긴 지적이 있는 대장": "Sample — a ledger with a finding past its date",
    "표본 — 조치까지 끝난 대장": "Sample — a ledger fully acted on",
    "판정하기": "Judge",
    "비우기": "Clear",
    "머리글 예 — 지적번호, 감사명, 지적일, 지적내용, 처분구분, 근거조항, 개선기한, 담당부서, 담당자, 조치상태, 조치일, 조치내용, 증빙, 유형, 재발여부, 보고일, 공개여부. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — Finding ID, Audit, Found on, Finding, Measure, Basis, Due, Department, Assignee, Status, Done on, Action, Evidence, Type, Recurrence, Reported on, Public. Slightly different column names are recognised, and missing columns are skipped.",
    # ── 02 판정 ──
    "02 — 판정": "02 — Verdict",
    "이 대장은 지적을 끝까지 갔나": "Did this ledger carry the findings through?",
    "점수는 여덟 신호의 합입니다. 신호마다 그 신호가 걸리는 지적만 분모로 셉니다. 증빙과 보고는 완료로 적힌 지적에만 묻고, 조치가 끝난 지적의 기한 초과는 완료일과 기한을 견줍니다.": "The score is the sum of eight signals. Each signal counts only the findings it applies to: evidence and reporting are asked only of findings marked done, and a late completion is measured between the completion date and the due date.",
    "이행 점수": "Follow-through score",
    "높음": "High",
    "보통": "Medium",
    "낮음": "Low",
    "여덟 신호": "Eight signals",
    "발견한 것": "What was found",
    "전체": "All",
    "심각도 필터": "Severity filter",
    # ── 03 지적별 ──
    "03 — 지적별": "03 — By finding",
    "어느 지적부터 다시 볼까": "Which finding to look at first",
    "막대 하나가 지적 한 건이고, 길이는 그 행의 점수입니다. 점수가 낮은 지적부터 고치면 대장 전체가 가장 빨리 올라갑니다. 90점 아래 행은 표시를 붙였습니다.": "One bar is one finding, and its length is that row's score. Fixing the lowest scores first lifts the whole ledger fastest. Rows under 90 are marked.",
    "행별 점수": "Score by row",
    "90점 이상": "90 and above",
    "75–90점": "75–90",
    "75점 미만": "under 75",
    "지적 수": "findings",
    "행 평균": "row average",
    "가장 낮은 행": "lowest row",
    "90점 미만": "under 90",
    "처분·기한·조치": "Measure, due date, action",
    "미착수": "not started",
    "조치": "Action",
    "문제 유형 필터": "Problem filter",
    # ── 04 할 일 ──
    "04 — 할 일": "04 — To do",
    "이번에 고칠 세 가지": "Three things to fix now",
    "점수를 가장 많이 잃은 신호부터 정합니다. 고친 뒤 같은 대장을 다시 넣어 점수와 지적 행 수가 어떻게 움직이는지 남기세요.": "Start with the signal that lost the most points. After fixing, put the same ledger back in and record how the score and the number of flagged rows moved.",
    "확인 목록": "Checklist",
    # ── 05 보고서 ──
    "05 — 보고서": "05 — Report",
    "숫자에 조건을 붙여": "Put the conditions under the number",
    "지적마다 그 숫자가 나온 조건(지적 수, 적용한 기준과 그 근거)을 함께 적습니다. 이 보고서는 사람을 평가하지 않고, 다시 볼 지적과 자리를 정리할 뿐입니다.": "Every number is written with the conditions it came from — how many findings, which rule, and on what basis. This report does not evaluate anyone; it only lists the findings and places to look at again.",
    "문장 복사": "Copy the text",
    "Markdown 저장": "Save Markdown",
    "CSV 저장": "Save CSV",
    "인쇄 · PDF": "Print · PDF",
    # ── 06 규칙 ──
    "06 — 규칙": "06 — Rules",
    "무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
    "시정은 두 달, 개선·권고도 두 달": "Two months for a correction — and for improvement and recommendation",
    "자체감사기준 제28조제2항은 시정요구를 2개월 안에 처리하고 결과를 회보하도록, 개선요구·권고·통보는 2개월 안에 조치하거나 집행계획을 먼저 회보하도록 정합니다. 징계·문책은 1개월, 변상은 3개월입니다. 이 도구는 지적일과 처분 구분으로 그 기한을 계산해, 적힌 기한이 지나치게 늘어나 있거나 조치가 기한을 넘겼는지를 봅니다.": "Article 28(2) of the Self-Audit Standards requires a correction to be handled and reported within two months, and an improvement, recommendation or notice to be acted on — or an implementation plan reported first — within two months. Discipline is one month and restitution three. This tool computes that period from the finding date and the measure, then checks whether the written due date is stretched too far or the action ran past it.",
    "끝났다는 말에는 증빙과 보고가 따라야": "“Done” needs evidence and a report behind it",
    "같은 기준 제31조는 제출된 이행결과를 검토하고 보완자료를 요구하거나 이행을 독촉할 수 있게 하며, 정당한 사유 없이 이행하지 않으면 다시 감사할 수 있게 합니다. 완료로 적힌 지적에 증빙이 없거나 이행결과 보고일이 없으면, 조치가 있었어도 그것을 확인할 방법이 없습니다. 공개 여부는 같은 기준 제29조와 기관의 공개 계획을 따릅니다.": "Article 31 of the same standards lets the audit body review the reported result, ask for supporting material or press for implementation, and audit again where there is no just reason for inaction. When a finding marked done has no evidence or no date the result was reported, there is no way to confirm the action even if it happened. Publication follows Article 29 and the agency's disclosure plan.",
    "대장은 남지 않는다": "The ledger does not stay",
    "붙여넣은 대장은 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 기관(한빛구청)의 가상 대장이며, 실제 감사나 인물과 관계가 없습니다.": "A pasted ledger is read inside the browser and nothing is stored when the check ends. The report and CSV are created only when you save them yourself. Every sample is a fictional ledger of a fictional agency (Hanbit District Office) and has nothing to do with a real audit or real people.",
    "이 도구는 대장에 적힌 글자만 셉니다. 조치가 실제로 있었는지, 증빙이 그 조치를 보여 주는지, 지적 내용이 타당했는지는 열어 보지 않습니다. 기관이 정한 감사 처리 기준과 처분요구의 성격에 따라 달리 판단할 수 있으므로, 낮은 점수는 “틀렸다”가 아니라 “사람이 다시 보라”는 뜻입니다. 이 페이지는 감사나 법률 자문이 아닙니다.": "This tool counts only what the ledger says. It does not open anything to see whether a measure was actually carried out, whether the evidence shows it, or whether the finding itself was sound. An agency's own audit rules and the nature of the measure can lead to a different judgement, so a low score means “a person should look again”, not “this is wrong”. This page is not an audit or legal advice.",
    # ── 푸터 ──
    "감사 지적 대장의 지적마다 처분 구분·근거, 개선기한, 담당, 조치 상태, 증빙, 재발, 보고·공개를 여덟 신호로 판정하고 기한을 넘긴 지적을 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that judges every audit finding on measure and basis, due date, owner, action status, evidence, recurrence and reporting in eight signals, and points at the findings past their date. It neither stores nor sends the ledger anywhere.",
    "GitHub 저장소": "GitHub repository",
    "사용 안내": "How to use",
    "MIT 라이선스": "MIT licence",
    "판정 기준": "Verdict rules",
    "만든 사람": "Made by",
    "© 2026 송창기 · MIT License · 개인정보 처리 없음": "© 2026 Song Chang-gi · MIT License · no personal data processed",
    "버전": "Version",
    "· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
    "이 도구는 브라우저에서 대장을 판정합니다. JavaScript를 켜 주세요.": "This tool checks the ledger in your browser. Please turn on JavaScript.",
    # ── 속성 ──
    "감사 지적 대장의 지적마다 처분 구분·근거, 개선기한, 담당, 조치 상태, 증빙, 재발, 보고·공개를 여덟 신호로 판정하고 기한을 넘긴 지적과 증빙 없는 완료를 행 번호로 짚어 줍니다. 대장은 브라우저를 떠나지 않습니다.": "Judge every audit finding on measure and basis, due date, owner, action status, evidence, recurrence and reporting in eight signals, and see a finding past its date and a completion with no evidence by row number. The ledger never leaves the browser.",
    "지적은 실제로 고쳐졌나": "Was the finding actually fixed?",
    "감사 지적의 기한·조치·증빙·재발을 여덟 신호로. 대장은 전송되지 않습니다.": "Deadline, action, evidence and recurrence of audit findings on eight signals. The ledger is never sent.",
    "Followup 화면 — 감사 지적 대장의 여덟 신호 판정": "Followup — eight signals on an audit finding ledger",
    "Followup — 지적은 실제로 고쳐졌나": "Followup — was the finding actually fixed",
    "기한을 넘긴 시정, 증빙 없는 완료, 되풀이된 지적을 지적마다 짚습니다.": "A correction finished late, a completion with no evidence, a finding that came back — caught finding by finding.",
    "바닥글 링크": "Footer links",
}


def main() -> int:
    out = ROOT / "data" / "i18n-ko-en.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(DICT, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"wrote {out} — {len(DICT)} keys")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
