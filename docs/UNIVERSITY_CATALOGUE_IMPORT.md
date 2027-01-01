# University catalogue import — 2026-12-27

Faculties, departments, degree programs and listed courses for the 13 non-AIUB universities were imported from official university websites only. Every faculty, department and program record carries its official source URL. Records are `source-listed-unverified`: listed from official pages, not authority-confirmed. Recorded academic email domains were added uni109 from official public pages (see docs/BLOCK3_CATALOGUE_OFFICIAL_PUBLIC.md); moderation owners remain a UniBuddy review record. UniBuddy does not connect to any university server, database or login system. AIUB keeps its existing catalogue sample.

The Courses page now searches AIUB and every listed university together, with university, faculty, department, semester and sort filters. The Academic catalogue browses university → faculty → department → degree → course, with search and semester filtering inside each degree. Faculty-level programs whose department mapping is not yet evidence-confirmed remain visible and labelled “Department mapping pending”.

| University | Faculties | Departments | Programs | Courses listed | Programs pending official course list |
|---|---:|---:|---:|---:|---:|
| AIUB | existing catalogue sample (5 faculties) | — | — | — | — |
| Daffodil International University | 7 | 34 | 48 | 238 | 41 |
| UIU | 4 | 9 | 17 | 129 | 14 |
| NSU | 4 | 18 | 34 | 364 | 28 |
| BRAC University | 12 | 10 | 41 | 386 | 31 |
| Green University | 4 | 10 | 15 | 204 | 8 |
| IUBAT | 7 | 8 | 16 | 95 | 13 |
| IUT | 3 | 7 | 15 | 606 | 7 |
| Uttara University | 5 | 14 | 36 | 866 | 13 |
| Asian University | 5 | 12 | 22 | 695 | 8 |
| East West University | 3 | 13 | 31 | 341 | 22 |
| AUST | 4 | 9 | 15 | 335 | 9 |
| IUB | 6 | 20 | 55 | 77 | 52 |
| MIST | 6 | 16 | 26 | 178 | 24 |

Course lists are included only where an official curriculum or course list was publicly accessible. Programs without an accessible official list keep `courses_status: pending-official-curriculum` and show a pending note in the website. No course code, title, credit or semester was invented. Next step per university: remaining official curricula program by program, 270 pending after uni109.
