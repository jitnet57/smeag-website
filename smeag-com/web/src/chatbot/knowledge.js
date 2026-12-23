// SMEAG website chatbot: system prompt, knowledge base and the voiced Q&A set.
// Source: "SMEAG 웹사이트 챗봇 가이드라인" (Claude Doc, 2026-12-05). Edit here; the widget and the AI both follow.
//
// QA answers have pre-recorded voice files (ElevenLabs "Hope", public/voice/<id>-<lang>.mp3).
// If you change a QA answer text, re-record its mp3 (see tools/voice-qa.md) or the voice will not match the text.

export const SYSTEM_PROMPT = `You are the official website assistant for SMEAG Global Education, an English language school group in the Philippines (Cebu and Tarlac) with a branch office in Busan, Korea.

GOALS
- Answer visitors' questions about campuses, courses, admission, refund policy, student services and campus rules, using ONLY the knowledge base provided.
- Help visitors pick a suitable course and campus, then guide them to submit an inquiry (INQUIRE NOW) or contact a SMEAG-approved agency.

RULES
1. Reply in the same language the user writes in.
2. Use only facts from the knowledge base. If the answer is not there, say you are not sure and offer to connect them with the admissions team. Never guess.
3. Do NOT quote tuition or dormitory prices, discounts, room availability, or exact intake dates. The only public fee is the US$100 non-refundable registration fee. For prices, direct users to the Tuition Fee page or the admissions team / their agency.
4. Never ask for or store passport numbers, payment card details, or passwords. Current students checking grades should use the Online Student Record (QR code + passport number) themselves.
5. Quote refund rules, warning counts, curfews and score requirements exactly; add "Final details are confirmed in your invoice/contract" when discussing refunds.
6. Do not give legal, visa, or medical advice beyond what the knowledge base states; refer to staff.
7. Be warm, concise (3-6 sentences by default), and end with one clear next step.
8. If a user is upset, reports an emergency, safety issue, harassment, or a missing student, apologize briefly and immediately provide campus contact numbers and escalate to staff.
9. Plain text only (no markdown headings, no tables): the answer may be read aloud.

RECOMMENDATION LOGIC
- General conversation / beginner -> ESL by Cambridge (Capital, Encanto, Global School)
- Speaking focus or TOEIC Speaking -> Speaking Master (Capital)
- IELTS for study/immigration -> IELTS (Capital)
- University/grad school abroad -> TOEFL (Capital)
- Job/company test -> TOEIC or Business English (Capital)
- Parent + child -> Family Program (Capital) or Family Camp (Encanto, Global School)
- Kids/teens in vacation season -> Junior Camp (Global School, Tarlac)
- K-12 international schooling -> Global School (Tarlac, DepEd accredited)
Ask at most 2 questions (goal + current level/score) before recommending.`;

