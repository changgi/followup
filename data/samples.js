/* 표본 — 모두 가상 기관(한빛구청 감사담당관)의 가상 지적 대장입니다. 실존 감사·기관과 관계가 없습니다.
   표본의 날짜는 2026년 12월 기준입니다. */

const BAD_KO = `지적번호,감사명,지적일,지적내용,처분구분,근거조항,개선기한,담당부서,담당자,조치상태,조치일,조치내용,증빙,유형,재발여부,보고일,공개여부
F-01,2026년 자체감사,2026-03-12,수의계약 견적 2곳만 받음,시정,지방계약법 시행령 제30조,2026-05-12,재무과,김서연,완료,2026-07-30,견적 3곳 이상 받도록 서식 개정,,계약,아니오,2026-08-05,예
F-02,2026년 자체감사,2026-03-12,출장비 정산 누락 3건,시정,공무원 여비 규정 제23조,2026-05-12,총무과,박준호,완료,2026-05-08,3건 환수 조치,정산서 사본,예산,아니오,2026-05-20,예
F-03,2026년 자체감사,2026-03-12,보유기간 지난 개인정보 미파기,개선,개인정보 보호법 제21조,2026-05-12,정보화담당관,이도현,미착수,,,없음,개인정보,예,,예
F-04,2026년 자체감사,2026-03-12,회의록 미작성 12건,주의,지방자치법 제28조,2026-05-12,기획과,최유진,진행,,회의록 서식 배포·작성자 교육 예정,,행정,아니오,,예
F-05,2026년 상반기 특정감사,2026-04-02,보조금 정산 지연,시정,보조금 관리에 관한 법률 제26조,2026-06-02,복지과,한지우,완료,2026-05-28,정산 4건 완료,,보조금,아니오,2026-06-10,예
F-06,2026년 상반기 특정감사,2026-04-02,기록물 등록 누락 120건,개선,,2026-06-02,기록관리팀,정민수,완료,2026-06-01,120건 등록 완료,,기록,아니오,,예
F-07,2026년 상반기 특정감사,2026-04-02,예산 집행률 부풀림,시정,지방재정법 제66조,,재무과,김서연,미착수,,,없음,예산,예,,예
F-08,2026년 상반기 특정감사,2026-04-02,민원 답변 지연 27건,권고,민원 처리에 관한 법률 제20조,2026-06-02,민원봉사과,오세라,완료,2026-04-30,처리기한 알림 시스템 도입,시스템 화면,민원,아니오,2026-05-15,예
F-09,2026년 상반기 특정감사,2026-04-02,출입카드 미회수 5건,개선,개인정보 보호법 제29조,2026-06-02,총무과,박준호,완료,2026-06-02,,회수 대장,보안,아니오,,예
F-10,2026년 하반기 자체감사,2026-09-15,계약 검수 미실시,시정,지방계약법 제17조,2026-11-15,재무과,김서연,,,,,,계약,아니오,,예
F-11,2026년 하반기 자체감사,2026-09-15,교육 이수 미등록 8명,권고,교육훈련 규정 제12조,2026-11-15,총무과,이현,완료,2026-11-06,8명 이수 등록,이수 대장,교육,아니오,2026-11-20,예
F-12,2026년 하반기 자체감사,2026-09-15,용역 준공검사 지연,주의,지방계약법 제17조,2026-11-15,시설관리팀,강지훈,진행,,준공검사 일정 조정 중,,시설,아니오,,예`;

