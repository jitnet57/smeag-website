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
    id: 'ielts', cat: 'course', keywords: ['ielts', '아이엘츠', '6.5', '5.0', 'band'],
    ko: { q: 'IELTS 6.5 목표인데 지금 5.0이에요. 어떤 코스가 좋나요?',
      a: 'Capital 캠퍼스의 IELTS Course 4, 6.5 Guarantee 과정이 목표에 맞습니다. 다만 입학 기준이 SMEAG 3H 또는 IELTS 6.0이라, 지금 5.0이시면 Course 3인 6.0 과정부터 시작해 단계적으로 올라가시길 권해 드려요. 12주 이상 등록하시면 출석률 100% 등의 조건으로 점수 보장 프로그램 대상이 될 수 있습니다. 정확한 입학일과 비용은 INQUIRE NOW로 문의해 주세요.' },
    en: { q: 'My IELTS is 5.0 and I want 6.5. Which course should I take?',
      a: 'The IELTS Course 4, the 6.5 Guarantee course at our Capital campus, matches your goal. Its entry requirement is SMEAG 3H or IELTS 6.0, so with 5.0 we recommend starting from Course 3, the 6.0 course, and moving up step by step. If you enroll for 12 weeks or more, you may qualify for the score guarantee program, with conditions such as 100% attendance. For start dates and fees, please send us an inquiry with INQUIRE NOW.' },
  },
  {
    id: 'cancel', cat: 'cost', keywords: ['cancel', '취소', 'refund', '환불', 'week before', '출발'],
    ko: { q: '출발 1주일 전에 취소하면 환불되나요?',
      a: '출발 14일에서 4일 전 사이의 취소에 해당해서, 수업료는 전액, 기숙사비는 1주분을 제외하고 환불됩니다. 등록비 미화 100달러는 환불되지 않아요. 실제 환불 처리는 등록하신 에이전시를 통해 진행되며, 최종 내용은 인보이스와 계약서 기준으로 확정됩니다.' },
    en: { q: 'If I cancel one week before departure, do I get a refund?',
      a: 'That falls in the 14 to 4 days before departure range, so tuition is refunded in full and the dormitory fee is refunded minus one week. The 100 US dollar registration fee is not refundable. The refund is processed through your agency, and final details are confirmed in your invoice and contract.' },
  },
  {
    id: 'family', cat: 'course', keywords: ['child', 'kid', 'family', '아이', '자녀', '가족', '엄마', '아빠', 'parent'],
    ko: { q: '아이랑 같이 갈 수 있나요?',
      a: '네, 가능합니다. Capital 캠퍼스의 Family Program, 그리고 Encanto와 Global School의 Family Camp가 있어요. 아이는 Cambridge YLE 커리큘럼, 부모님은 ESL 또는 Business 수업을 들으시고, 수영, 줌바, 미술, 요리 같은 액티비티도 포함됩니다. 아이 나이와 기간을 알려주시면 더 잘 맞는 프로그램을 추천해 드릴게요.' },
    en: { q: 'Can I come with my child?',
      a: 'Yes! We have the Family Program at our Capital campus, and the Family Camp at Encanto and Global School. Children follow the Cambridge YLE curriculum, parents take ESL or Business classes, and activities like swimming, zumba, art and cooking are included. Tell me your child\'s age and how long you plan to stay, and I\'ll suggest the best fit.' },
  },
  {
    id: 'price', cat: 'cost', keywords: ['price', 'cost', 'fee', 'tuition', 'how much', '학비', '비용', '얼마', '가격', '수업료'],
    ko: { q: '학비가 얼마예요?',
      a: '학비는 코스와 기간, 기숙사 타입에 따라 달라져서, 챗봇에서는 정확한 금액을 안내해 드리지 않고 있어요. 공개된 비용은 환불이 안 되는 등록비 미화 100달러입니다. Tuition Fee 페이지를 확인하시거나 INQUIRE NOW로 견적을 요청해 주세요.' },
    en: { q: 'How much is the tuition?',
      a: 'Tuition depends on the course, the length of stay and the room type, so I can\'t quote exact prices here. The only public fee is the non-refundable registration fee of 100 US dollars. Please check the Tuition Fee page, or request a quote with INQUIRE NOW.' },
  },
  {
    id: 'campus', cat: 'about', keywords: ['campus', 'campuses', '캠퍼스', 'capital', 'encanto', 'tarlac', '타를락', '세부', 'cebu', 'where'],
    ko: { q: '캠퍼스는 어디어디 있나요?',
      a: '세부시티의 Capital 캠퍼스는 시험 대비와 비즈니스 과정에 특화되어 있고 공인 시험장이 있습니다. 막탄의 Encanto 캠퍼스는 공항에서 10분 거리의 해변 캠퍼스로, 가족과 비즈니스 학생에게 잘 맞아요. 타를락의 Global School은 DepEd 인가 국제학교이자 24시간 관리되는 기숙학교입니다. 목표를 알려주시면 맞는 캠퍼스를 추천해 드릴게요.' },
    en: { q: 'Where are your campuses?',
      a: 'Our Capital campus in Cebu City focuses on test preparation and business English, and it is an official test center. Encanto in Mactan is a beach campus ten minutes from the airport, great for families and business students. Global School in Tarlac is a DepEd accredited international school with 24-hour supervised boarding. Tell me your goal and I\'ll recommend the right campus.' },
  },
  {
    id: 'period', cat: 'apply', keywords: ['minimum', 'how long', 'period', 'weeks', 'extend', 'extension', 'hold', 'holding', '기간', '최소', '연장', '홀딩', '몇주'],
    ko: { q: '최소 등록 기간과 연장, 홀딩은 어떻게 되나요?',
      a: "최소 등록 기간은 4주입니다. 연장은 졸업 2주 전까지 신청하시고, 연장 수업 시작 1주 전까지 납부하셔야 하며, 미납 시 자동으로 취소돼요. 홀딩은 남은 기간이 4주 이상일 때 가능하고, 2주가 차감되며 6개월 안에 다시 등록하셔야 해요. 자세한 일정은 INQUIRE NOW로 문의해 주세요." },
    en: { q: 'What is the minimum stay, and can I extend or hold?',
      a: "The minimum enrollment is 4 weeks. To extend, apply at least 2 weeks before graduation and pay at least 1 week before the extension starts, or it is cancelled automatically. Holding is possible when 4 or more weeks remain; 2 weeks are deducted, and you must re-enroll within 6 months. For your exact schedule, please contact us through INQUIRE NOW." },
  },
  {
    id: 'arrival', cat: 'apply', keywords: ['airport', 'pickup', 'pick up', 'arrive', 'arrival', '공항', '픽업', '도착', '마중'],
    ko: { q: '공항 픽업은 어떻게 되나요?',
      a: '필리핀 입국 후 세관을 통과해 공항 밖으로 나오시면, SMEAG 매니저가 피켓을 들고 기다리고 있습니다. 캠퍼스에 도착하면 Welcome Pack과 기숙사 키를 받으시고, 와이파이는 로비와 행정실에서 쓰실 수 있어요. 출발하실 때는 공항에 3시간 전에 도착하시길 권합니다. 항공편이 정해지면 에이전시를 통해 알려주세요.' },
    en: { q: 'How does the airport pickup work?',
      a: 'After you pass customs and walk out of the airport, a SMEAG manager will be waiting outside holding a sign. At the campus you\'ll receive a Welcome Pack and your dorm key, and Wi-Fi is available in the lobby and the office. Please be at your departure airport 3 hours before your flight. Once your flight is booked, share the details through your agency.' },
  },
  {
    id: 'visa', cat: 'apply', keywords: ['visa', '비자', 'stay', '체류', 'immigration', '입국'],
    ko: { q: '비자는 어떻게 하나요?',
      a: '필리핀은 무비자로 30일 체류가 가능하고, 59일 비자를 신청하실 수도 있습니다. 그 이후의 체류 연장은 SMEAG가 도와드려요. 해외에서 쓸 수 있는 비자나 마스터 카드, 그리고 해외 여행자 보험을 준비하시길 권합니다. 개인 상황에 따른 비자 판단은 에이전시나 담당자에게 확인해 주세요.' },
    en: { q: 'What about the visa?',
      a: 'You can stay in the Philippines visa-free for 30 days, and you may also apply for a 59-day visa. After that, SMEAG helps you with stay extensions. We recommend bringing a Visa or Mastercard that works abroad, plus travel insurance. For advice on your personal visa situation, please check with your agency or our staff.' },
  },
  {
    id: 'guarantee', cat: 'course', keywords: ['guarantee', '보장', '점수보장', 'score guarantee'],
    ko: { q: '점수 보장 프로그램이 있나요?',
      a: "IELTS, TOEFL, TOEIC 점수반에 점수 보장 프로그램이 있습니다. 지정 입학일에 한 코스를 12주 이상 등록하고 센터에 거주하면서, 정규 수업, 첫 4주 스파르타, 주간 모의시험에 100% 출석하고 지각과 경고 없이 지내면, 공인 점수가 목표에 못 미칠 경우 목표 달성까지 수업료가 무료예요. 결석이나 지각, 경고가 한 번이라도 있거나 코스를 바꾸면 혜택이 없어지고, 기숙사비와 생활비는 학생 부담입니다. 자세한 조건은 INQUIRE NOW로 문의해 주세요." },
    en: { q: 'Do you have a score guarantee program?',
      a: "Yes, for the IELTS, TOEFL and TOEIC score courses. Enroll for 12 weeks or more in one course on a designated start date and live on campus. With 100% attendance in regular classes, Sparta in the first 4 weeks and every weekly mock test, and no lateness or warnings, tuition is free until you reach your target if your official score falls short. A single absence, lateness or warning, or a course change, ends the guarantee, and dorm and living costs are paid by the student. For details, please ask us through INQUIRE NOW." },
  },
  {
    id: 'rules', cat: 'life', keywords: ['curfew', 'rule', 'rules', 'eop', 'english only', 'warning', '통금', '규정', '규칙', '경고', '외출'],
    ko: { q: '통금이나 생활 규정이 있나요?',
      a: 'Capital 캠퍼스의 통금은 밤 11시부터 새벽 5시까지입니다. 수업은 월요일부터 금요일, 45분 단위이고, 5분 이상 지각하면 결석 처리돼요. 스파르타 학생은 평일 오전 6시부터 저녁 7시까지 English Only 규정이 적용됩니다. 경고가 5회 누적되면 환불 없이 퇴학되니 꼭 유의해 주세요.' },
    en: { q: 'Is there a curfew or campus rules?',
      a: 'The Capital campus curfew is from 11 PM to 5 AM. Classes run Monday to Friday in 45-minute periods, and arriving 5 or more minutes late counts as an absence. Sparta students follow the English Only policy on weekdays from 6 AM to 7 PM. Please note that 5 accumulated warnings lead to expulsion with no refund.' },
  },
  {
    id: 'services', cat: 'life', keywords: ['service', 'services', 'emoney', 'e-money', '911', 'emergency', 'safety', 'clinic', '서비스', '이머니', '응급', '안전', '진료'],
    ko: { q: '학생 서비스와 안전 관리는 어떻게 되나요?',
      a: '학생마다 담당 SA Teacher가 있어 학업과 생활을 상담해 드려요. 간호사, 기사, 매니저로 구성된 911 팀이 밤부터 새벽까지 응급 상황에 대응합니다. 캠퍼스 결제는 충전 한도가 없는 E-Money 카드로 하시고, 남은 금액은 인출할 수 있어요. 화요일과 목요일 오전 10시에는 무료 진료도 있습니다.' },
    en: { q: 'What student services and safety support do you offer?',
      a: 'Every student has an SA Teacher who supports their studies and campus life. Our 911 team, with a nurse, a driver and a manager, handles emergencies from night to early morning. On campus you pay with the E-Money card, which has no top-up limit and can be cashed out. There is also a free clinic on Tuesdays and Thursdays at 10 AM.' },
  },
  {
    id: 'apply', cat: 'apply', keywords: ['apply', 'application', 'enroll', 'register', 'registration', 'process', 'how to', '등록', '신청', '절차', '입학', '지원'],
    ko: { q: '등록 절차가 어떻게 되나요?',
      a: '먼저 SMEAG 공인 에이전시와 상담하신 뒤, 에이전시를 통해 신청하고 등록비 미화 100달러를 내시면 영업일 5일 안에 인보이스가 발행됩니다. 학비와 기숙사비는 입학 최소 2주 전까지 완납하셔야 하고, 미납 시 자동 취소돼요. 그다음 항공권을 확정하고 에이전시 오리엔테이션을 받으시면 됩니다. INQUIRE NOW로 상담을 시작해 보세요.' },
    en: { q: 'How do I apply?',
      a: 'First talk to a SMEAG-approved agency, then apply through them and pay the 100 US dollar registration fee; your invoice is issued within 5 business days. Tuition and dorm fees must be paid at least 2 weeks before your start date, or the booking is cancelled automatically. After that, book your flight and attend the agency\'s final orientation. You can start with INQUIRE NOW.' },
  },

  // ---- added 2026-12-08 ----
  {
    id: 'beginner', cat: 'course', keywords: ['beginner', 'basic', 'esl', 'zero', '초보', '기초', '처음'],
    ko: { q: '영어 초보인데 어떤 코스가 좋아요?',
      a: '처음 시작하신다면 ESL by Cambridge 과정을 추천해 드려요. 일대일 수업으로 읽기, 쓰기, 듣기, 말하기를 고루 배우고, 4인 토론 수업과 시트콤, 영화, 발음 같은 선택 수업도 있습니다. Capital, Encanto, Global School 세 캠퍼스 모두에서 들으실 수 있어요. 입학하면 레벨 테스트로 수준에 맞는 반에 배정되니 걱정하지 않으셔도 됩니다.' },
    en: { q: "I'm a beginner. Which course is best?",
      a: "If you're just starting out, we recommend ESL by Cambridge. You learn reading, writing, listening and speaking in one-on-one classes, plus discussion classes in groups of four and electives like sitcom, movie and pronunciation. It's offered at all three campuses: Capital, Encanto and Global School. You'll take a level test when you arrive, so you'll be placed in a class that fits your level." },
  },
  {
    id: 'speaking', cat: 'course', keywords: ['speaking', 'conversation', 'toastmasters', 'speak', '스피킹', '말하기', '회화'],
    ko: { q: '말하기 위주로 배우고 싶어요.',
      a: 'Capital 캠퍼스의 Speaking Master 과정이 잘 맞습니다. 일반 스피킹과 아카데믹 스피킹을 일대일로 배우고, 4인 토론 수업과 토스트마스터즈 특별 수업이 있어요. 매주 TOEIC Speaking 모의고사로 실력을 점검할 수 있습니다. 현재 수준을 알려주시면 시작 단계를 안내해 드릴게요.' },
    en: { q: 'I want to focus on speaking.',
      a: "Speaking Master at our Capital campus is a great fit. You get one-on-one general and academic speaking classes, discussion classes in groups of four, and a special Toastmasters class. A weekly TOEIC Speaking mock test helps you check your progress. Tell me your current level and I'll suggest where to start." },
  },
  {
    id: 'toefl', cat: 'course', keywords: ['toefl', 'university', 'graduate', 'study abroad', 'college', '토플', '유학', '대학', '진학'],
    ko: { q: '해외 대학이나 대학원 준비는요?',
      a: '해외 진학이 목표라면 Capital 캠퍼스의 TOEFL 과정을 추천해 드려요. Pre-TOEFL부터 새 점수 기준 3.5에서 5.0, 예전 점수로는 60점에서 100점까지 목표별 단계가 있습니다. 말하기와 쓰기는 일대일, 읽기는 4인, 듣기는 8인 수업이에요. Capital은 ETS 공인 TOEFL iBT 시험장이기도 합니다. 영국이나 호주, 이민이 목표라면 IELTS 과정도 함께 비교해 보세요.' },
    en: { q: 'How can I prepare for university or graduate school abroad?',
      a: "For university or graduate school abroad, we recommend the TOEFL course at our Capital campus. Levels run from Pre-TOEFL up to targets of 3.5 to 5.0 on the new scale, which is 60 to 100 on the old scale. Speaking and writing are one-on-one, reading is in groups of four, and listening in groups of eight. Capital is also an official ETS TOEFL iBT test center. If you're aiming for the UK, Australia or immigration, compare it with our IELTS course too." },
  },
  {
    id: 'career', cat: 'course', keywords: ['toeic', 'business', 'job', 'career', 'work', 'company', '토익', '비즈니스', '취업', '회사', '직장'],
    ko: { q: '취업용 영어, TOEIC이나 비즈니스 영어는요?',
      a: 'Capital 캠퍼스에 두 가지 과정이 있어요. TOEIC 과정은 600점부터 900점까지 목표별 단계로 나뉘고, 기초와 리딩은 일대일, 리스닝은 4인 수업입니다. Business English는 캠브리지 링구아스킬을 바탕으로 하루 6시간 일대일 수업을 하고, 마지막 주에는 비즈니스 프레젠테이션을 해요. 목표 점수나 업무 상황을 알려주시면 맞는 과정을 추천해 드릴게요.' },
    en: { q: 'What about English for work, like TOEIC or Business English?',
      a: "Our Capital campus has two options. The TOEIC course has levels for targets from 600 to 900, with one-on-one foundation and reading classes and listening in groups of four. Business English is based on Cambridge Linguaskill, with six hours of one-on-one classes a day and a business presentation in the last week. Tell me your target score or work situation and I'll recommend the right one." },
  },
  {
    id: 'junior', cat: 'course', keywords: ['junior', 'camp', 'vacation', 'teen', 'teenager', 'summer', 'winter', '주니어', '캠프', '방학', '중학생', '고등학생', '청소년'],
    ko: { q: '방학에 중고등학생 혼자 보내도 되나요?',
      a: '네, Global School의 Junior Camp가 바로 그런 프로그램이에요. 여름과 겨울방학에 4주, 6주, 8주 과정으로 운영되고, Junior TOEFL, 성격 유형 검사, 다국적 캠프 활동이 포함됩니다. 24시간 관리되는 기숙학교라 안심하실 수 있고, 부모님은 온라인으로 진행 상황을 확인하실 수 있어요. 일정과 비용은 INQUIRE NOW로 문의해 주세요.' },
    en: { q: 'Can my teenager come alone during school vacation?',
      a: 'Yes, that is exactly what our Junior Camp at Global School is for. It runs for 4, 6 or 8 weeks during the summer and winter vacations, and includes Junior TOEFL, a personality test and multinational camp activities. It is a 24-hour supervised boarding school, and parents can check progress online. For dates and fees, please send us an inquiry with INQUIRE NOW.' },
  },
  {
    id: 'k12', cat: 'course', keywords: ['k-12', 'k12', 'international school', 'global school', 'deped', 'boarding', 'regular', '국제학교', '정규', '기숙학교', '조기유학'],
    ko: { q: '필리핀 국제학교 정규 유학이 가능한가요?',
      a: '네, 타를락의 Global School은 필리핀 교육부 DepEd 인가를 받은 K-12 국제학교입니다. 24시간 관리되는 기숙학교로, 클락 공항에서 30분, 마닐라 공항에서 2시간 거리에 있어요. 정규 과정 외에 ESL과 IELTS 과정, 방학 캠프도 운영합니다. 학년과 입학 시기는 INQUIRE NOW로 입학 상담팀에 문의해 주세요.' },
    en: { q: 'Can my child study full-time at an international school in the Philippines?',
      a: 'Yes. Global School in Tarlac is a DepEd accredited K-12 international school. It is a 24-hour supervised boarding school, 30 minutes from Clark airport and 2 hours from Manila airport. Besides the regular program, it also offers ESL and IELTS courses and vacation camps. For grade placement and intake dates, please contact our admissions team with INQUIRE NOW.' },
  },
  {
    id: 'leveltest', cat: 'apply', keywords: ['level test', 'placement', 'test', 'score report', '레벨', '테스트', '배치', '성적표'],
    ko: { q: '레벨 테스트는 꼭 봐야 하나요?',
      a: '모든 신입생은 입학할 때 레벨 테스트와 오리엔테이션을 받습니다. 다만 유효한 공인 성적표가 있으면 레벨 테스트를 대신할 수 있고, 사본이나 화면 캡처도 괜찮아요. 귀국 후 3개월이 지나서 다시 등록하시는 경우에는 레벨 테스트를 다시 보셔야 합니다.' },
    en: { q: 'Do I have to take the level test?',
      a: 'Every new student takes a level test and orientation on arrival. However, a valid official score report can replace the level test, and a copy or a screenshot is fine. If you re-enroll more than 3 months after going home, you will need to take the level test again.' },
  },
  {
    id: 'sparta', cat: 'class', keywords: ['sparta', 'morning class', 'evening class', 'intensive', '스파르타', '아침 수업', '저녁 수업', '의무'],
    ko: { q: '스파르타 수업이 뭐예요?',
      a: "스파르타 수업은 모든 코스에서 처음 4주 동안 의무예요. 아침 스파르타는 월요일부터 금요일 오전 6시 40분부터 8시까지 어휘와 문법을, 저녁 스파르타는 월요일부터 수요일 저녁 7시부터 8시 35분까지 공인시험 전략을 다룹니다. 출석률이 90% 미만이면 경고 1회가 주어져요. 집중해서 실력을 끌어올리는 기간이라고 생각하시면 됩니다." },
    en: { q: 'What are sparta classes?',
      a: "Sparta classes are mandatory for every course in your first 4 weeks. Morning Sparta runs Monday to Friday from 6:40 to 8 AM and covers vocabulary and grammar, and Evening Sparta runs Monday to Wednesday from 7 to 8:35 PM and covers official test skills. Attendance under 90% gives 1 warning. Think of it as an intensive period to boost your English quickly." },
  },
  {
    id: 'change', cat: 'class', keywords: ['change', 'switch', 'class change', 'course change', '바꿀', '바꾸', '변경'],
    ko: { q: '반이나 코스를 바꿀 수 있나요?',
      a: "선생님이나 수업 시간 변경은 매주 목요일 오전 9시부터 오후 6시까지 SA Teacher와 상담한 뒤 신청하면 무료이고, 2주에 한 번, 최대 2개 수업까지 바꿀 수 있어요. 코스 변경은 월요일부터 수요일까지 신청하며 수수료 500페소가 있지만, 에이전시를 통해 미리 바꾸거나 입학 첫날 바꾸면 무료입니다. 경고를 받으면 2주 동안 변경이 제한돼요." },
    en: { q: 'Can I change my class or course?',
      a: "You can change your teacher or class time for free every Thursday from 9 AM to 6 PM, after talking with your SA Teacher: once every 2 weeks, up to 2 classes. A course change is requested Monday to Wednesday and costs 500 pesos, but it is free if you change in advance through your agency or on your first day. After a warning, changes are not allowed for 2 weeks." },
  },
  {
    id: 'extra', cat: 'class', keywords: ['extra', 'additional', 'more class', 'more one-on-one', '1:1', 'one-on-one', '일대일', '추가 수업', '더 들'],
    ko: { q: '일대일 수업을 더 들을 수 있나요?',
      a: "네, 강사 일정에 여유가 있으면 가능해요. 낮 시간 주 5회는 5,000페소, 저녁 주 4회는 4,000페소, 저녁 주 3회는 3,000페소이고, 강사와 시간, 내용을 직접 정할 수 있습니다. 공휴일에는 수업이 없고 그만큼 환불되지 않으며, 취소해도 환불되지 않으니 행정실이나 SA Teacher에게 먼저 확인해 주세요." },
    en: { q: 'Can I take extra one-on-one classes?',
      a: "Yes, if a teacher is free. Daytime classes 5 times a week cost 5,000 pesos, evening classes 4 times a week 4,000 pesos, and 3 times a week 3,000 pesos, and you can arrange the teacher, schedule and content. There are no classes on holidays, and there is no refund for those or for cancellations, so please check with the office or your SA Teacher first." },
  },
  {
    id: 'certificate', cat: 'class', keywords: ['certificate', 'attendance', 'late', 'absent', 'absence', '수료증', '출석', '지각', '결석'],
    ko: { q: '수료증은 어떻게 받나요?',
      a: '출석률 80% 이상이면 수료증을 받으실 수 있어요. 수업은 45분 단위이고, 5분 이상 늦으면 결석으로 처리되니 시간을 꼭 지켜 주세요. 결석이 쌓이면 경고로 이어질 수 있습니다.' },
    en: { q: 'How do I get a certificate?',
      a: 'You receive a certificate with 80% or higher attendance. Classes are 45 minutes long, and arriving 5 or more minutes late counts as an absence, so please be on time. Repeated absences can lead to warnings.' },
  },
  {
    id: 'record', cat: 'class', keywords: ['grade', 'grades', 'result', 'mock test', 'record', 'check', 'qr', '성적', '결과', '모의고사', '확인', '경고'],
    ko: { q: '성적이나 경고는 어디서 확인해요?',
      a: '게시판이나 행정실에 있는 QR 코드로 Online Student Record에 들어가 여권 번호를 입력하면, 성적과 주간 시험 결과, 경고 내역을 직접 확인하실 수 있어요. 주간 모의고사는 매주 목요일 저녁 7시에 의무로 치르고, 결과는 다음 주 월요일에 나옵니다. 여권 번호는 챗봇에 입력하지 마세요.' },
    en: { q: 'Where can I check my grades or warnings?',
      a: 'Scan the QR code on the board or at the office to open the Online Student Record, then enter your passport number to see your grades, weekly test results and warnings. The weekly mock test is mandatory every Thursday at 7 PM, and results come out the following Monday. Please do not type your passport number into this chat.' },
  },
  {
    id: 'midrefund', cat: 'cost', keywords: ['quit', 'leave early', 'after arrival', 'drop out', 'stop', '중간', '중도', '그만', '도착 후', '도중'],
    ko: { q: '도착 후 중간에 그만두면 환불되나요?',
      a: '전체 등록 기간의 50%가 지나기 전이라면, 남은 기간을 4주 단위로 계산해 그 금액의 60%를 환불해 드려요. 예를 들어 10주가 남았다면 8주를 기준으로 계산합니다. 50%가 지났거나 남은 기간이 4주 미만이면 환불되지 않고, 첫 3주 안에 무단결석했거나 퇴학된 경우에도 환불이 없어요. 환불은 30일 안에 에이전시를 통해 지급되며, 최종 내용은 인보이스와 계약서 기준으로 확정됩니다.' },
    en: { q: 'If I leave early after arriving, do I get a refund?',
      a: 'If less than 50% of your total period has passed, the remaining period is counted in 4-week units and 60% of that is refunded. For example, with 10 weeks left, the refund is based on 8 weeks. There is no refund after 50% of the period, with fewer than 4 weeks left, after unexcused absence in the first 3 weeks, or after expulsion. Refunds are paid within 30 days through your agency, and final details are confirmed in your invoice and contract.' },
  },
  {
    id: 'unavoidable', cat: 'cost', keywords: ['sick', 'illness', 'hospital', 'death', 'family emergency', 'go home', '아프', '아파', '질병', '사망', '사정', '귀국'],
    ko: { q: '아프거나 집안 사정으로 귀국하면요?',
      a: '본인 질병이나 직계 가족의 사망처럼 서류로 증빙되는 부득이한 사유라면, 시기와 관계없이 수업료의 50%를 환불해 드려요. 출입국 당국이 아이카드나 비자 연장을 거절한 경우에는 100% 환불됩니다. 등록비는 환불되지 않으며, 최종 내용은 인보이스와 계약서 기준으로 확정됩니다. 먼저 SA Teacher나 행정실에 상황을 알려 주세요.' },
    en: { q: 'What if I have to go home because of illness or a family emergency?',
      a: 'For unavoidable reasons backed by documents, such as your own illness or the death of an immediate family member, 50% of tuition is refunded regardless of timing. If immigration refuses your I-Card or visa extension, you get a 100% refund. The registration fee is not refundable, and final details are confirmed in your invoice and contract. Please let your SA Teacher or the office know first.' },
  },
  {
    id: 'localcost', cat: 'cost', keywords: ['electricity', 'water', 'utility', 'living cost', 'other cost', 'extra cost', 'pocket money', '전기', '수도', '생활비', '현지', '용돈', '추가 비용'],
    ko: { q: '학비 말고 현지에서 드는 비용은요?',
      a: "전기와 수도 요금은 4주마다 2,400페소로 현지 비용과 함께 내시고, 더 쓰시면 전기는 킬로와트시당 20페소, 수도는 하루 10페소가 추가돼요. 30일 넘게 머무시면 비자 연장이 필요한데, SMEAG 직원이 대신 처리해 드립니다. 액티비티나 개인 용돈도 따로 준비하시고, 캠퍼스 안에서는 충전식 E-Money 카드로 결제하시면 편해요. 정확한 금액은 INQUIRE NOW나 에이전시에 확인해 주세요." },
    en: { q: 'Besides tuition, what costs are there on site?',
      a: "Electricity and water are 2,400 pesos every 4 weeks, paid with your local fees; if you use more, extra electricity is 20 pesos per kilowatt hour and water is 10 pesos a day. If you stay longer than 30 days you need a visa extension, and SMEAG staff handle it for you. Plan some money for activities and personal spending too; on campus you can pay with the rechargeable E-Money card. For exact amounts, please check with INQUIRE NOW or your agency." },
  },
  {
    id: 'weekend', cat: 'life', keywords: ['weekend', 'activity', 'activities', 'tour', 'hopping', 'diving', 'bohol', 'oslob', 'whale', '주말', '액티비티', '투어', '호핑', '다이빙', '보홀', '고래'],
    ko: { q: '주말에는 뭐 하나요?',
      a: "수업이 없는 주말에는 아일랜드 호핑, 스쿠버 다이빙, 보홀 투어, 오슬롭 고래상어 투어, 세부 시티 투어 같은 액티비티를 즐기실 수 있어요. 외출과 외박을 하려면 매주 금요일 낮 12시 40분에 극장에서 열리는 안전 교육에 꼭 참석하고, 외박이나 여행 신청서를 내셔야 합니다. 17세 미만 학생은 외출 규정이 따로 있어요." },
    en: { q: 'What can I do on weekends?',
      a: "On weekends you can enjoy activities like island hopping, scuba diving, a Bohol tour, the Oslob whale sharks and a Cebu city tour. To go out or stay overnight, you must attend the safety education in the theater every Friday at 12:40 PM and submit a stay-out or travel form. Students under 17 have separate outing rules." },
  },
  {
    id: 'minor', cat: 'life', keywords: ['minor', 'under 17', 'under 18', '17세', 'outing', 'go out', 'alone', '미성년', '18세', '외출', '혼자'],
    ko: { q: '미성년자도 혼자 외출할 수 있나요?',
      a: "17세 미만 학생의 외출, 외박, 여행은 보호자가 작성한 미성년자 약정서에 따라 관리됩니다. 주말이나 공휴일에 외출하려면 사유가 적힌 부모님의 서면 동의서를 내고 매니저와 상담한 뒤 허락을 받아야 해요. 귀국할 때 공항 샌딩 서비스는 800페소입니다. 어린 자녀라면 24시간 관리되는 Global School의 Junior Camp도 함께 검토해 보세요." },
    en: { q: "Can students under 17 go out alone?",
      a: "Outings, stay-outs and travel for students under 17 follow the minor's agreement signed by their guardian. To go out on a weekend or holiday, they need their parents' written consent with the reason and a talk with a manager first. The airport drop-off when going home is 800 pesos. For younger children, also consider the Junior Camp at Global School, which has 24-hour supervision." },
  },
  {
    id: 'expel', cat: 'life', keywords: ['expel', 'expelled', 'expulsion', 'kicked out', 'alcohol', 'drinking', 'gambling', '퇴학', '음주', '도박', '쫓겨'],
    ko: { q: '바로 퇴학되는 경우가 있나요?',
      a: '네, 교내 음주, 도박, 절도, 이성 층이나 방 출입, 폭력이나 협박, E-Money 부정 사용, 고의적인 시설 파손, 직원과의 부적절한 관계는 즉시 퇴학 사유입니다. 경고가 5회 쌓여도 퇴학되고, 퇴학 시에는 환불이 없어요. 경고는 12주 동안 새 경고가 없으면 소멸됩니다.' },
    en: { q: 'What can get a student expelled right away?',
      a: 'Drinking, gambling or theft on campus, entering the other sex\'s floor or room, violence or threats, E-Money fraud, deliberate damage, and an inappropriate relationship with staff all lead to immediate expulsion. Five accumulated warnings also lead to expulsion, and there is no refund when expelled. Warnings expire after 12 weeks without a new one.' },
  },
  {
    id: 'about', cat: 'about', keywords: ['about smeag', 'about', 'history', 'founded', 'teachers', '어학원', '설립', '역사', '강사', '소개'],
    ko: { q: 'SMEAG는 어떤 학교예요?',
      a: 'SMEAG는 2006년에 설립된 필리핀의 영어 교육 그룹으로, 세부와 타를락에 캠퍼스가 있고 약 450명의 전문 강사가 가르칩니다. IELTS 공식 파트너이자 ETS 공인 TOEIC과 TOEFL iBT 시험장, 캠브리지 시험장을 운영하고, 필리핀 관광부 지정 어학원이에요. 여러 나라 학생이 함께 공부하는 다국적 환경도 큰 장점입니다.' },
    en: { q: 'What kind of school is SMEAG?',
      a: 'SMEAG is an English education group in the Philippines, founded in 2006, with campuses in Cebu and Tarlac and about 450 professional teachers. We are an official IELTS partner, an ETS official TOEIC and TOEFL iBT test center and a Cambridge test center, and a language school designated by the Philippine Department of Tourism. Studying alongside students from many countries is another big advantage.' },
  },
  {
    id: 'korea', cat: 'about', keywords: ['korea', 'busan', 'branch', 'office in korea', '한국', '부산', '지사', '국내'],
    ko: { q: '한국에서 상담받을 수 있나요?',
      a: '네, 부산 해운대구 센텀서로 30, KNN타워 2203호에 SMEAG 부산 지사가 있고, 전화번호는 070-8628-8677입니다. 가까운 SMEAG 공인 에이전시를 통해서도 상담과 등록이 가능해요. INQUIRE NOW로 문의를 남겨 주시면 담당자가 연락드립니다.' },
    en: { q: 'Can I get counseling in Korea?',
      a: 'Yes. Our Busan branch office is at KNN Tower, room 2203, 30 Centum seo-ro, Haeundae-gu, Busan, and the phone number is plus 82, 70, 8628, 8677. You can also get counseling and apply through a SMEAG-approved agency near you. Send us an inquiry with INQUIRE NOW and our staff will contact you.' },
  },

  // ---- added 2026-12-23: Red Diary 2027 campus life ----
  {
    id: "visitor", cat: 'life', keywords: ["visitor","visit me","guest","graduate","방문객","방문","외부인","수료생","면회"],
    ko: { q: "친구나 수료생이 방문할 수 있나요?",
      a: "수료생, 외부 방문객, 다른 캠퍼스 학생은 월요일부터 금요일 낮 12시부터 저녁 8시까지 방문할 수 있어요. 방문은 1층과 2층에서만 가능하고, 기숙사와 강의실에는 들어갈 수 없습니다. 다른 SMEAG 캠퍼스를 방문하려면 먼저 메인 오피스에서 허가를 받아 주세요." },
    en: { q: "Can friends or graduates visit me?",
      a: "Graduates, visitors and students from other campuses can visit Monday to Friday from 12 noon to 8 PM. Visits are only on the 1st and 2nd floors, not in the dorms or classrooms. If you want to visit another SMEAG campus, please get permission at the main office first." },
  },
  {
    id: "meals", cat: 'life', keywords: ["cafeteria","meal","breakfast","lunch","dinner","brunch","식당","식사","밥","점심","브런치"],
    ko: { q: "식당은 몇 시에 열어요?",
      a: "월요일부터 토요일까지 아침은 7시 45분부터 9시, 점심은 11시 45분부터 오후 1시, 저녁은 5시 45분부터 7시까지예요. 일요일에는 브런치가 오전 10시 30분부터 오후 1시, 저녁이 5시 45분부터 7시까지입니다. 식당 음식은 밖으로 가지고 나갈 수 없어요." },
    en: { q: "What are the cafeteria hours?",
      a: "Monday to Saturday, breakfast is 7:45 to 9 AM, lunch 11:45 AM to 1 PM, and dinner 5:45 to 7 PM. On Sundays there is brunch from 10:30 AM to 1 PM and dinner from 5:45 to 7 PM. Food from the cafeteria can't be taken out." },
  },
  {
    id: "gym", cat: 'life', keywords: ["gym","fitness","workout","exercise","헬스","헬스장","운동"],
    ko: { q: "헬스장은 몇 시까지 해요?",
      a: "헬스장은 매일 운영해요. Capital 캠퍼스는 새벽 5시부터 밤 12시까지, Encanto 캠퍼스는 오전 6시부터 밤 10시까지 이용할 수 있습니다." },
    en: { q: "What are the gym hours?",
      a: "The gym is open every day: at Capital from 5 AM to midnight, and at Encanto from 6 AM to 10 PM." },
  },
  {
    id: "laundry", cat: 'life', keywords: ["laundry","wash","clothes","세탁","빨래","세탁물"],
    ko: { q: "빨래는 어떻게 해요?",
      a: "1층 세탁 서비스에 매일 오전 9시부터 밤 9시까지 맡기고 찾으시면 돼요. 비싼 옷은 맡기지 마시고, 찾을 때 바로 확인해 주세요. 분실되면 브랜드와 관계없이 티셔츠 200페소, 바지나 재킷 400페소, 속옷 100페소, 양말 50페소로 보상합니다." },
    en: { q: "How does the laundry work?",
      a: "Drop off and pick up your laundry at the Laundry Service on the 1st floor, every day from 9 AM to 9 PM. Don't send expensive clothes, and check your laundry when you pick it up. If something is lost, compensation per item is 200 pesos for a T-shirt, 400 for pants or a jacket, 100 for underwear and 50 for socks, whatever the brand." },
  },
  {
    id: "repair", cat: 'life', keywords: ["broken","repair","fix","aircon","air conditioner","고장","수리","에어컨","고쳐"],
    ko: { q: "방에 고장 난 게 있으면 어떻게 해요?",
      a: "메인 오피스에서 수리 신청서를 작성하고, 원하는 방문 시간을 오전 9시부터 저녁 8시 사이로 적어 주세요. 동의하시면 학생이 없을 때도 시설, 보안, 오피스 직원이 작업할 수 있습니다." },
    en: { q: "Something in my room is broken. What do I do?",
      a: "Fill in a repair request form at the main office and write the time you'd like the visit, between 9 AM and 8 PM. With your consent, maintenance, security or office staff can do the work even when you're out." },
  },
  {
    id: "roomvisit", cat: 'life', keywords: ["another student's room","other room","friend's room","opposite sex","다른 방","친구 방","다른 학생 방","이성","놀러"],
    ko: { q: "다른 학생 방에 놀러 가도 돼요?",
      a: "안 됩니다. 같은 성별이라도 본인 방이 아닌 다른 방을 방문하면 경고 1회예요. 이성의 방이나 가족 기숙사 층에 들어가면 두 학생 모두 퇴교됩니다." },
    en: { q: "Can I visit another student's room?",
      a: "No. Visiting another student's room is 1 warning, even if they are the same sex. Entering a room of the opposite sex or the family floor means expulsion for both students." },
  },
  {
    id: "smoking", cat: 'life', keywords: ["smoke","smoking","cigarette","vape","담배","흡연","전자담배"],
    ko: { q: "담배는 어디서 피울 수 있어요?",
      a: "지정된 흡연 구역에서만 피울 수 있어요. 기숙사나 다른 곳에서 피우면 전자담배를 포함해 경고 2회입니다." },
    en: { q: "Where can I smoke?",
      a: "Only in the designated smoking areas. Smoking in the dorm or anywhere else, including e-cigarettes, is 2 warnings." },
  },
  {
    id: "office", cat: 'life', keywords: ["office hours","opening hours","duty manager","오피스","사무실","행정실","운영시간","운영 시간","당직"],
    ko: { q: "오피스 운영 시간은 언제예요?",
      a: "메인 오피스는 월요일부터 금요일 오전 8시 30분부터 오후 6시까지 열고, E-Money 충전과 인출은 오후 5시까지예요. 주말과 공휴일에는 Capital과 Encanto 모두 오전 9시부터 밤 10시까지 당직 매니저가 있습니다." },
    en: { q: "What are the office hours?",
      a: "The main office is open Monday to Friday from 8:30 AM to 6 PM, and E-Money top-up and withdrawal until 5 PM. On weekends and public holidays, a duty manager is on call from 9 AM to 10 PM at both Capital and Encanto." },
  },
  {
    id: "housekeeping", cat: 'life', keywords: ["cleaning","clean my room","housekeeping","bedding","sheets","청소","하우스키핑","침구","시트"],
    ko: { q: "방 청소는 해 주나요?",
      a: "네, 방 청소는 주 1회이고 그때 침구도 교환해 드려요. 일주일 전에 앱이나 2층 게시판의 신청서로 예약하시고, 매주 토요일 자정까지 신청하시면 됩니다. 예약한 시간에는 방에 계셔야 하고, 하우스키퍼는 5분만 기다려요." },
    en: { q: "Is my room cleaned?",
      a: "Yes, rooms are cleaned once a week, and the bedding is changed at the same time. Book a week ahead in the app or with the form on the 2nd-floor board, by midnight on Saturday. Please be in your room at the booked time, because the housekeeper waits only 5 minutes." },
  },
  {
    id: "cooking", cat: 'life', keywords: ["cook","cooking","rice cooker","kettle","burner","요리","취사","밥솥","버너","라면"],
    ko: { q: "방에서 요리해도 되나요?",
      a: "안 됩니다. 조리 기구는 기숙사와 강의실에 가져올 수 없고, 적발되면 경고 1회예요. 가스나 전기 버너처럼 화재 위험이 있는 물품은 압수했다가 귀국할 때 돌려드립니다. 식당 음식도 밖으로 가지고 나갈 수 없어요." },
    en: { q: "Can I cook in my room?",
      a: "No. Cooking appliances may not be brought into the dorm or classrooms, and it is 1 warning if found. Fire-risk items like gas or electric burners are confiscated and returned when you go home. Food from the cafeteria can't be taken out either." },
  },
  {
    id: "valuables", cat: 'life', keywords: ["valuables","cash","safe","deposit","귀중품","현금","금고","보관"],
    ko: { q: "현금이나 귀중품을 맡길 수 있나요?",
      a: "네, 학교는 분실 물품에 책임을 지지 않아서 현금과 귀중품은 오피스에 맡기시길 권해요. 맡기고 찾는 시간은 월요일부터 금요일 오전 9시부터 오후 6시까지이고, 주말과 공휴일에는 안 됩니다. 부피가 큰 물건은 보관이 어려울 수 있어요." },
    en: { q: "Can I keep cash or valuables at the office?",
      a: "Yes. SMEAG is not responsible for lost items, so we recommend depositing cash and valuables at the office. You can deposit and collect them Monday to Friday from 9 AM to 6 PM, but not on weekends or holidays. Bulky items may be hard to keep." },
  },
  {
    id: "transfer", cat: 'life', keywords: ["campus transfer","move campus","another campus","change campus","other campus","캠퍼스 이동","캠퍼스 변경","다른 캠퍼스","옮길"],
    ko: { q: "다른 캠퍼스로 옮길 수 있나요?",
      a: "남은 기간이 2주 이상이고 옮길 캠퍼스에 빈방이 있으면 가능해요. 횟수 제한은 없지만 옮길 때마다 500페소가 들고, 월요일부터 수요일 사이에 신청서를 작성하면서 내시면 됩니다." },
    en: { q: "Can I move to another campus?",
      a: "Yes, if you have 2 weeks or more left and the other campus has a free room. There is no limit on how often, but each move costs 500 pesos, paid when you fill in the form from Monday to Wednesday." },
  },
  {
    id: "staylonger", cat: 'life', keywords: ["after graduation","stay longer","extra night","extra stay","수료 후","더 머물","추가 숙박","연장 숙박","1박"],
    ko: { q: "수료 후에도 기숙사에 더 머물 수 있나요?",
      a: "항공편이나 시험 일정 때문일 때만, 빈방이 있으면 최대 7박까지 가능해요. 1박에 1,500페소이고 식사, 세탁, 전기 요금이 포함됩니다. 연수 후기나 여행 후기를 쓰시면 최대 1박이 무료예요. 오피스에서 신청하시고, 퇴실할 때까지 학교 규정을 지켜 주세요." },
    en: { q: "Can I stay in the dorm after graduation?",
      a: "Only because of your flight or a test date, for up to 7 nights, and only if a room is free. It is 1,500 pesos a night including meals, laundry and electricity, and writing a study or travel review gives up to 1 free night. Apply at the office, and keep all SMEAG rules until you leave." },
  },
  {
    id: "dropoff", cat: 'life', keywords: ["drop off","drop-off","sending","e-max","to the airport","departure","샌딩","귀국할","공항까지","출국"],
    ko: { q: "귀국할 때 공항까지는 어떻게 가요?",
      a: "공항까지는 각자 이동하시면 돼요. 공항 샌딩을 원하시면 오피스나 앱에서 E-MAX 서비스를 신청하세요. 비용은 800페소이고, 미성년 학생도 부모님이 요청하시면 이용할 수 있습니다." },
    en: { q: "How do I get to the airport when I leave?",
      a: "You go to the airport on your own. If you'd like an airport drop-off, apply for the E-MAX service at the office or in the app. It costs 800 pesos, and students under 17 can use it at their parents' request." },
  },
  {
    id: "avoid", cat: 'life', keywords: ["avoid","dangerous","unsafe","casino","nightclub","colon","carbon","피해야","위험","카지노","클럽","치안"],
    ko: { q: "피해야 할 장소가 있나요?",
      a: "카지노, 비키니 바, 나이트클럽 같은 곳은 출입 금지예요. 그런 곳에서 사건에 휘말리면 이틀 안에 퇴교되고 학교도 도와드릴 수 없습니다. 콜론이나 카본 마켓처럼 치안이 약한 지역은 피하시고, 모르는 사람이 주는 담배나 음료는 받지 마세요. 지프니보다 택시를 타시고, 술을 마신 뒤 차 안에서 잠들지 마세요." },
    en: { q: "Which places should I avoid?",
      a: "Casinos, bikini bars and nightclubs are off limits: if you are involved in an incident there, you are expelled within 48 hours, and SMEAG can't help. Avoid unsafe areas such as Colon and Carbon Market, and don't accept cigarettes or drinks from strangers. Take a taxi rather than a jeepney, and don't fall asleep in a car after drinking." },
  },
];

// Widget tabs, in display order. Every QA item has one of these `cat` ids.
export const QA_CATS = [
  { id: 'course', ko: '코스', en: 'Courses' },
  { id: 'apply', ko: '입학·등록', en: 'Admission' },
  { id: 'cost', ko: '비용·환불', en: 'Fees & refunds' },
  { id: 'class', ko: '수업', en: 'Classes' },
  { id: 'life', ko: '생활', en: 'Campus life' },
  { id: 'about', ko: '학교 소개', en: 'About SMEAG' },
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
