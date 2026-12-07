"""Site content: the single source of truth for campuses, courses and service pages.

Ported from the smeag.com audit (Dec 2026). Campus names follow the main slider
and menu of the old site; confirm the 3rd/4th campus names with SMEAG before launch.
"""

CAMPUSES = [
    {
        "id": "capital", "n": 1, "name": "Capital", "area": "Guadalupe, Cebu City", "status": "Open",
        "tag": "Impressive multinational student ratio",
        "addr": "Emillio Osmena cor., Bataan St., Guadalupe, Cebu City 6000",
        "tel": "02-586-8677 / 63-32-520-9208",
        "intro": "SMEAG's 1st Campus, CAPITAL, specialises in English test preparation and business programs. "
                 "It holds the widest range of learning resources and is the best fit for raising proficiency and "
                 "preparing for certification exams. Capital is an ETS-designated centre for TOEIC and TOEFL iBT, "
                 "and runs IELTS through IDP.",
        "rules": ["Curfew 11:00 PM on weekdays, weekends and holidays",
                  "Morning and evening Sparta classes are compulsory for the first 4 weeks from entry"],
        "courses": ["esl", "speaking", "ielts", "toefl", "toeic", "business", "family-program"],
    },
    {
        "id": "encanto", "n": 2, "name": "Encanto", "area": "Maribago, Lapu-Lapu City", "status": "Open",
        "tag": "International experience acquisition",
        "addr": "Datag Baybayon, Maribago, Lapu-Lapu City, 6015 Cebu",
        "tel": "070-8637-8688 / 63-32-520-9208",
        "intro": "The 2nd Campus sits by the sea on Mactan Island, 10 minutes from Mactan-Cebu International Airport, "
                 "with facilities built for families and Business Course students: classrooms, gym, dormitory rooms "
                 "and a swimming pool.",
        "rules": ["English Only Policy (EOP) on campus"],
        "courses": ["esl", "family-camp"],
    },
    {
        "id": "baydream", "n": 3, "name": "Baydream (Beachfront)", "area": "Tonggo Road, Lapu-Lapu City",
        "status": "Opening 2026", "tag": "IELTS for study and immigration",
        "addr": "Tonggo Road, Lapu-Lapu City, 6015 Cebu", "tel": "070-8637-8688 / 63-32-520-9208",
        "intro": "The 3rd Campus will focus on raising IELTS pass rates for study and immigration. Working closely with "
                 "IDP, SMEAG runs an IELTS Resource Center with updated materials, teacher training, seminars and "
                 "workshops. The building holds about 700 students.",
        "rules": [], "courses": ["ielts"],
    },
    {
        "id": "poolvillas", "n": 4, "name": "Pool Villas (Sparta)", "area": "Cebu", "status": "Opening soon",
        "tag": "Spartan-style academic and living regulations",
        "addr": "Address to be confirmed", "tel": "63-32-520-9208",
        "intro": "The 4th Campus, known as the SPARTA Campus, will run a Spartan-style system with strict academic and "
                 "living regulations so students stay focused on their goals. The new building takes up to 500 students.",
        "rules": ["Strict Sparta academic and living regulations"], "courses": [],
    },
    {
        "id": "global", "n": 5, "name": "Global School", "area": "Bamban, Tarlac", "status": "Open",
        "tag": "Overseas university admissions pathway",
        "addr": "Sitio Macapul, Barangay San Roque, Bamban, Tarlac", "tel": "070-4012-7601",
        "intro": "The 5th Campus in Tarlac is a fully accredited international school (Philippine Department of "
                 "Education) preparing students for universities abroad. It is a boarding school with 24-hour care: "
                 "each homeroom teacher looks after 10 students, and there is a resident nurse. 30 minutes from Clark "
                 "International Airport, 2 hours from Manila.",
        "rules": ["24-hour managed boarding", "Homeroom teacher per 10 students"],
        "courses": ["esl", "junior-camp", "family-camp"],
    },
]