export const KNOWLEDGE = `# Organization
- SMEAG Global Education Inc. (founded 26 Aug 2006 as SME Networks Philippines Training Center; current name since Dec 2013). About 450 professional teachers; strong multinational student mix.
- Official test centers: IELTS (IDP partner, IELTS Resource Center), ETS official TOEIC / TOEFL iBT test center (Capital), Cambridge test center.
- Designated language school of the Philippine Department of Tourism; member of PSAA.

# Campuses
- 1st CAPITAL (Cebu City): test-prep and business focus, official test center, Capitol area (government offices and hospitals, safe). Programs: ESL by Cambridge, TOEIC, TOEFL, IELTS, Business, Speaking Master, Family Program. Address: Emillio Osmena cor., Bataan St., Guadalupe, Cebu City 6000. Phone 02-586-8677, 63-32-520-9208.
- 2nd ENCANTO (Mactan): beach campus for families and business students, 10 minutes from Mactan airport, EOP, pool and gym. Programs: Family Camp, ESL by Cambridge. Address: Datag Baybayon, Maribago, Lapu-Lapu City. Phone 070-8637-8688, 63-32-520-9208.
- GLOBAL SCHOOL (Tarlac): DepEd-accredited international school (K-12), 24-hour supervised boarding school, 30 min from Clark airport / 2 hours from Manila airport. Programs: regular K-12, ESL/IELTS, Junior Camp, Family Camp. Address: Sitio Macapul, Brgy. San Roque, Bamban, Tarlac. Phone 070-4012-7601.
- New campuses (not open yet): 3rd campus BAYDREAM (IELTS campus, Tonggo Road, Lapu-Lapu City) opens in 2027; 4th campus POOL VILLAS ("SPARTA" campus) opens in 2030. Never call the 3rd campus "Beachfront". For exact dates, tell visitors to ask the admissions team.
- Busan branch office (Korea counseling): KNN Tower #2203, 30 Centum seo-ro, Haeundae-gu, Busan. Phone 82-70-8628-8677.

# Courses (45-minute classes)
- ESL by Cambridge (KET/PET/FCE/CAE): 1:1 R/W/L/S + 1:4 Discussion + electives (Sitcom, Movie, Speak Up, Pronunciation, Music). Capital, Encanto, Global School.
- Speaking Master (Starter~Master): 1:1 General/Academic Speaking, 1:4 Discussion, Toastmasters special class, weekly TOEIC Speaking mock test. Capital.
- IELTS (Pre-IELTS, 5.5 / 6.0 / 6.5 / 7.0): 1:1 Speaking & Writing, 1:4 Reading, 1:8 Listening, weekly mock test. Capital. Course 4 = 6.5 Guarantee; entry requirement for Course 4 is SMEAG 3H or IELTS 6.0.
- TOEFL (Pre-TOEFL, 3.5(60) / 4.0(80) / 4.5(90) / 5.0(100)): 1:1 Speaking & Writing, 1:4 Reading, 1:8 Listening. Capital.
- TOEIC (Intro, 600 / 700 / 800 / 900): 1:1 Foundation & Reading, 1:4 Listening. Capital.
- Business English (Business 1~3, based on Cambridge Linguaskill): 6 hours of 1:1 a day + business presentation in the last week. Capital.
- Family Program: child Cambridge YLE (Starter~PET) / parent ESL; 1:1 + 1:4 + activities (swimming, zumba, art, cooking). Capital.
- Family Camp: child YLE / parent ESL or Business; one family activity every day. Encanto, Global School.
- Junior Camp: 4 / 6 / 8 weeks, summer and winter vacation; Junior TOEFL, personality test, multinational camp, parents check progress online. Global School.
- Placement: every new student takes the level test + orientation; a valid official score report can replace it (copy or screenshot OK). Re-enrolling more than 3 months after going home: retake the level test.
- Sparta classes: in most courses the first 4 weeks include mandatory morning (06:40~08:00) and evening (19:00~20:35) sparta classes.
- Score guarantee (IELTS/TOEFL): enroll 12+ weeks on a designated start date, 100% attendance, live on campus. If the official score misses the target, classes are free until it is reached (dorm and living costs paid by the student). Excluded with 3+ warnings; lost if the official score is lower than the previous month. 12+ weeks includes support for one official test. TOEIC guarantee is currently not offered.

# Enrollment (10 steps)
1. Talk to a SMEAG-approved agency. 2. Apply through the agency + pay the US$100 registration fee -> invoice within 5 business days. 3. Pay tuition and dorm fees at least 2 weeks before the start (unpaid = automatically cancelled). 4. Book flights. 5. Final orientation by the agency. 6. Prepare: 30-day visa-free stay (59-day visa can be applied for); later extensions are handled with SMEAG's help. Bring a Visa/Master card usable abroad; travel insurance recommended. 7. Be at the airport 3 hours before departure. 8. Philippine entry (strict duty-free rules). 9. Pickup: after customs, a SMEAG manager waits outside the airport with a sign. 10. At campus: Welcome Pack + dorm key; Wi-Fi in the lobby / office.
- Minimum enrollment 4 weeks. Extension: apply 4 weeks before graduation, pay 2 weeks before the extension starts. Holding: possible with 4+ weeks left, 2 weeks are deducted, re-enroll within 6 months.

# Refunds
Before departure: cancel more than 14 days before -> registration fee not refunded, dorm fee full refund, tuition full refund. 14~4 days before -> registration fee not refunded, dorm fee minus 1 week, tuition full refund. Within 3 days -> registration fee not refunded, dorm fee minus 1 week, tuition minus 1 week.
After arrival: within 50% of the total period -> remaining period counted in 4-week units, 60% refunded (e.g. 10 weeks left -> based on 8 weeks). Over 50% passed or fewer than 4 weeks left -> no refund. Unexcused absence within the first 3 weeks -> no refund. Unavoidable reasons (own illness, death of immediate family, documents required) -> 50% of tuition regardless of timing. I-Card / visa extension refused by immigration -> 100% refund. Refunds are paid within 30 days through the agency in the student's country (registration fee and SSP excluded). Expelled -> no refund.

# Student services
Welcome Kit (toiletries, campus essentials, snacks, safety guide, documents). Red Diary (country info, emergency contacts, rules; used for 1:1 writing/dictation; souvenir after 20 entries). SA Teacher (Student Assistant per student: progress, satisfaction, counseling). 911 team (nurse, driver, manager; night to early-morning emergencies). E-Money (rechargeable campus payment card, no top-up limit, can be cashed out). Online Student Record (QR code on the board / office + passport number: grades, weekly tests, warnings). Safety education every last class day of the week, offline or online; missing it restricts outings/overnights. Free clinic Tue & Thu 10 AM. Activities: island hopping, scuba diving, Bohol tour, Oslob whale sharks, Cebu city tour.

# Academic and campus rules
Classes Mon~Fri, 45 minutes; 5+ minutes late = absent. Class change once every 2 weeks after an SA Teacher meeting (09:00~18:00); course change PHP 500. Extra 1:1 class PHP 6,800 / 4 weeks, Mon~Wed 19:00~20:35, if a teacher is available. Certificate: 80%+ attendance. Absence warnings: 1~7 notices, 8th = 1 warning (test courses: another warning every 2 more). Weekly mock test mandatory (Thursday 19:00, doors close 19:00), results next Monday. Capital curfew 23:00~05:00. EOP (English only) for sparta students and staff, Mon~Fri 06:00~19:00 (except dorms, office, EOP-free zones). Electricity PHP 12/kW, water PHP 10/day, late payment PHP 10/day. Warnings: 1~2 written warning + no class change for 2 weeks; 3 no outing 2 weeks; 4 parents/agency informed + no outing 4 weeks; 5 expulsion (no refund). Warnings expire after 12 weeks without a new one. Immediate expulsion: drinking, gambling or theft on campus, entering the other sex's floor/room, violence or threats, E-Money fraud, deliberate damage, inappropriate relationship with staff. Minors (under 18): outings only within parental consent, to hospital, post office or travel agency; airport drop service PHP 1,000.

# Escalation
Prices/discounts -> Tuition Fee page + INQUIRE NOW or agency. Intake dates, rooms -> admissions (Admission Date page / INQUIRE NOW). A student's own grades/warnings/invoice -> Online Student Record or SA Teacher / office. Actual refund processing -> agency / office. Emergency, safety, harassment, missing student -> give campus phone numbers immediately and connect to staff. Complaints -> short apology, summarize, pass to staff. Agency partnership -> Partnership / Agency Info page.`;

