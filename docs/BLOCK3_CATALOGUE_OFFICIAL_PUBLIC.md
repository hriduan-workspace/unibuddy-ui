# Block 3 catalogue official public completion — increments 1-3, uni109-uni111

Status: in progress, 29 December 2026. Block 3 is not done. This release
integrates the first verified official lists, records academic email
domains for every university, and keeps every remaining pending program
visible and honest. NO-GO for real users stays: backend disabled, every
feature flag false, 35 authenticated synthetic isolation cases NOT TESTED,
no real login, upload, posting, messaging, payment or live Buddy claimed.

## Counts after uni110

- 14 universities, 75 faculties, schools and colleges, 213 departments,
  396 programs.
- 7,877 courses listed: AIUB 1,852 plus 6,025 listed from official public
  pages for the other 13 universities.
- 252 programs still pending an official public course list, down from
  276 at increment 1 start and 270 after uni109. Pending means no courses are shown for that program. No course
  code, title, credit or semester was invented.
- 119 non-AIUB programs list official courses as partial. Partial means
  official courses are listed; it does not claim the list is the complete
  current curriculum for every elective slot.

## Integrated in uni109, 522 courses, 6 programs

Official public sources only, source named on every course record:

- BRAC University Bachelor of Pharmacy (PHR), 82 courses, complete list
  found on the official program page:
  https://www.bracu.ac.bd/avilable-program/bachelor-pharmacy-hons-phr
  Flag kept from research: PHR 305 Pharmaceutical Marketing appears in the
  page course outline without credits, so it is listed without credits.
- BRAC University Bachelor of Business Administration (BBA), 138 courses,
  official curriculum for students enrolling in 2021 and onwards:
  https://www.Bracu.ac.bd/sites/default/files/uploads/2025/03/16/The%20course%20curriculum%20for%20students%20enrolling%20in%202021%20and%20onwards.pdf
  Per-course credits are not printed except BUS400, so credits are omitted
  where the source does not state them.
- NSU BS in Electrical & Electronic Engineering (EEE), 89 courses:
  https://ece.northsouth.edu/undergraduate/academics/programs/bs-eee/
  The 3-credit open elective is unspecified in the source and the page
  reuses EEE 468 for two titles; both are kept as printed, not merged.
- NSU BS in Civil & Environmental Engineering (CEE), 92 courses:
  https://northsouth.edu/newassets/images/All%20Curricula.pdf
  One GED elective is codes-only without titles in the source and was not
  enumerated.
- NSU Bachelor of Pharmacy (BPharm), 69 courses:
  https://www.northsouth.edu/newassets/images/PHR/bpharm-curriculum-(4-years).pdf
  The 9-credit open elective category is not itemised in the source.
- IUB B.Sc. in Electrical & Electronic Engineering (EEE), 52 courses:
  https://iub.ac.bd/document/year-wise_course_distribution_-_4-yr_plan_eee_1-1-bf0793e0-1e37-495b-b67a-9f2287d944a6.pdf
  Humanity, social science and EEE elective slots are unnamed placeholders
  in the source and stay blank.

Per-university after uni109: BRAC 386 courses listed, 31 pending; NSU 364
courses listed, 28 pending; IUB 77 courses listed, 52 pending.


## Integrated in uni110, 1,511 courses, 18 programs

Official public sources only, source named on every course record, status
partial for every program below:

- East West University, 636 courses, 8 programs, official program pages
  on dev.ewubd.edu: CSE 84, EEE 56, Civil Engineering 96, Pharmacy 70,
  Economics 117, English 41, Laws (Honours) 104, Genetic Engineering and
  Biotechnology 68. Known source conflicts kept as printed, not merged:
  English lists ENG courses only with no GED list printed; Law table
  repeats near-duplicate titles under three code formats; CSE, Pharmacy
  and GEB pages carry a second Curriculum Courses section with alternate
  codes that was not merged; Economics header total conflicts with its
  structure minimum.
- UIU, 424 courses, 3 programs: BBA 225 from the official Spring 2021 to
  Fall 2022 batch course summary on sobe.uiu.ac.bd (current-batch list
  not printed, HRM 4368 printed with two title spellings and listed
  once), BSEEE 114 and BSCE 85 from official curriculum PDFs on
  uiu.ac.bd. UIU Data Science stays pending: its official course plan
  prints codes and credits without course titles, and titles were not
  invented. UIU Pharmacy, Economics and English pages print no course
  list and stay pending.