COURSES = [
    {
        "id": "esl", "name": "ESL by Cambridge", "grp": "General English",
        "pts": ["ESL patterned after the Cambridge curriculum", "Step-by-step English training",
                "1:1 classes for the four essential skills", "English environment of many nationalities"],
        "levels": [["Course 1", "KET", "SMEAG 1L · Cambridge 120 · IELTS 2.0 / TOEFL 1.5(20) · TOEIC 260+"],
                   ["Course 2", "PET", "SMEAG 2L · Cambridge 130 · IELTS 3.5 / TOEFL 2.5(40) · TOEIC 490+"],
                   ["Course 3", "FCE", "SMEAG 3L · Cambridge 150 · IELTS 5.0 / TOEFL 3.5(60) · TOEIC 680+"],
                   ["Course 4", "CAE", "SMEAG 4M · Cambridge 170 · IELTS 7.0 / TOEFL 5.0(95) · TOEIC 905+"]],
        "tt": [["06:40–08:00", "Morning Sparta", "Vocabulary and grammar"], ["08:40–09:25", "1st", "1:1 Listening"],
               ["09:30–10:15", "2nd", "1:1 Speaking"], ["10:25–11:10", "3rd", "1:1 Reading"],
               ["11:15–12:00", "4th", "1:1 Writing"], ["13:00–14:35", "5th–6th", "Optional class 1 A/B"],
               ["14:45–16:20", "7th–8th", "1:4 Discussion A/B"], ["16:30–18:05", "9th–10th", "Optional class 2 A/B"],
               ["19:00–20:35", "Evening Sparta", "Cambridge practice test"]],
        "extra": "Optional classes: Sitcom, Movie, Speak Up, Pronunciation, Music & Expression. 100% attendance "
                 "required in the first 4 weeks; weekly Cambridge mock test is mandatory.",
    },
    {
        "id": "speaking", "name": "Speaking Master", "grp": "General English",
        "pts": ["Intensive speaking course and preparation", "High-quality training for target score",
                "TOEIC mock tests at the official test venue"],
        "levels": [["Course 1", "Starter", ""], ["Course 2", "Intermediate", ""],
                   ["Course 3", "Upper-intermediate", ""], ["Course 4", "Advanced", ""]],
    },
    {
        "id": "ielts", "name": "IELTS", "grp": "Test preparation",
        "pts": ["Authorised IDP testing centre", "IELTS guarantee program and free exam",
                "1:1 speaking and writing · 1:4 reading · 1:8 listening", "English environment of many nationalities"],
        "levels": [["Course 1", "Introduction", ""], ["Course 2", "Target 5.5+", ""], ["Course 3", "Target 6.0+", ""],
                   ["Course 4", "Target 6.5+", ""], ["Course 5", "Target 7.0+", ""]],
        "link": ["Find an IELTS test date (IDP)", "https://ielts.idp.com/philippines/test-dates"],
    },
    {
        "id": "toefl", "name": "TOEFL", "grp": "Test preparation",
        "pts": ["TOEFL guarantee program and free exam", "1:1 speaking and writing · 1:4 reading · 1:8 listening",
                "For overseas university and graduate admissions", "ETS-approved TOEFL iBT centre at Capital since 2014"],
        "levels": [["Course 1", "Pre-TOEFL", "None"],
                   ["Course 2", "TOEFL 3.5(60)+", "SMEAG 2L / TOEFL 2.5(40) · IELTS 3.5 · TOEIC 490"],
                   ["Course 3", "TOEFL 4.0(80)+", "SMEAG 3L / TOEFL 3.5(60) · IELTS 5.0 · TOEIC 680"],
                   ["Course 4", "TOEFL 4.5(90)+", "SMEAG 3H / TOEFL 4.0(80) · IELTS 6.0 · TOEIC 800"],
                   ["Course 5", "TOEFL 5.0(100)+", "Official TOEFL 4.5(90)+"]],
        "tt": [["06:40–08:00", "Morning Sparta", "Listening and speaking practice"],
               ["08:40–10:15", "1st–2nd", "1:1 Speaking A/B"], ["10:25–12:00", "3rd–4th", "1:1 Writing A/B"],
               ["13:00–14:35", "5th–6th", "Optional class A/B"], ["14:45–16:20", "7th–8th", "1:4 Reading A/B"],
               ["16:30–18:05", "9th–10th", "1:8 Listening A/B"], ["19:00–20:35", "Evening Sparta", "Reading and writing practice"]],
        "extra": "Guarantee: register 12+ weeks at a set entry date with 100% attendance; if the official score is "
                 "below target, further classes are free (dormitory and other costs paid by the student).",
    },
    {
        "id": "toeic", "name": "TOEIC", "grp": "Test preparation",
        "pts": ["Large team of full-time TOEIC instructors", "95% of students exceeded their target score",
                "Step-by-step TOEIC program", "TOEIC Speaking and Writing available"],
        "levels": [["Course 1", "Introduction", "Open"], ["Course 2", "TOEIC 600", "SMEAG 1H / TOEIC 400"],
                   ["Course 3", "TOEIC 700", "SMEAG 2M / TOEIC 540"], ["Course 4", "TOEIC 800", "SMEAG 3L / TOEIC 680"],
                   ["Course 5", "TOEIC 900", "Official TOEIC 800+"]],
        "tt": [["06:40–08:00", "Morning Sparta", "Reading: grammar and vocabulary"],
               ["08:40–10:15", "1st–2nd", "1:1 Foundation A/B"], ["10:25–12:00", "3rd–4th", "1:1 Reading A/B"],
               ["13:00–14:35", "5th–6th", "Optional class A/B"], ["14:45–16:20", "7th–8th", "1:4 Listening A/B"],
               ["16:30–18:05", "9th–10th", "Optional class A/B"], ["19:50–20:35", "Evening", "TOEIC listening practice test"]],
        "extra": "The guarantee program is currently not offered for TOEIC.",
    },
    {
        "id": "business", "name": "Business English", "grp": "Professional",
        "pts": ["Recognised by large companies in Korea and Japan", "Focused on business English",
                "English for real-world situations", "For employment abroad, MBA entry or corporate level testing"],
        "levels": [["Course 1", "Beginner", ""], ["Course 2", "Intermediate", ""], ["Course 3", "Advanced", ""]],
    },
    {
        "id": "family-program", "name": "Family Program", "grp": "Family & junior",
        "pts": ["Children's creative thinking through 5 activities",
                "Cambridge YLE curriculum for an international sense of English",
                "Everyday English for writing and speaking"],
    },
    {
        "id": "junior-camp", "name": "Junior Camp", "grp": "Family & junior",
        "pts": ["24-hour safeguarded junior English camp", "Outdoor activities and cultural experiences",
                "Junior TOEFL program and personality test", "Global camp with foreign and local students",
                "Online progress access for parents"],
        "levels": [["Length", "4, 6 or 8 weeks", "Summer and winter vacation seasons"]],
    },
    {
        "id": "family-camp", "name": "Family Camp", "grp": "Family & junior",
        "pts": ["24-hour safeguarded family English camp", "Outdoor activities and cultural experiences",
                "Cambridge ESL (KET, PET) courses", "Junior TOEFL program and personality test"],
        "extra": "Young learners rotate daily activities (art, swimming, storytelling, dance, Zumba, cooking) with 1:1 "
                 "and 1:4 classes; parents take ESL 1 on the same schedule.",
    },
]

