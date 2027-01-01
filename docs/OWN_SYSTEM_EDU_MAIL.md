# UniBuddy own-system and edu-mail-only addendum — 29 December 2026

Founder decisions 29 December 2026 15:25, 15:28 and 15:31 Asia/Dhaka. This
addendum prevails over older wording in the 15 core guideline PDFs, the
Complete Update Plan and site copy wherever they conflict. Full document
refresh stays Block 8 of the new 72-hour run.

## Own system, no university connection

- UniBuddy is an independent platform with its own accounts, own database,
  own storage, own verification process and own moderation.
- UniBuddy does not connect to any university server, university database,
  university login system or university domain system. Universities are not
  expected to give a third-party platform their data, and no university
  partnership, authority route or server integration is required or planned.
- The university catalogue stays inside UniBuddy exactly as built:
  university, faculty, school or college, department, degree, course, then
  Mid and Final. UniBuddy maintains the catalogue itself from official
  public university pages, with the source named. Catalogue records are
  official-source listed and not university-confirmed, and listing a
  university is not an endorsement by that university.
- Canonical counts stay 14 universities, 75 faculties, schools and
  colleges, 213 departments, 396 programs, 9,870 courses and 219 programs
  pending an official public list.
- Every feature must work inside UniBuddy own system without issue:
  accounts, catalogue, Courses, UniDrive, UniChat, UniVerse, UniStudio,
  UniScholar, Buddy and moderation. A feature that needs a university
  system connection is out of scope and must be redesigned or dropped.

## Edu mail only login

- Users log in with a university edu mail only. Personal email is never a
  login route, for students, teachers or alumni. There is no
  alternative-evidence login route.
- Eligible edu mail means an address on a university domain recorded in
  the UniBuddy catalogue for that university, where the recorded domain
  ends in exactly .edu, .edu.bd or .ac.bd (founder decision 29 December
  2026 15:49 Asia/Dhaka). A student subdomain of a recorded university
  domain is eligible, for example student.aiub.edu, g.bracu.ac.bd and
  std.ewubd.edu. Personal email, lookalike domains and academic-looking
  domains not recorded for the claimed university are not eligible. Other
  academic suffixes are not eligible until the founder adds them.
- Recorded domains uni109, checked against official public university
  pages: AIUB aiub.edu; Daffodil diu.edu.bd and daffodilvarsity.edu.bd;
  UIU uiu.ac.bd; NSU northsouth.edu; BRAC bracu.ac.bd; Green green.edu.bd
  and green.ac.bd; IUBAT iubat.edu; IUT iut-dhaka.edu; Uttara uttara.ac.bd
  and uttarauniversity.edu.bd; Asian aub.ac.bd and aub.edu.bd; East West
  ewubd.edu and ewu.edu.bd; AUST aust.edu; IUB iub.edu.bd; MIST mist.ac.bd.
  Recording a domain is a UniBuddy catalogue record only. It is not a
  university connection, partnership or endorsement, and real login stays
  disabled until Phase 2 isolation proof.
- Verification happens inside UniBuddy: UniBuddy sends the confirmation
  link or code to the edu mail, the user proves control of that mailbox,
  then sets a UniBuddy password. UniBuddy never asks for, receives or
  checks the university password, and never signs the user in through a
  university system.
- Edu mail proves control of a university mailbox at verification time. It
  does not by itself prove current student status, teacher status or
  alumni status, so role and membership approval, fraud controls, rate
  limits, disposable and borrowed mailbox controls, re-verification on
  suspicious change and reviewer checks stay required before privileges.
- Password reset uses the same edu mail only. If a user loses the edu
  mailbox, recovery is a UniBuddy reviewer decision under a written
  policy, never a silent switch to personal email login.

## Site wording audit, uni107

Fixed in this release, root and public mirror:

- Login and signup no longer say "University or personal email". The label
  is "University edu mail only", and the pages state the account is a
  UniBuddy account, independent of any university server, database or
  login system.
- Alumni alternative-evidence wording removed from login, signup and
  verify-email. Alumni log in with eligible edu mail only.
- Reset password asks for university edu mail only.
- Home, Universities and Academic pages state UniBuddy keeps its own
  catalogue from official public pages and is not connected to any
  university server, database or login system.
- Catalogue labels no longer say authority verification pending. They say
  independent catalogue, not university-confirmed.
- Prelaunch no longer gates growth on university authority verification.
  Growth gates on the official public catalogue and eligible edu mail
  domains checked inside UniBuddy.
- Admin Universities is now a catalogue source and edu domain check inside
  UniBuddy, with no partnership or authority step.
- Privacy, Terms and Welcome state edu-mail-only login inside UniBuddy
  own account system.
- Alumni copy no longer says connected to your university. It says
  connected with your university community inside UniBuddy.

Kept on purpose:

- Official public source wording, No Official Sources and Confidential
  where not legal to share. Official describes the public source, not a
  university connection or endorsement.
- Internal data field names such as authority_verification in catalogue
  data files. They are provenance records, not a live connection, and
  renaming them is a data migration for a later block.
- Header and dock sequence Home, UniStudio, UniChat, UniVerse, Buddy,
  UniScholar, UniDrive, Courses. UniVerse formats Pulse, Sparks, Waves,
  Signals. Robots, sitemap with 25 public routes and legal pages stay
  stable.

## Honest status

NO-GO for real users stays. Backend disabled, every feature flag false,
35 authenticated synthetic isolation cases NOT TESTED, no real login,
upload, posting, messaging, drive connection, payment, payout, native app
or live generative Buddy claimed. Edu-mail eligibility logic in
backend/accounts/contracts.cjs is pure synthetic contract logic, not
mounted, with no network and no real mailbox. Phase 2 execution still
needs the founder QA decision. Completion stays frontend public surface
94 percent, full vision 35 percent, pilot 25 percent, production 18
percent, native 0 percent until evidence changes it.