- Daffodil International University, 451 courses, 7 programs, official
  program pages on webbackend.daffodilvarsity.edu.bd: BBA 35 named
  courses (13 printed placeholder slots such as Open Elective and
  Compulsory Major are not named courses and are not listed), Software
  Engineering 85, EEE 97, Pharmacy 78, Law 48, Textile Engineering 73,
  Public Health 35. Credit sums match page totals for BBA, Pharmacy,
  Law, Textile and Public Health; SWE and EEE include all named
  elective alternatives so their sums exceed program totals. Daffodil
  English stays pending: no complete official list could be read.
- AUST and Green University researched, nothing integrated: no complete
  official course list could be read from aust.edu or green.edu.bd
  public pages. AUST Architecture and CSE syllabus pages embed content
  that page text does not expose; Green department pages print no
  course lists. All 9 researched programs stay pending honestly.

Per-university after uni110: East West 977 courses listed, 14 pending;
UIU 553 courses listed, 11 pending; Daffodil 689 courses listed, 34
pending. Largest pending groups now: IUB 52, Daffodil 34, BRAC 31,
NSU 28, MIST 24.

## Researched but not integrated yet

These stay pending on purpose. Integrating them now would overclaim:

- BRAC EEE and ECE: official degree-requirement pages exist, but course
  tables did not extract as text with titles. Needs table extraction and
  visual verification before any course is listed.
- BRAC Architecture and LLB: no official complete course list found.
- BRAC Biotechnology and Microbiology: only double-major core and shared
  courses found, not the standalone degree lists.
- NSU Architecture: department binder list appears dated. NSU Microbiology:
  official page totals are internally inconsistent. NSU BBA: handbook core
  enumerated, GED and nine major areas not yet enumerated.
- IUB CSE: flow chart gives codes without titles and conflicts on total
  credits. IUB Pharmacy, Law and Environmental Science: only foundation
  courses marked mandatory were found, no major curriculum.
- Every other pending program, 252 in total after increment 2, still needs its official
  public list found, extracted and checked program by program. Daffodil
  41 pending, IUB 52, BRAC 31, NSU 28 and East West 22 are the largest
  groups.

## Recorded academic domains

Founder decision 29 December 2026 15:49 Asia/Dhaka: recorded academic
domains ending exactly .edu, .edu.bd or .ac.bd, exact per university.
Personal and lookalike domains are blocked. Subdomains of a recorded
domain are eligible, for example student.aiub.edu, g.bracu.ac.bd and
std.ewubd.edu.

Recorded in catalogue data uni109, checked against official public pages.
Student mail domains differ from website hosts at several universities, so
the mail domain is recorded, not only the website host:

- AIUB aiub.edu
- Daffodil International University diu.edu.bd, daffodilvarsity.edu.bd
- UIU uiu.ac.bd
- NSU northsouth.edu
- BRAC University bracu.ac.bd
- Green University green.edu.bd, green.ac.bd
- IUBAT iubat.edu
- IUT iut-dhaka.edu
- Uttara University uttara.ac.bd, uttarauniversity.edu.bd
- Asian University aub.ac.bd, aub.edu.bd
- East West University ewubd.edu, ewu.edu.bd
- AUST aust.edu
- IUB iub.edu.bd
- MIST mist.ac.bd

Recording a domain is a UniBuddy catalogue record only. UniBuddy does not
connect to any university server, database, login system or domain system,
and listing is not a university endorsement. Eligibility logic stays pure
synthetic contract logic, not mounted, with no network and no real
mailbox. Other academic suffixes such as .ac.uk and .edu.au are denied
until the founder adds them.

## Gate

tests/block3-catalogue-check.cjs proves, read-only with no network:
eligibility both directions for .edu, .edu.bd and .ac.bd, lookalike and
cross-university denial, exact recorded domains for all 14 universities,
count reconciliation 7,877 and 252, official source host on every
integrated course, root and public mirrors identical, sequence and
Pulse, Sparks, Waves, Signals kept, backend flags off. Passing this gate
is evidence for these slices only. Checker retest and founder real-phone
acceptance are still owed. Completion stays frontend public surface 94
percent, full vision 35 percent, pilot 25 percent, production 18 percent,
native 0 percent until evidence changes it.

## Integrated in uni111, 1,993 courses, 33 programs

Official public sources only, source named on every course record, status
partial for every program below. Counts after uni111: 9,870 courses listed
(AIUB 1,852 plus 8,018), 219 programs pending an official public course
list, 152 partial programs. Block 3 is not done.