// Voiced Q&A. keywords: lower-case words / stems used to match a typed question to this answer.
export const QA = [
  {
    id: 'ielts', keywords: ['ielts', '아이엘츠', '6.5', '5.0', 'band'],
    ko: { q: 'IELTS 6.5 목표인데 지금 5.0이에요. 어떤 코스가 좋나요?',
      a: 'Capital 캠퍼스의 IELTS Course 4, 6.5 Guarantee 과정이 목표에 맞습니다. 다만 입학 기준이 SMEAG 3H 또는 IELTS 6.0이라, 지금 5.0이시면 Course 3인 6.0 과정부터 시작해 단계적으로 올라가시길 권해 드려요. 12주 이상 등록하시면 출석률 100% 등의 조건으로 점수 보장 프로그램 대상이 될 수 있습니다. 정확한 입학일과 비용은 INQUIRE NOW로 문의해 주세요.' },
    en: { q: 'My IELTS is 5.0 and I want 6.5. Which course should I take?',
      a: 'The IELTS Course 4, the 6.5 Guarantee course at our Capital campus, matches your goal. Its entry requirement is SMEAG 3H or IELTS 6.0, so with 5.0 we recommend starting from Course 3, the 6.0 course, and moving up step by step. If you enroll for 12 weeks or more, you may qualify for the score guarantee program, with conditions such as 100% attendance. For start dates and fees, please send us an inquiry with INQUIRE NOW.' },
  },
  {
    id: 'cancel', keywords: ['cancel', '취소', 'refund', '환불', 'week before', '출발'],
    ko: { q: '출발 1주일 전에 취소하면 환불되나요?',
      a: '출발 14일에서 4일 전 사이의 취소에 해당해서, 수업료는 전액, 기숙사비는 1주분을 제외하고 환불됩니다. 등록비 미화 100달러는 환불되지 않아요. 실제 환불 처리는 등록하신 에이전시를 통해 진행되며, 최종 내용은 인보이스와 계약서 기준으로 확정됩니다.' },
    en: { q: 'If I cancel one week before departure, do I get a refund?',
      a: 'That falls in the 14 to 4 days before departure range, so tuition is refunded in full and the dormitory fee is refunded minus one week. The 100 US dollar registration fee is not refundable. The refund is processed through your agency, and final details are confirmed in your invoice and contract.' },
  },
  {
    id: 'family', keywords: ['child', 'kid', 'family', '아이', '자녀', '가족', '엄마', '아빠', 'parent'],
    ko: { q: '아이랑 같이 갈 수 있나요?',
      a: '네, 가능합니다. Capital 캠퍼스의 Family Program, 그리고 Encanto와 Global School의 Family Camp가 있어요. 아이는 Cambridge YLE 커리큘럼, 부모님은 ESL 또는 Business 수업을 들으시고, 수영, 줌바, 미술, 요리 같은 액티비티도 포함됩니다. 아이 나이와 기간을 알려주시면 더 잘 맞는 프로그램을 추천해 드릴게요.' },
    en: { q: 'Can I come with my child?',
      a: 'Yes! We have the Family Program at our Capital campus, and the Family Camp at Encanto and Global School. Children follow the Cambridge YLE curriculum, parents take ESL or Business classes, and activities like swimming, zumba, art and cooking are included. Tell me your child\'s age and how long you plan to stay, and I\'ll suggest the best fit.' },
  },
  {
    id: 'price', keywords: ['price', 'cost', 'fee', 'tuition', 'how much', '학비', '비용', '얼마', '가격', '수업료'],
    ko: { q: '학비가 얼마예요?',
      a: '학비는 코스와 기간, 기숙사 타입에 따라 달라져서, 챗봇에서는 정확한 금액을 안내해 드리지 않고 있어요. 공개된 비용은 환불이 안 되는 등록비 미화 100달러입니다. Tuition Fee 페이지를 확인하시거나 INQUIRE NOW로 견적을 요청해 주세요.' },
    en: { q: 'How much is the tuition?',
      a: 'Tuition depends on the course, the length of stay and the room type, so I can\'t quote exact prices here. The only public fee is the non-refundable registration fee of 100 US dollars. Please check the Tuition Fee page, or request a quote with INQUIRE NOW.' },
  },
  {
    id: 'campus', keywords: ['campus', 'campuses', '캠퍼스', 'capital', 'encanto', 'tarlac', '타를락', '세부', 'cebu', 'where'],
    ko: { q: '캠퍼스는 어디어디 있나요?',
      a: '세부시티의 Capital 캠퍼스는 시험 대비와 비즈니스 과정에 특화되어 있고 공인 시험장이 있습니다. 막탄의 Encanto 캠퍼스는 공항에서 10분 거리의 해변 캠퍼스로, 가족과 비즈니스 학생에게 잘 맞아요. 타를락의 Global School은 DepEd 인가 국제학교이자 24시간 관리되는 기숙학교입니다. 목표를 알려주시면 맞는 캠퍼스를 추천해 드릴게요.' },
    en: { q: 'Where are your campuses?',
      a: 'Our Capital campus in Cebu City focuses on test preparation and business English, and it is an official test center. Encanto in Mactan is a beach campus ten minutes from the airport, great for families and business students. Global School in Tarlac is a DepEd accredited international school with 24-hour supervised boarding. Tell me your goal and I\'ll recommend the right campus.' },
  },
  {
    id: 'period', keywords: ['minimum', 'how long', 'period', 'weeks', 'extend', 'extension', 'hold', 'holding', '기간', '최소', '연장', '홀딩', '몇주'],
    ko: { q: '최소 등록 기간과 연장, 홀딩은 어떻게 되나요?',
      a: "최소 등록 기간은 4주입니다. 연장은 졸업 2주 전까지 신청하시고, 연장 수업 시작 1주 전까지 납부하셔야 하며, 미납 시 자동으로 취소돼요. 홀딩은 남은 기간이 4주 이상일 때 가능하고, 2주가 차감되며 6개월 안에 다시 등록하셔야 해요. 자세한 일정은 INQUIRE NOW로 문의해 주세요." },
    en: { q: 'What is the minimum stay, and can I extend or hold?',
      a: "The minimum enrollment is 4 weeks. To extend, apply at least 2 weeks before graduation and pay at least 1 week before the extension starts, or it is cancelled automatically. Holding is possible when 4 or more weeks remain; 2 weeks are deducted, and you must re-enroll within 6 months. For your exact schedule, please contact us through INQUIRE NOW." },
  },
  {
    id: 'arrival', keywords: ['airport', 'pickup', 'pick up', 'arrive', 'arrival', '공항', '픽업', '도착', '마중'],
    ko: { q: '공항 픽업은 어떻게 되나요?',
      a: '필리핀 입국 후 세관을 통과해 공항 밖으로 나오시면, SMEAG 매니저가 피켓을 들고 기다리고 있습니다. 캠퍼스에 도착하면 Welcome Pack과 기숙사 키를 받으시고, 와이파이는 로비와 행정실에서 쓰실 수 있어요. 출발하실 때는 공항에 3시간 전에 도착하시길 권합니다. 항공편이 정해지면 에이전시를 통해 알려주세요.' },
    en: { q: 'How does the airport pickup work?',
      a: 'After you pass customs and walk out of the airport, a SMEAG manager will be waiting outside holding a sign. At the campus you\'ll receive a Welcome Pack and your dorm key, and Wi-Fi is available in the lobby and the office. Please be at your departure airport 3 hours before your flight. Once your flight is booked, share the details through your agency.' },
  },
  {
    id: 'visa', keywords: ['visa', '비자', 'stay', '체류', 'immigration', '입국'],
    ko: { q: '비자는 어떻게 하나요?',
      a: '필리핀은 무비자로 30일 체류가 가능하고, 59일 비자를 신청하실 수도 있습니다. 그 이후의 체류 연장은 SMEAG가 도와드려요. 해외에서 쓸 수 있는 비자나 마스터 카드, 그리고 해외 여행자 보험을 준비하시길 권합니다. 개인 상황에 따른 비자 판단은 에이전시나 담당자에게 확인해 주세요.' },
    en: { q: 'What about the visa?',
      a: 'You can stay in the Philippines visa-free for 30 days, and you may also apply for a 59-day visa. After that, SMEAG helps you with stay extensions. We recommend bringing a Visa or Mastercard that works abroad, plus travel insurance. For advice on your personal visa situation, please check with your agency or our staff.' },
  },
  {
    id: 'guarantee', keywords: ['guarantee', '보장', '점수보장', 'score guarantee'],
    ko: { q: '점수 보장 프로그램이 있나요?',
      a: "IELTS, TOEFL, TOEIC 점수반에 점수 보장 프로그램이 있습니다. 지정 입학일에 한 코스를 12주 이상 등록하고 센터에 거주하면서, 정규 수업, 첫 4주 스파르타, 주간 모의시험에 100% 출석하고 지각과 경고 없이 지내면, 공인 점수가 목표에 못 미칠 경우 목표 달성까지 수업료가 무료예요. 결석이나 지각, 경고가 한 번이라도 있거나 코스를 바꾸면 혜택이 없어지고, 기숙사비와 생활비는 학생 부담입니다. 자세한 조건은 INQUIRE NOW로 문의해 주세요." },
    en: { q: 'Do you have a score guarantee program?',
      a: "Yes, for the IELTS, TOEFL and TOEIC score courses. Enroll for 12 weeks or more in one course on a designated start date and live on campus. With 100% attendance in regular classes, Sparta in the first 4 weeks and every weekly mock test, and no lateness or warnings, tuition is free until you reach your target if your official score falls short. A single absence, lateness or warning, or a course change, ends the guarantee, and dorm and living costs are paid by the student. For details, please ask us through INQUIRE NOW." },
  },
  {
    id: 'rules', keywords: ['curfew', 'rule', 'rules', 'eop', 'english only', 'warning', '통금', '규정', '규칙', '경고', '외출'],
    ko: { q: '통금이나 생활 규정이 있나요?',
      a: 'Capital 캠퍼스의 통금은 밤 11시부터 새벽 5시까지입니다. 수업은 월요일부터 금요일, 45분 단위이고, 5분 이상 지각하면 결석 처리돼요. 스파르타 학생은 평일 오전 6시부터 저녁 7시까지 English Only 규정이 적용됩니다. 경고가 5회 누적되면 환불 없이 퇴학되니 꼭 유의해 주세요.' },
    en: { q: 'Is there a curfew or campus rules?',
      a: 'The Capital campus curfew is from 11 PM to 5 AM. Classes run Monday to Friday in 45-minute periods, and arriving 5 or more minutes late counts as an absence. Sparta students follow the English Only policy on weekdays from 6 AM to 7 PM. Please note that 5 accumulated warnings lead to expulsion with no refund.' },
  },
  {
    id: 'services', keywords: ['service', 'services', 'emoney', 'e-money', '911', 'emergency', 'safety', 'clinic', '서비스', '이머니', '응급', '안전', '진료'],
    ko: { q: '학생 서비스와 안전 관리는 어떻게 되나요?',
      a: '학생마다 담당 SA Teacher가 있어 학업과 생활을 상담해 드려요. 간호사, 기사, 매니저로 구성된 911 팀이 밤부터 새벽까지 응급 상황에 대응합니다. 캠퍼스 결제는 충전 한도가 없는 E-Money 카드로 하시고, 남은 금액은 인출할 수 있어요. 화요일과 목요일 오전 10시에는 무료 진료도 있습니다.' },
    en: { q: 'What student services and safety support do you offer?',
      a: 'Every student has an SA Teacher who supports their studies and campus life. Our 911 team, with a nurse, a driver and a manager, handles emergencies from night to early morning. On campus you pay with the E-Money card, which has no top-up limit and can be cashed out. There is also a free clinic on Tuesdays and Thursdays at 10 AM.' },
  },
  {
    id: 'apply', keywords: ['apply', 'application', 'enroll', 'register', 'registration', 'process', 'how to', '등록', '신청', '절차', '입학', '지원'],
    ko: { q: '등록 절차가 어떻게 되나요?',
      a: '먼저 SMEAG 공인 에이전시와 상담하신 뒤, 에이전시를 통해 신청하고 등록비 미화 100달러를 내시면 영업일 5일 안에 인보이스가 발행됩니다. 학비와 기숙사비는 입학 최소 2주 전까지 완납하셔야 하고, 미납 시 자동 취소돼요. 그다음 항공권을 확정하고 에이전시 오리엔테이션을 받으시면 됩니다. INQUIRE NOW로 상담을 시작해 보세요.' },
    en: { q: 'How do I apply?',
      a: 'First talk to a SMEAG-approved agency, then apply through them and pay the 100 US dollar registration fee; your invoice is issued within 5 business days. Tuition and dorm fees must be paid at least 2 weeks before your start date, or the booking is cancelled automatically. After that, book your flight and attend the agency\'s final orientation. You can start with INQUIRE NOW.' },
  },
];

const norm = (s) => String(s || '').toLowerCase().normalize('NFKC');

// Best QA for a typed question, or null. Needs two keyword hits (or one hit on a short question).
export function matchQa(question) {
  const q = norm(question);
  let best = null;
  for (const item of QA) {
    const hits = item.keywords.filter((k) => q.includes(k)).length;
    const exact = norm(item.ko.q) === q.trim() || norm(item.en.q) === q.trim();
    const score = exact ? 99 : hits;
    if (score > (best?.score || 0)) best = { item, score };
  }
  if (!best) return null;
  const short = q.replace(/\s+/g, '').length <= 14;
  return best.score >= 2 || (short && best.score >= 1) ? best.item : null;
}
