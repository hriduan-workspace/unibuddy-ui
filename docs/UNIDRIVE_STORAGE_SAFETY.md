# UniDrive and storage safety contracts (Block 4)

Status: design and synthetic contract tests only. Uploads stay disabled for
real users, backend flags stay off, and nothing here is a live storage
service. These contracts take effect only after the Phase 2 isolation proof
passes on a disposable QA project. Course files stay inside the own
university. UniDrive is the student's personal connected-drive space; its
options never connect to Courses or University pages.

Contract logic lives in `backend/storage/contracts.cjs`, pure and not
mounted, with tests in `tests/storage-contracts-check.cjs`. Row level
security and private bucket policies remain the authority once connected;
the server decisions below must match them, never widen them.

## Approved file list

- Own university and approved status only, both directions.
- Pending, quarantined, withdrawn and rejected files never list.
- List responses carry metadata only; the private storage path never
  leaves the server in a list.
- Page size is capped at 200.

## Upload admission

- Rights are decided first. Unclear rights are never hosted; the student
  resolves permission or shares an authorized source link.
- Books are link only: an HTTPS source URL, no uploaded file, no embedded
  credentials in the URL.
- Hosted types mirror the browser client: PDF, JPEG, PNG, WebP, plain
  text, ZIP, DOCX and PPTX, at most 50 MB per file.
- Every admitted upload starts pending. Admission is never approval.

## Quota and batch abuse

- One batch is capped at 10 files and 200 MB total.
- A user at quota cannot start another upload, and a daily upload cap
  stops bulk abuse. The file that crosses a cap is not admitted.
- Quota and cap numbers are abuse-control design values, not a live
  promise. Founder confirmation is needed before any number is published
  to students.

## Malware quarantine and rights review

- A file reaches approved only with a clean scan and a completed rights
  review.
- Infected, unknown or unscanned files are quarantined: never listed,
  never signed, held for cleanup with an audit entry.
- Amber lane (link-only and permission-pending material) always needs a
  human rights decision. No automatic approval exists.
- Rights rejection is final for that upload; the student may submit a new
  upload with resolved permission.

## Signed URLs

- Only an own-university approved course file, or the owner's own UniDrive
  file, can be signed.
- The object path is university, owner, resource, filename, with no
  traversal segment, and must match the row being signed.
- Expiry is capped at 120 seconds with a 30 second floor. Withdrawn,
  quarantined and rejected objects are never signed.

## Withdraw with object cleanup

Order is fixed so a failure stays visible and retryable:

1. Mark the row withdrawn, so listing and signing stop at once.
2. Delete the storage object.
3. Verify the object is absent.
4. Write the audit entry.

Only the owner can withdraw. The row is never hard deleted before the
object, so a failed cleanup is retried, not hidden.

## Personal drive providers

Google Drive, OneDrive, Dropbox and Box sit behind one provider
abstraction with identical decisions:

- Connection is held not connected until OAuth, server-side token custody
  and isolation proof exist. Tokens never live in the browser.
- Linking a personal drive never publishes its contents to Courses or a
  University page; sharing stays an explicit per-file student action.
- Unknown providers are refused, not guessed.

## Copy, verify, switch

Moving a file between storage homes follows copy, verify, switch:

1. Copy the object to the new home.
2. Verify checksum and size against the source.
3. Switch the pointer only after verification passes.
4. Confirm the switch, then release the source.

A checksum mismatch keeps the source authoritative and quarantines the
copy for cleanup. A failed move loses nothing.

## Gates still owed before any real file

- Phase 2 isolation proof, including signed URL and object cases in both
  directions, on the disposable QA project.
- A real malware scanner and a staffed rights-review queue with appeal.
- Founder-confirmed quota, retention and takedown policy with lawyer
  review before real student data.
- Checker retest of this release plus live verification on Vercel,
  Cloudflare Pages and GitHub Pages.

Verdict stays NO-GO for real users: backend disabled, 35 synthetic
isolation cases NOT TESTED, no real upload, download, drive connection or
payment proven.