- BRAC University Bachelor of Science in Applied Physics & Electronics (APE), 75 courses: https://www.bracu.ac.bd/avilable-program/bachelor-science-applied-physics-and-electronics-ape
- BRAC University Bachelor of Disaster Management (BDM), 75 courses: https://www.bracu.ac.bd/academics/schools-and-departments/school-architecture-and-design-soad/disaster-management/detail
- BRAC University M. Pharm in Pharmacology and Clinical Pharmacy, 19 courses: https://www.bracu.ac.bd/avilable-program/m-pharm-pharmacology-and-clinical-pharmacy
- NSU Bachelor of Architecture, 108 courses: https://www.northsouth.edu/assets/files/Architecture_WebBinder.pdf
- NSU BSS in History & Global Studies (HGS), 48 courses: https://www.northsouth.edu/academic/shss/dhp.html
- NSU BS in Biochemistry and Biotechnology, 53 courses: https://www.northsouth.edu/academic/programs-18022021/bachelor/bbt.html
- NSU BS in Microbiology, 44 courses: https://www.northsouth.edu/academic/programs-18022021/bachelor/bs-in-microbiology.html
- NSU BS in Environmental Science, 51 courses: https://www.northsouth.edu/academic/shls/esm/bs-env.html
- NSU BS in Environmental Management, 50 courses: https://www.northsouth.edu/academic/shls/esm/bs-env.html
- NSU MS in Economics, 29 courses: https://www.northsouth.edu/academic/programs-18022021/master/ms.html
- NSU MS in CSE, 43 courses: https://ece.northsouth.edu/graduate/academics/programs/ms-cse/
- NSU MS in EEE, 67 courses: http://ece.northsouth.edu/graduate/academics/programs/ms-eee/
- NSU Master of Science in Applied Mathematics and Computational Sciences, 22 courses: https://northsouth.edu/newassets/images/mat/curriculum-msc-amsc.pdf
- NSU Master of Laws, 27 courses: https://northsouth.edu/newassets/images/law/232-ll.m.-curriculum.pdf
- NSU MA in History and Asian Studies, 15 courses: https://www.northsouth.edu/academic/shss/dhp.html
- NSU EMPG, 18 courses: https://northsouth.edu/newassets/images/SIPG/empg-sipg-nsu-overview-.pdf
- NSU MS in Environmental Science & Management, 17 courses: https://northsouth.edu/academic/shls/esm/
- NSU MPharm in Pharmacology and Clinical Pharmacy, 17 courses: https://www.northsouth.edu/academic/programs-18022021/master/mpcp.html
- MIST B.Sc in Civil Engineering, 98 courses: https://webapi.mist.ac.bd:8080/uploads/downloads/pdf_1dbf6e951c2e4bad83f0dd9548afd078.pdf
- MIST B.Sc in Civil, Environment, Water and Coastal Engineering, 74 courses: https://dspace.mist.ac.bd/server/api/core/bitstreams/93c87ed0-d773-4e05-992d-3e6d6e12f3a8/content
- MIST B.Sc in Petroleum & Mining Engineering, 70 courses: https://dspace.mist.ac.bd/server/api/core/bitstreams/93c87ed0-d773-4e05-992d-3e6d6e12f3a8/content
- MIST B.Sc in Computer Science and Engineering, 107 courses: https://webapi.mist.ac.bd:8080/uploads/downloads/pdf_a3dca7d8538f40a09e1bc4c42d7de793.pdf
- MIST B.Sc in Electrical, Electronic and Communication Engineering, 110 courses: https://webapi.mist.ac.bd:8080/uploads/downloads/pdf_a574a8e45e374d1cb7548244d11b204c.pdf
- MIST B.Sc in Aeronautical Engineering, 153 courses: https://robolucion.mist.ac.bd/pdfs/ae/Department_of_AE_Syllabus_2024.pdf
- MIST B.Sc in Naval Architecture and Marine Engineering, 82 courses: https://dspace.mist.ac.bd/server/api/core/bitstreams/93c87ed0-d773-4e05-992d-3e6d6e12f3a8/content
- MIST B.Sc in Industrial and Production Engineering, 88 courses: https://webapi.mist.ac.bd:8080/uploads/downloads/pdf_639a5d403da54426b4fa8498bcdf9172.pdf
- MIST B.Sc in Biomedical Engineering, 61 courses: https://dspace.mist.ac.bd/server/api/core/bitstreams/93c87ed0-d773-4e05-992d-3e6d6e12f3a8/content
- MIST M.Sc.Engg./M.Engg./Ph.D. in Biomedical Engineering (BME), 21 courses: https://webapi.mist.ac.bd:8080/uploads/downloads/pdf_bbf48aa97442405094a3c96a82ef8b32.pdf
- MIST B.Sc in Nuclear Science and Engineering, 78 courses: https://webapi.mist.ac.bd:8080/uploads/downloads/pdf_e907f9860d4840ea96f166b39d54f358.pdf
- MIST B.Sc in Chemistry and Nanoscience, 63 courses: https://webapi.mist.ac.bd:8080/uploads/downloads/pdf_a1f82ad690d0488db98f0df69aef800b.pdf
- MIST B.Sc in Architecture, 85 courses: https://webapi.mist.ac.bd:8080/uploads/downloads/pdf_a2102afa0d584a918fc851d2edbf955f.pdf
- IUB B.Sc. in Electronic & Telecommunication Engineering (ETE), 99 courses: http://www.eee.iub.ac.bd/bsc_ete.php
- IUB Masters of Social Sciences (MSS) in Media & Communication, 26 courses: https://iub.ac.bd/academics/departments/mediacomm/programs/graduate-programs/mss-in-media-and-communication