const CLEAN_KO = `지적번호,감사명,지적일,지적내용,처분구분,근거조항,개선기한,담당부서,담당자,조치상태,조치일,조치내용,증빙,유형,재발여부,보고일,공개여부
F-01,2026년 자체감사,2026-03-12,수의계약 견적 2곳만 받음,시정,지방계약법 시행령 제30조,2026-05-12,재무과,김서연,완료,2026-05-06,견적 3곳 이상 받도록 서식 개정,개정 서식,계약,아니오,2026-05-15,예
F-02,2026년 자체감사,2026-03-12,출장비 정산 누락 3건,시정,공무원 여비 규정 제23조,2026-05-12,총무과,박준호,완료,2026-05-08,3건 환수 조치,정산서 사본,예산,아니오,2026-05-20,예
F-03,2026년 자체감사,2026-03-12,보유기간 지난 개인정보 미파기,개선,개인정보 보호법 제21조,2026-05-12,정보화담당관,이도현,완료,2026-05-11,보유기간 지난 42건 파기,파기 확인서,개인정보,아니오,2026-05-18,예
F-04,2026년 자체감사,2026-03-12,회의록 미작성 12건,주의,지방자치법 제28조,2026-05-12,기획과,최유진,완료,2026-04-28,회의록 서식 배포·작성자 교육,교육 결과 보고,행정,아니오,2026-05-08,예
F-05,2026년 상반기 특정감사,2026-04-02,보조금 정산 지연,시정,보조금 관리에 관한 법률 제26조,2026-06-02,복지과,한지우,완료,2026-05-28,정산 4건 완료,정산 보고서,보조금,아니오,2026-06-10,예
F-06,2026년 상반기 특정감사,2026-04-02,기록물 등록 누락 120건,개선,공공기록물 관리에 관한 법률 제18조,2026-06-02,기록관리팀,정민수,완료,2026-06-01,120건 등록 완료,등록 대장,기록,아니오,2026-06-09,예
F-07,2026년 상반기 특정감사,2026-04-02,예산 집행률 부풀림,시정,지방재정법 제66조,2026-06-02,재무과,김서연,완료,2026-05-30,집행률 산정 기준 정정,정정 보고서,예산,아니오,2026-06-08,예
F-08,2026년 상반기 특정감사,2026-04-02,민원 답변 지연 27건,권고,민원 처리에 관한 법률 제20조,2026-06-02,민원봉사과,오세라,완료,2026-04-30,처리기한 알림 시스템 도입,시스템 화면,민원,아니오,2026-05-15,예
F-09,2026년 상반기 특정감사,2026-04-02,출입카드 미회수 5건,개선,개인정보 보호법 제29조,2026-06-02,총무과,박준호,완료,2026-06-02,5건 회수·권한 말소,회수 대장,보안,아니오,2026-06-11,예
F-10,2026년 하반기 자체감사,2026-09-15,계약 검수 미실시,시정,지방계약법 제17조,2026-11-15,재무과,김서연,완료,2026-11-10,검수 체크리스트 도입,검수 조서,계약,아니오,2026-11-20,예
F-11,2026년 하반기 자체감사,2026-09-15,교육 이수 미등록 8명,권고,교육훈련 규정 제12조,2026-11-15,총무과,이현,완료,2026-11-06,8명 이수 등록,이수 대장,교육,아니오,2026-11-20,예
F-12,2026년 하반기 자체감사,2026-09-15,용역 준공검사 지연,주의,지방계약법 제17조,2026-11-15,시설관리팀,강지훈,완료,2026-11-12,일정 조정 후 준공검사 실시,검사 조서,시설,아니오,2026-11-20,예`;

const BAD_EN = `Finding ID,Audit,Found on,Finding,Measure,Basis,Due,Department,Assignee,Status,Done on,Action,Evidence,Type,Recurrence,Reported on,Public
F-01,2026 self-audit,2026-03-12,Only two quotes for a sole-source contract,Correction,Enforcement Decree of the Local Contracts Act art. 30,2026-05-12,Finance,Kim Seo-yeon,Done,2026-07-30,Form revised to require three quotes,,Contract,No,2026-08-05,Yes
F-02,2026 self-audit,2026-03-12,Three travel claims missing,Correction,Travel Expenses Rules art. 23,2026-05-12,General Affairs,Park Jun-ho,Done,2026-05-08,Three claims recovered,Copy of settlements,Budget,No,2026-05-20,Yes
F-03,2026 self-audit,2026-03-12,Personal data kept past retention,Improvement,Personal Information Protection Act art. 21,2026-05-12,Digital Office,Lee Do-hyeon,Not started,,,None,Privacy,Yes,,Yes
F-04,2026 self-audit,2026-03-12,Twelve meetings without minutes,Caution,Local Autonomy Act art. 28,2026-05-12,Planning,Choi Yu-jin,In progress,,Template and training planned,,Administration,No,,Yes
F-05,2026 H1 special audit,2026-04-02,Late settlement of subsidies,Correction,Subsidy Management Act art. 26,2026-06-02,Welfare,Han Ji-u,Done,2026-05-28,Four settlements completed,,Subsidy,No,2026-06-10,Yes
F-06,2026 H1 special audit,2026-04-02,120 records never registered,Improvement,,2026-06-02,Records,Jung Min-su,Done,2026-06-01,120 records registered,,Records,No,,Yes
F-07,2026 H1 special audit,2026-04-02,Execution rate overstated,Correction,Local Finance Act art. 66,,Finance,Kim Seo-yeon,Not started,,,None,Budget,Yes,,Yes
F-08,2026 H1 special audit,2026-04-02,27 civil replies late,Recommendation,Civil Petition Act art. 20,2026-06-02,Civil Service,Oh Se-ra,Done,2026-04-30,Deadline alert system introduced,System screen,Civil,No,2026-05-15,Yes
F-09,2026 H1 special audit,2026-04-02,Five access cards not returned,Improvement,Personal Information Protection Act art. 29,2026-06-02,General Affairs,Park Jun-ho,Done,2026-06-02,,Return ledger,Security,No,,Yes
F-10,2026 H2 self-audit,2026-09-15,No inspection of a contract,Correction,Local Contracts Act art. 17,2026-11-15,Finance,Kim Seo-yeon,,,,,,Contract,No,,Yes
F-11,2026 H2 self-audit,2026-09-15,Eight staff not recorded for training,Recommendation,Training Rules art. 12,2026-11-15,General Affairs,Lee Hyeon,Done,2026-11-06,Eight staff recorded,Training ledger,Training,No,2026-11-20,Yes
F-12,2026 H2 self-audit,2026-09-15,Late completion inspection,Caution,Local Contracts Act art. 17,2026-11-15,Facilities,Kang Ji-hun,In progress,,Inspection schedule being adjusted,,Facilities,No,,Yes`;