COURSE_GROUPS = ["General English", "Test preparation", "Professional", "Family & junior"]

NEWS = [
    {"title": "SMEAG Dining Area", "tag": "Campus life"},
    {"title": "Guide for accessing the web portal", "tag": "Students"},
    {"title": "SMEAG Coffee Shop", "tag": "Campus life"},
    {"title": "Free doctor consultation", "tag": "Health — Tuesdays and Thursdays, 10:00 AM"},
]

STEPS = [
    ["Agency consultation", "Talk to any SMEAG-approved agency in your area; they prepare you for study in the Philippines."],
    ["Registration and invoice", "Apply through a partner agency. A US$100 registration fee is collected; the invoice follows within 5 working days."],
    ["Tuition fee", "Read the regulations and refund policy. Pay tuition and dormitory in full within two weeks, or the application is cancelled."],
    ["Flight ticket", "Once paid, book flights matching your study period and double-check your personal details."],
    ["Orientation", "A final orientation with your agency."],
    ["Preparations", "Entry is visa-free for 30 days (a 59-day visa is available); SMEAG helps extend it. Bring an internationally accepted card and overseas insurance."],
    ["Departure", "Be at the airport at least 3 hours before your flight with all study documents."],
    ["Arrival", "Duty-free rules are strict in the Philippines; extra tax may apply."],
    ["Pick-up", "After customs, an SMEAG manager with a placard meets you outside."],
    ["Arrival at SMEAG", "Collect your Welcome Pack and dormitory key; Wi-Fi is in the lobby and admin office."],
]