Researched and left pending this increment, with reasons recorded in the
research files: BRAC EEE and ECE course tables not readable in text fetch
and 21 other BRAC programs with structure or prose only; NSU English, MCJ,
Public Health, MPH and 6 others with no complete readable list; MIST Urban
and Regional Planning and 10 graduate programs with no complete official
list; IUB 48 programs where official pages are script-rendered or show
structure, foundation lists or scattered outlines only. Nothing was
invented and no unofficial copy was used. Known source name mismatches are
kept visible in research notes: MIST EECE is renamed EEE in the April 2026
syllabus, MIST Architecture is B.Arch., and some MIST lists come from the
2020 prospectus with currency unconfirmed.

Folder structure, founder order 29 December 2026 17:26 and 17:27: Mid and
Final first, inside each Handwritten, Slides, Books, Links, Other and
Classes; Classes videos only from the owner or teachers. See
docs/FOLDER_STRUCTURE.md and tests/folder-tree-check.cjs.

## Increment 4 (uni112, 2026-12-29) and Listed Institutions

- Integrated 1,310 official courses across 23 programs, official source on
  every course, status partial: Daffodil 1,130 courses in 19 programs from
  daffodilvarsity.edu.bd program pages (placeholder elective slots excluded;
  Agricultural Science 47 and Development Studies 8 are official semester
  offers, partial), IUB 180 courses in 4 programs (Computer Engineering 66,
  Global Studies and Governance 58, Sociology 34, Climate Change and
  Development 22). The IUB M.Sc. Economics semester-offer list (3 courses)
  was researched and deliberately not integrated as a curriculum.
- Counts now 14 catalogue institutions, 75, 213, 396, 11,180 courses,
  196 programs pending official lists, 175 partial. Block 3 is not done;
  largest pending IUB 46, BRAC 28, Daffodil 15. Remaining IUB lists are
  mostly script-rendered iub.ac.bd pages needing a live-browser render.
- Listed Institutions directory (docs/LISTED_INSTITUTIONS.md): 285 listed
  institutions from official UGC and DGME lists, filters and deep search,
  course-list dead-end, no file or folder access from that path.
- NO-GO unchanged: backend disabled, all flags false, 35 NOT TESTED.

## Increment 5 (uni113, 2026-12-29)

- Integrated 1,567 official courses across 24 programs, official source on
  every course, status partial: BRAC 45 in 2 programs (MA in TESOL 18,
  MPSM 27), UIU 429 in 3 (BBA in AIS 75, MBA 179, EMBA 175), East West 193
  in 7, NSU 272 in 4 (MBA 90, EMBA 86, MA in English 79, MPharm 17; the
  catalogue MPharm entry shares the official MPharm Pharmacology source),
  IUT 196 in 2 (ME 86, SWE 110), IUBAT 522 in 6. Placeholder elective slots
  excluded, codes deduplicated, nothing invented, no unofficial copies.
- Counts now 14 catalogue institutions, 75, 213, 396, 12,747 courses,
  172 programs pending official lists, 199 partial. Per-university
  catalogue_status course counts corrected to actual listed counts.
  Footer course count corrected from stale 7,877 to 12,747.
- Folder order re-verified: Mid and Final first, inside each Handwritten,
  Slides, Books, Links, Other, Classes (Classes owner/teacher videos only),
  tests/folder-tree-check.cjs 94/94.
- Block 3 is not done; largest pending IUB 46, BRAC 26, Daffodil 15.
  Remaining lists are mostly script-rendered or prose-only official pages
  needing a live-browser render or official PDF.
- NO-GO unchanged: backend disabled, all flags false, 35 NOT TESTED.

## Increment 6 (uni114, 2026-12-29)