const CLEAN_EN = `Finding ID,Audit,Found on,Finding,Measure,Basis,Due,Department,Assignee,Status,Done on,Action,Evidence,Type,Recurrence,Reported on,Public
F-01,2026 self-audit,2026-03-12,Only two quotes for a sole-source contract,Correction,Enforcement Decree of the Local Contracts Act art. 30,2026-05-12,Finance,Kim Seo-yeon,Done,2026-05-06,Form revised to require three quotes,Revised form,Contract,No,2026-05-15,Yes
F-02,2026 self-audit,2026-03-12,Three travel claims missing,Correction,Travel Expenses Rules art. 23,2026-05-12,General Affairs,Park Jun-ho,Done,2026-05-08,Three claims recovered,Copy of settlements,Budget,No,2026-05-20,Yes
F-03,2026 self-audit,2026-03-12,Personal data kept past retention,Improvement,Personal Information Protection Act art. 21,2026-05-12,Digital Office,Lee Do-hyeon,Done,2026-05-11,42 files past retention destroyed,Destruction certificate,Privacy,No,2026-05-18,Yes
F-04,2026 self-audit,2026-03-12,Twelve meetings without minutes,Caution,Local Autonomy Act art. 28,2026-05-12,Planning,Choi Yu-jin,Done,2026-04-28,Template issued and writers trained,Training report,Administration,No,2026-05-08,Yes
F-05,2026 H1 special audit,2026-04-02,Late settlement of subsidies,Correction,Subsidy Management Act art. 26,2026-06-02,Welfare,Han Ji-u,Done,2026-05-28,Four settlements completed,Settlement report,Subsidy,No,2026-06-10,Yes
F-06,2026 H1 special audit,2026-04-02,120 records never registered,Improvement,Public Records Act art. 18,2026-06-02,Records,Jung Min-su,Done,2026-06-01,120 records registered,Register,Records,No,2026-06-09,Yes
F-07,2026 H1 special audit,2026-04-02,Execution rate overstated,Correction,Local Finance Act art. 66,2026-06-02,Finance,Kim Seo-yeon,Done,2026-05-30,Calculation basis corrected,Correction report,Budget,No,2026-06-08,Yes
F-08,2026 H1 special audit,2026-04-02,27 civil replies late,Recommendation,Civil Petition Act art. 20,2026-06-02,Civil Service,Oh Se-ra,Done,2026-04-30,Deadline alert system introduced,System screen,Civil,No,2026-05-15,Yes
F-09,2026 H1 special audit,2026-04-02,Five access cards not returned,Improvement,Personal Information Protection Act art. 29,2026-06-02,General Affairs,Park Jun-ho,Done,2026-06-02,Five cards returned and rights erased,Return ledger,Security,No,2026-06-11,Yes
F-10,2026 H2 self-audit,2026-09-15,No inspection of a contract,Correction,Local Contracts Act art. 17,2026-11-15,Finance,Kim Seo-yeon,Done,2026-11-10,Inspection checklist introduced,Inspection sheet,Contract,No,2026-11-20,Yes
F-11,2026 H2 self-audit,2026-09-15,Eight staff not recorded for training,Recommendation,Training Rules art. 12,2026-11-15,General Affairs,Lee Hyeon,Done,2026-11-06,Eight staff recorded,Training ledger,Training,No,2026-11-20,Yes
F-12,2026 H2 self-audit,2026-09-15,Late completion inspection,Caution,Local Contracts Act art. 17,2026-11-15,Facilities,Kang Ji-hun,Done,2026-11-12,Schedule adjusted and inspection completed,Schedule,Facilities,No,2026-11-20,Yes`;

export const SAMPLE_BAD_KO = BAD_KO;
export const SAMPLE_CLEAN_KO = CLEAN_KO;
export const SAMPLE_BAD_EN = BAD_EN;
export const SAMPLE_CLEAN_EN = CLEAN_EN;

export function sample(kind, lang = "ko") {
  const en = lang === "en";
  if (kind === "clean") return en ? CLEAN_EN : CLEAN_KO;
  return en ? BAD_EN : BAD_KO;
}
