# Listed Institutions (uni112, founder orders 2026-12-29 17:34-17:58)

- The Universities shortcut is renamed **Listed Institutions** everywhere it
  was a navigation label (footer, drawer, home directory card, breadcrumbs,
  page title). The route stays `universities` so links, sitemap and legal
  pages stay stable.
- Footer and drawer (corrected uni114, founder 2026-12-29 18:01): **Exam
  mode** stays under **Study** where it was; **My requests**
  (request-board) is the added relevant **You** button; side menu groups
  mirror the footer columns exactly, same buttons, order and icons
  (tests/footer-drawer-check.cjs).
- The Listed Institutions directory shows every listed institution:
  117 private universities and 61 public universities (official UGC lists),
  105 medical colleges, 37 public and 68 private (official DGME portal),
  plus MIST and IUT, which are UniBuddy catalogue institutions not on those
  lists. Total shown: 285. The 14 catalogue institutions keep detailed cards
  with faculties, departments, degrees and course counts; the other 271 are
  listed-only until their official catalogue import is done in staged
  increments.
- Filters: sector (public/private/international/all), type (universities,
  medical colleges, national colleges, all), division, accreditation
  (UGC/BAETE/IEB) and credit system (open/closed/any). Search matches
  institution, faculty, department, degree and course names. Division,
  accreditation and credit values are shown only when recorded from an
  official public source; the UGC/DGME source lists do not state them, so
  those filters honestly return only recorded entries, never guesses.
- Structure rule: the Listed Institutions path dead-ends at course lists.
  It is not connected to files, folders or any database. Files and folders
  are reached only through the Academic Catalogue and Faculties paths for
  the student's own institution (`via=listed` removes folder wording from
  course cards). Course files stay own-institution isolated.
- Login stays education-mail only for every listed institution, recorded
  domains ending .edu, .edu.bd or .ac.bd exact per institution; domains for
  the newly listed institutions are recorded in later increments from
  official pages before any account activation. Backend remains disabled,
  NO-GO, 35 isolation cases NOT TESTED.
- Known source caveats: the UGC private list includes institutions flagged
  not-yet-started, closed or problem cases; filtering to operating
  institutions is a founder decision. Armed Forces medical colleges are not
  in the DGME tables read and are not listed yet.

## National University colleges and pending explanation (uni114)

- Founder 2026-12-29 18:50 asked where the National colleges are and why
  many degrees/courses are pending. National University, Bangladesh
  (Gazipur, affiliating university) states 2,257 affiliated colleges
  (555 government, 1,361 non-government, 341 other) on its official
  website https://www.nu.ac.bd/nu-brief-history.php ; the official
  registry is the College Map https://www.nu.ac.bd/collegemap/ .
  Colleges are added from that official source in staged increments;
  none are listed from unofficial lists, and no common student edu-mail
  domain is recorded for affiliated-college students until officially
  verified per college.
- The Listed Institutions page now explains pending plainly: a course is
  listed only from the institution's official public page; pending means
  the official list is script-rendered, prose-only, login-gated or not
  yet published, never guessed.

## National colleges hidden (uni116, founder 2026-12-29 20:31)

National University affiliated colleges are hidden from Listed
Institutions for now: no filter option, no cards, no search hits, not in
the visible count (285). The official College Map registry data (2,298
colleges) remains in assets/institutions-registry.js untouched, so
restoring them is removing the national-college filter in hierarchy.js
and the page option/panel. No data was deleted.

## Dropdown filter precision (uni120, founder 2026-12-29 21:48)

- Every dropdown option shows its exact match count among the 285 listed
  institutions, computed in the browser from the same data the filters
  use, so counts cannot drift from results. An option with zero recorded
  matches is disabled instead of leading to a dead empty result, and it
  enables automatically when official records are added.
- Recorded coverage is exact and stated on the page: division recorded
  for 14 of 285 (the catalogue institutions, all Dhaka), accreditation
  recorded for 178 of 285 as UGC listing (117 private + 61 public
  universities from the official UGC lists; medical colleges, MIST and
  IUT carry no UGC record), BAETE/IEB programme accreditation and credit
  system recorded for 0 yet. Nothing is guessed; recording division,
  BAETE/IEB and credit system from official pages is a later increment.
- Search also matches recorded sector, type, division, accreditation and
  institution domain. Pressing Enter in search no longer reloads the
  page. A Reset search and filters button restores all 285.
- Gate tests/listed-institutions-check.cjs enumerates all
  4 x 3 x 9 x 4 x 3 = 1,296 dropdown combinations and asserts sector/type
  partitions, monotonicity and recorded-only zeroes in every combination.