CONTACTS = [
    ["Korea", "+82 02-586-8677", "infocebu@smeagschool.com", "KakaoTalk: smeag"],
    ["Japan", "+63 995-621-0224", "infojp@smeagschool.com", "Line / Skype: fumippy318"],
    ["Vietnam", "+84 367-901-850", "vietnam@smeagschool.com", "Zalo: Jenny"],
    ["Taiwan", "+63 967-238-9230", "taiwan@smeagschool.com", "WeChat: smeag_china"],
    ["China", "+63 967-238-9230", "china@smeagschool.com", "WeChat: smeag_china"],
    ["Russia", "+63 945-329-6580", "russia@smeagschool.com", "Viber: +63 945 329 6580"],
    ["Middle East", "+63 917-631-0389", "middleeast@smeagschool.com", "WhatsApp: 00639176310389"],
    ["Saudi", "+63 991-637-9818", "arab@smeagschool.com", "WhatsApp: 00639916379818"],
]

MARKETS = ["English", "Korea", "Japan", "China", "Russia", "Saudi Arabia", "Taiwan", "Viet Nam"]

HISTORY = [
    ["2006", "SME Networks Philippines Training Center opens (26 August); ESL course launched"],
    ["2008", "2nd campus (Classic) opens; IELTS course launched"],
    ["2011", "British Council IELTS test centre opens"],
    ["2012", "Capital campus opens for 850 students; ETS TOEIC test centre"],
    ["2013", "Renamed SMEAG Global Education; official Cambridge ESOL test venue"],
    ["2014", "Designated TOEFL iBT centre; No.1 registration agent (British Council)"],
    ["2015", "SMEAG Global School (international) opens; Taiwan office"],
    ["2017", "Capital expansion; designated language school by the Philippine Tourism Board; PSAA member"],
]

BRANCH = {"name": "Busan branch", "addr": "2203 KNN Tower, 30 Centum seo-ro, Haeundae-gu, Busan, Korea",
          "tel": "82-70-8628-8677"}

# Form option lists. The API only accepts these values.
# Same choices as the old smeag.com contact form.
GENDERS = ["Male", "Female"]
NATIONALITIES = ["Korean", "Japanese", "Chinese", "Mongolian", "Russian", "Vietnamese", "Taiwanese", "Arabic",
                 "Turkish", "Etc"]
MESSENGERS = ["Kakaotalk", "Line", "Facebook", "Skype", "WeChat", "QQ", "Zalo", "Viber", "Vkontakte"]

CAMPUS_IDS = {c["id"] for c in CAMPUSES}
COURSE_IDS = {c["id"] for c in COURSES}


def bundle() -> dict:
    return {
        "campuses": CAMPUSES, "courses": COURSES, "courseGroups": COURSE_GROUPS, "news": NEWS,
        "steps": STEPS, "contacts": CONTACTS, "markets": MARKETS, "history": HISTORY, "branch": BRANCH,
        "genders": GENDERS, "nationalities": NATIONALITIES, "messengers": MESSENGERS,
    }