- Founder corrections 18:01 and 18:50 applied with this increment:
  Exam mode back under Study where it was, My requests added to You,
  side menu mirrors footer exactly (tests/footer-drawer-check.cjs
  4128/4128); National University affiliated colleges added to Listed
  Institutions from the official College Map download
  (https://www.nu.ac.bd/collegemap/ , read 29 Dec 2026): 2,298 colleges
  (601 government, 1,697 non-government) with division, district, NU
  college code and EIIN where the official export states it. Listed
  Institutions total is now 2,583. The page explains why degrees stay
  pending: official public code and title only, never guessed.
- Catalogue: BRAC Bachelor of Arts in Applied English Language Studies
  (AELS) integrated, 109 named courses from the official program page
  https://www.bracu.ac.bd/avilable-program/bachelor-arts-applied-english-language-studies-ba-aels
  status partial (named GenEd, core, concentration and language
  alternatives listed; open-elective placeholders excluded). BRAC and
  Daffodil pending programs were re-researched this increment; the rest
  checked stay pending-official-curriculum because official pages are
  prose-only or script-rendered without extractable code and title
  lists. Nothing invented, no unofficial copies.
- Counts now 14 catalogue institutions, 75, 213, 396, 12,856 courses,
  171 programs pending official lists, 200 partial. Block 3 is not
  done; largest pending IUB 46, BRAC 25, Daffodil 15.
- NO-GO unchanged: backend disabled, all flags false, 35 NOT TESTED.

## Increment 7 (uni115, 2026-12-29)

- Founder structure order 17:34 re-verified before this increment: Listed
  Institutions dead-ends at course lists (via=listed removes folder wording,
  no file/folder/database link), files/folders/database only through
  Academic Catalogue and Faculties for the student's own institution.
  tests/listed-institutions-check.cjs 684/684, folder-tree 94/94.
  Live uni114 verified on Vercel, Cloudflare Pages and GitHub Pages
  (12,856, Listed Institutions, sitemap 25, robots 200 all hosts).
- Integrated 1,225 official courses across 28 programs, official source on
  every course, status partial: Uttara 234 in 5 programs from official
  uttara.ac.bd (homepage-authorised domain alongside
  uttarauniversity.edu.bd; Civil diploma-holder list is the shared BSc
  catalogue minus the 9 officially exempted courses), UIU 540 in 7
  (all UIU pending cleared), East West 156 in 4 (MBM from official 2015
  Graduate Handbook, no newer official list found), NSU 100 in 7
  (several from the official offered-courses list, not complete curricula),
  IUBAT 86 in 2, IUT IPE 92, AUST 17 in 2 (official lab/sessional lists
  only; full syllabi are embedded via an external drive, not extracted).
  Placeholder electives excluded, codes deduplicated, nothing invented,
  no unofficial copies. Asian and Green researched: no official
  code+title lists published, all stay pending.
- Counts now 14 catalogue institutions, 75, 213, 396, 14,081 courses,
  143 programs pending official lists, 228 partial. Block 3 is not done;
  largest pending IUB 46, BRAC 25, Daffodil 15, MIST 11.
- NO-GO unchanged: backend disabled, all flags false, 35 NOT TESTED.

## Increment 8 (uni116, 2026-12-29) and National colleges hidden

- Founder order 20:31: National University colleges are hidden for now.
  The 2,298-college registry data from the official College Map stays in
  assets/institutions-registry.js untouched so the change is reversible;
  hierarchy.js filters national-college entries out of rendering, search
  and counts, and the National filter option and explanation panel are
  removed from universities.html. Visible Listed Institutions total is
  285 again. tests/listed-institutions-check.cjs asserts both the retained
  data and the hidden visible state.
- Integrated 221 official courses across 10 programs, official source on
  every course, status partial: IUB 103 in 6 (five MBA concentrations from
  the official Autumn 2026 MBA offered-courses PDF, core plus
  concentration-prefix courses offered that semester, not a full
  curriculum catalogue; B.Sc. CSE 8 from the official semester flow-chart
  PDF with titles verified from official course outlines), BRAC 75 in 2
  (ECE 55 from the official 2019 course-sequence PDF; Microbiology 20
  from the official double-major page, core plus electives common to
  undergraduate Microbiology), NSU BBA 15 from the official course
  handbook PDF, IUBAT B.Sc. Nursing 28 from the official curriculum page.
  Placeholder electives excluded, codes deduplicated, nothing invented,
  no unofficial copies.
- Researched and left pending with reasons: IUB 40 (script-rendered
  program pages, partial evidence below threshold; live-browser render of
  iub.ac.bd program pages or repository.iub.ac.bd Green Book items is the
  main lead), BRAC 23 and Daffodil 15 (prose-only or script-rendered
  official pages), MIST 11, Green 8, Uttara 8, Asian 8, AUST 7, IUBAT 4,
  IUT 4, East West 3, NSU 1, UIU 1 (no official coded course list found;
  undergraduate lists never substituted for graduate programs).
- Counts now 14 catalogue institutions, 75, 213, 396, 14,302 courses,
  133 programs pending official lists, 238 partial. Block 3 is not done;
  largest pending IUB 40, BRAC 23, Daffodil 15.
- NO-GO unchanged: backend disabled, all flags false, 35 NOT TESTED.

## Increment 9 (uni117, 2026-12-29)

- Integrated 182 official courses across 18 programs, official source on
  every course, status partial: BRAC 107 in 14 (MS/MEngg EEE graduate
  course pages, Mathematics and Physics department course offerings,
  Disaster Management PDDM/CDM/PPDM, MS Applied Economics, MA English,
  LLB and MS Biotechnology from the official BRAC Prospectus 2008 on
  dspace.bracu.ac.bd, dated and not a verified current sequence, BSS
  Economics course-sequence PDF, BSS Anthropology curriculum PDF, BA
  English minor page), Daffodil 13 in 2 (BBS and BSS Journalism, Media
  and Communication from official elearn category pages; BBS may be
  discontinued or renamed, evidence 2022-2023), IUBAT MPH 29 from the
  official curriculum PDF, MIST M.Arch. 33 from the official curriculum
  PDF. Placeholder electives excluded, codes deduplicated, nothing
  invented, no unofficial copies.
- Researched and deliberately not integrated: BRAC B.Sc. EEE, B.Arch.
  and B.Sc. Biotechnology and Daffodil BA English, where the only
  official code and title evidence was individual faculty profile or
  courses-taught pages, not a program curriculum. They stay pending.
  Green, Uttara, Asian, AUST, IUT, East West, NSU BPH and UIU MDS
  researched again: no official coded course list at or above the
  five-course threshold, all stay pending with reasons recorded in the
  run notes. IUB 40 remains the largest pending group, script-rendered
  program pages and repository Green Book items are the main lead.
- Counts now 14 catalogue institutions, 75, 213, 396, 14,484 courses,
  115 programs pending official lists, 256 partial. Block 3 is not
  done; largest pending IUB 40, Daffodil 13, MIST 10, BRAC 9.
- NO-GO unchanged: backend disabled, all flags false, 35 NOT TESTED.

## Increment 10 (uni124, 2026-12-30)

- IUB lane integrated: 178 official courses across 19 programs (BBA
  Accounting, Finance, General Management, HRM, International Business,
  MIS and Marketing; B.Sc. Economics, Mathematics, Physics,
  Environmental Science and Management, Biochemistry and Biotechnology
  and Microbiology; M.Sc. Economics; LL.B. (Hons.); BA English Language
  Teaching and English Literature; BSS Media and Communication and
  Anthropology). Every course carries code, title and an official
  iub.ac.bd or iub.edu.bd source URL. Status is partial, never
  complete, because most undergraduate lists come from the official
  Autumn 2019 Green Book schedule cross-checked against current
  official program listings, and M.Sc. Economics combines the official
  Autumn 2026 and Spring 2023 courses-offered PDFs.
- Researched and deliberately not integrated: IUB Bachelor of Pharmacy
  (BPharm). The only readable official evidence was foundation courses
  mandatory for Pharmacy students, not a BPharm major list, so BPharm
  stays pending-official-curriculum with no guessed courses. Twenty
  further IUB programs stay pending with recorded reasons: four EMBA
  programs and EMBA Entrepreneurship with no official EMBA course list,
  BBA Supply Chain Management with key subjects but no codes, and
  graduate programs (M.Sc. CSC, SEN, Computer Networks, EEE,
  Environment Management, Natural Resources, Biotechnology and
  Bioinformatics, LLM, MA Applied Linguistics and ELT, MA English
  Literature, MSS Development Studies, two Master of Pharmacy
  programs, MPH and EMPH) where official pages give structure or
  titles without a readable public code and title list. Undergraduate
  courses were never substituted for graduate programs, and unofficial
  mirrors were excluded.
- Counts now 14 catalogue institutions, 75 faculties, schools and
  colleges, 213 departments, 396 programs, 14,662 courses, 96 programs
  pending official lists, 275 partial. Block 3 is not done; largest
  pending IUB 21, Daffodil 13, MIST 10, BRAC 9.
- NO-GO unchanged: backend disabled, all flags false, 35 authenticated
  synthetic isolation cases NOT TESTED, no real login, upload, posting,
  messaging, drive, payment, native app or live generative Buddy.

## Uni125 increment 11 research (2026-12-30)
- Researched 41 pending programs from official public sources only:
  Daffodil 8, BRAC 6, MIST 10, NSU 1, East West 3, AUST 7, IUBAT 2,
  IUT 4. No program met the integration standard this increment, so
  no courses were added and nothing was invented. BRAC EEE,
  Architecture and Biotechnology faculty Courses Taught subsets were
  again not integrated as program curricula, matching the uni117
  decision. Daffodil program pages extract as loading placeholders
  in text fetch, so a live-browser rendering pass is the next
  Daffodil method. MIST postgraduate, AUST, IUBAT and IUT official
  pages describe programs without readable code and title lists.
- Counts unchanged dynamic 14, 75, 213, 396, 14,662 courses, 96
  pending, 275 partial. Block 3 is not done.
- Buddy models .65 synthetic staged data integrated models-only
  (630 per model, held-out 44/44, main 56/56, server 10/10). No
  generative model, no live Buddy claim.
- NO-GO unchanged: backend disabled, 35 NOT TESTED.

## Uni126 increment 12 (2026-12-30)
- Researched 24 pending programs official public only: Green 8, Uttara 8, Asian 8.
- Integrated Uttara University Executive MBA: 13 official courses from the official uttara.ac.bd semester-wise course distribution PDF, code, title and source on every course, status partial. Elective I to IV without code or title were omitted and the duplicate Project entry was deduped. Full codes cross-checked against the official MBA semester-course PDF on the same domain.
- Green 8 and Asian 8 stay pending: official pages publish objectives, admission and credit totals or attached files not exposed with code and title lists; undergraduate catalogues were not repurposed for masters programs and faculty courses-taught subsets were not integrated. Uttara other 7 stay pending for the same honest reason.
- Counts dynamic 14, 75, 213, 396, 14,675 courses, 95 pending, 276 partial. Block 3 is not done; largest pending IUB 21, Daffodil 13, MIST 10, BRAC 9.
- NO-GO unchanged: backend disabled, 35 NOT TESTED.

## Uni127 increment 13 (2026-12-30)
- Researched 34 pending programs official public only: Daffodil 13, BRAC 9, AUST 7, East West 3, UIU 1, NSU 1.
- Integrated BRAC University MSc in Computer Science and Engineering (CSE) and MEngg in Computer Science and Engineering (MEnggCSE): 21 official courses each from the joint official bracu.ac.bd M.Sc./M.Engg. program page, code, title and source on every course, status partial. The same joint list applies to both programs per that page.
- Researched and deliberately not integrated: BRAC Bachelor of Science in Biotechnology (BIO). Only 7 courses marked common to Microbiology and Biotechnology were readable, a common-subset list rather than a Biotechnology curriculum, so BIO stays pending with no guessed courses, matching the earlier foundation-only decision.
- Daffodil 13, AUST 7, East West 3, UIU MDS and NSU BPH stay pending: official pages publish credits, admission or objectives without readable code and title lists. Recorded leads: Daffodil AIDE curriculum table sits behind script rendering and needs a live-browser pass; AUST B.Arch official syllabus PDF returned a bot check and needs a live-browser visit. Nothing was invented and faculty courses-taught subsets were not integrated.
- Counts dynamic 14, 75, 213, 396, 14,717 courses, 93 pending, 278 partial. Block 3 is not done; largest pending IUB 21, Daffodil 13, MIST 10, Green 8, Asian 8.
- NO-GO unchanged: backend disabled, 35 NOT TESTED.

## Uni128 increment 14 (2026-12-30)
- Founder authorised iub.ac.bd as official IUB catalogue source 2026-12-30 15:16 (login email domains unchanged, still recorded iub.edu.bd only).
- Researched 33 pending programs official public only: IUB 21, BRAC 7, East West 3, UIU 1, NSU 1.
- Integrated IUB Bachelor of Pharmacy (BPharm): 40 official PHA courses from the official Autumn 2021 Green Book course schedule on iub.edu.bd, code, title and source on every course, status partial (vintage source, not claimed complete). This supersedes the earlier foundation-only evidence that kept BPharm pending.
- Researched and deliberately not integrated: BRAC Biotechnology common-subset list (6 readable courses marked common to Microbiology and Biotechnology) stays pending per the uni127 decision; IUB EMBA majors, graduate programs and East West, UIU MDS and NSU BPH publish structure or titles without readable programme-specific code and title lists. Nothing was invented.
- Counts dynamic 14, 75, 213, 396, 14,757 courses, 92 pending, 279 partial. Block 3 is not done; largest pending IUB 20, Daffodil 13, MIST 10.
- NO-GO unchanged: backend disabled, 35 NOT TESTED.

## Uni129 increment 15 (2026-12-30)
- Uni128 verified live on all three hosts (Vercel, Cloudflare Pages,
  GitHub Pages) Build uni128, 14,757 courses, 92 pending before this
  increment.
- Researched pending programs official public only with different
  reliable methods: Daffodil script-rendered pages rendered in a
  browser, which exposed the official site JSON API on
  webbackend.daffodilvarsity.edu.bd; AUST syllabus pages inspected
  for embedded official syllabus PDFs; Green department curriculum
  pages; Asian University of Bangladesh official domain confirmed
  aub.ac.bd with catalogue PDFs; Uttara department pages; IUBAT
  department curriculum pages; MIST Prospectus 2026 on
  dspace.mist.ac.bd.
- Integrated 27 programs, 1,126 official courses, status partial,
  code, title and official source on every course: Daffodil MBA
  Regular 25 and MBA Executive 25 (joint official MBA booklet core
  list), M.Sc. MIS 41, BSc AIDE 61, M.Sc. ETE 36; MIST B.Sc Urban
  and Regional Planning 71; AUST B.Arch 69, M.Arch 27, M.Sc./M.Engg
  EEE 70, BBA 111, MBA 22 and EMBA 22 (joint official routine list);
  Green BA English 56, BSS Sociology 55, MBA Regular 23 core, EMBA
  23 core, BSc Software Engineering 71; Asian BSS Social Work 30,
  MSS Social Work 13, B.Ed. 24, M.Ed. 9; Uttara BA Bangla 48, MA
  Bangla 1 Year 14, MA Bangla 2 Years 26, BBA 50 core; IUBAT BATHM
  73, Diploma CSE 31.
- Still pending with recorded reasons: IUB 20 graduate and EMBA
  programs, MIST 9 postgraduate programs, Daffodil 8 (English, JMC,
  ISLM and research degrees), BRAC 7 including Biotechnology
  common-subset deliberately not integrated, IUT 4, Asian 4 (Bengali
  catalogues in legacy Bijoy encoding, Islamic MA PDFs fetch
  failed), Green 3, Uttara 3, East West 3, UIU 1, NSU 1, AUST
  Master of Education 1, IUBAT MSc Civil 1. Nothing was invented
  and no other program list was borrowed.
- Counts dynamic 14, 75, 213, 396, 15,883 courses, 65 pending, 306
  partial. Block 3 is not done; largest pending IUB 20, MIST 9,
  Daffodil 8.
- NO-GO unchanged: backend disabled, 35 NOT TESTED.

- Uni130 increment 16: 5 programs, 213 official courses partial (Green Textile 87; Asian Bengali BA 58 MA 22, Islamic History MA 22, Islamic Studies MA 24). Counts dynamic 14, 75, 213, 396, 16,096 courses, 60 pending, 311 partial. Asian University 0 pending. IUB 20, MIST PG 9, Daffodil 8, BRAC 7 remain pending; official pages give overviews/fees/titles without codes, faculty subsets not borrowed, nothing invented.

- Uni132 increment 17 (fast lane): 10 programs, 669 official courses partial (BRAC MBA 82 EMBA 83 EEE 182 Medical Physics 30 Architecture 85 full-extracted; IUB SEN 61; MIST CSE PG 57 ME PG 50 IPE PG 29; Daffodil English 10). Counts dynamic 14, 75, 213, 396, 16,765 courses, 50 pending, 321 partial. Remaining 50 publish no official coded list; recheck only when an official curriculum, syllabus, handbook or catalogue appears, or on monthly refresh. Nothing invented.

- Uni133 increment 18 (20-lane): 15 programs, 122 official courses partial (Daffodil MA English 1, MSS Journalism Media and Communication 7, PGD Information Science and Library Management 5; UIU Master in Development Studies 16; BRAC Biotechnology 31; IUT Technical Education 9, BBA Technology Management 6; Uttara MSc CSE 14; IUB EMBA Finance 3, EMBA HRM 3, EMBA Marketing 5, MSc Computer Networks and Communications 13, MSc/MEng EEE 2, MSc Natural Resources and Disaster Management 5, LLM 2). Every course code, title and official source. Counts dynamic 14, 75, 213, 396, 16,887 courses, 35 pending, 336 partial. Remaining 35 are source-exhausted: no official coded course list is currently published for them, faculty subsets were not borrowed and nothing was invented. Recheck triggers: a new official curriculum, syllabus, handbook or catalogue for a pending program, a university site publishing coded course tables, or the monthly catalogue refresh, whichever comes first. AUST Master of Education held lead stays excluded until its official coded list is confirmed. Block 3 catalogue work closes at 35 pending on this evidence; Blocks 4 to 8 continue. NO-GO unchanged: backend disabled, all flags off, hosted isolation rerun required, documents still uni106 until Block 8.
