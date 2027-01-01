# Block 3 Listed Institutions — uni143 (31 Dec 2026)

Next 72-hour run Block 3. Listed Institutions recorded data from official
public sources only. Nothing is guessed; unrecorded stays unrecorded.

## Recorded in uni143
- Division: 14 -> 119 of 285 visible. The 14 catalogue institutions (Dhaka)
  plus all 105 medical colleges from the official DGME portal district list
  (Dhaka 51, Chattogram 16, Rajshahi 10, Khulna 9, Sylhet 7, Rangpur 5,
  Mymensingh 4, Barishal 3). Division totals across the 285: Dhaka 65,
  Chattogram 16, Rajshahi 10, Khulna 9, Sylhet 7, Rangpur 5, Mymensingh 4,
  Barishal 3.
- BAETE/IEB: 0 -> 18 institutions with at least one programme current on
  31 Dec 2026 in the official BAETE register updated 30 Dec 2026
  (91 programmes, 31 universities, 39 current programmes). Accreditation is
  per undergraduate engineering programme, never institution-wide; the page
  labels it programme-level. BAETE is the accreditation board of IEB, so the
  BAETE and IEB filter options point to the same programme record.
  Catalogue 9: AUST, Daffodil International University, East West University,
  IUB, IUBAT, IUT, MIST, North South University, UIU. Registry 9: Bangladesh
  Agricultural University, BUET, CUET, Eastern University, KUET, RUET,
  Stamford University Bangladesh, University of Asia Pacific, ULAB.
  Expired programmes do not count (AIUB and BRAC have register history but
  no current programme, so they are not recorded).
- Credit: 0 -> 1. Open credit recorded only for University of Creative
  Technology, Chittagong, whose official academic-system page states Open
  Credit Hour System. Every other institution stays credit-unrecorded until
  its own official page explicitly says open or closed credit.
- UGC public list corrections: Bangladesh Medical University www.bmu.ac.bd,
  Gopalganj Science & Technology University www.gstu.edu.bd, Netrokona
  University neu.ac.bd, Jamalpur Science & Technology University
  www.jstu.ac.bd, University of Bogura www.ub.ac.bd (official name replaces
  Bogra Science and Technology University), Shariatpur Agricultural
  University (English name, no domain recorded). Bangladesh Open University
  already recorded www.bou.ac.bd. Six public universities still have no
  domain on the official list and stay blank.
- UGC private list audit: 117 entries match; 11 with no usable website stay
  domain-unrecorded; Dhaka International University (www.diu.ac) and Times
  University Bangladesh (www.timesuniversitybd.com) are official website
  domains only, never login domains; Presidency University lists two
  domains (www.presidency.edu.bd recorded, www.pu.edu.bd also official).
- Duplicate-domain flag: the official UGC public list gives Sylhet
  Agricultural University as www.sau.ac.bd, identical to Sher-e-Bangla
  Agricultural University. It must not be used as a Sylhet login domain
  until Sylhet's own official site confirms its domain.
- Login domains stay recorded academic domains ending .edu, .edu.bd or
  .ac.bd with exact matching. UniBuddy is not connected to any university
  server, database, login system or domain.

## Still pending after uni143
- Division for the 166 listed-only universities (official addresses,
  institution by institution; never name-guessed).
- Credit for every institution except UCTC.
- Hosted disposable QA isolation execution (founder inputs), then Blocks
  4-8 of the next 72-hour run. Founder real-phone acceptance.

## Gate
tests/listed-institutions-check.cjs recomputes every one of the 1,296 filter
combinations from the same data the page uses, with exact recorded counts:
division 119, UGC 178, BAETE 18, IEB 18, open credit 1, closed credit 0.

NO-GO unchanged: backend disabled, all feature flags false, hosted isolation
rerun required, free synthetic only, no real login, upload, posting,
messaging, drive connection, payment, native app or live generative Buddy.
Nothing shared; no Drive permission change.
