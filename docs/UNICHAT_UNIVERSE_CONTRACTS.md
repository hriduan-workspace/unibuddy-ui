# UniChat and UniVerse contracts and moderation (Block 5)

Status: contract logic and design only. Nothing here is mounted, connected
or live. UniChat and UniVerse pages keep sample data and honest
not-connected wording while the `unichat` and `universe` flags stay off.
Backend flags stay off until the 35 synthetic authenticated isolation
cases pass. Course files stay inside the own university in every scope.

Contract code: `backend/community/contracts.cjs` (pure synthetic logic, no
network, no credentials). Tests: `tests/community-contracts-check.cjs`.

## UniChat folder mapping to schema

Existing schema: `ub_conversations` (university, type direct, group,
study_group, project_team or club, title), `ub_conversation_members`
(university, conversation, user, joined) and `ub_messages` (university,
conversation, sender, body up to 10,000 characters, attachment path).
Member-row additions proposed for a later migration, outside the deploy
path until disposable rehearsal: `accepted`, `archived`, `muted` and
`last_read_at` on the member row, plus a blocks table keyed by actor and
target. Folder is decided by conversation plus member row, never by
client state alone:

- blocked: direct chat where a block exists in either direction.
- archived: member archived the conversation.
- requests: direct chat the student has not accepted and did not start.
- groups: group, study group, project team and club conversations.
- inbox: accepted direct chats.

## UniChat send, unread and read state

- Send only as a member of an own-university conversation. A block in
  either direction stops direct messages both ways, and the refusal never
  reveals who blocked whom. An unaccepted request cannot be replied to
  until accepted.
- Body 1 to 10,000 characters, or an attachment whose path sits under the
  own university prefix with no traversal segment.
- Unread counts other members' messages after the member read marker,
  never own messages and never a blocked sender. The marker only moves
  forward and never past the latest message, so a stale device cannot
  resurrect read messages as unread.
- Block closes direct chat both ways and hides each side from the other.
  Mute silences notifications for the student who muted only and never
  blocks sending. Report opens a moderation case and never tells the
  reported student who reported. Self block, mute and report are denied.

## UniVerse My university scope first

Formats are permanent: Pulse stories, Sparks short videos, Waves long
videos, Signals posts and image posts. My university feed lists active
own-university rows only, both directions; hidden and removed rows never
list and a Global row never appears in a university feed. A university
post always carries the session university, never a client-supplied one.

## UniVerse Global scope schema proposal

Global is a proposal, not a live table. A Global row carries
`scope = 'global'` and `university_id = null`, so Global content is never
written into a university row and no university isolation rule is bent to
fit it. Proposed shape for a later migration rehearsal: scope column on
posts and comments with a check that university scope requires a
university and global scope requires none, author, format, kind, body,
status starting at pending review, created time. Course files are blocked
in Global scope in every form: file kind, course file reference or
attachment, in posts and in comments. Comments follow the post scope.

## Moderation queue, rules, appeal and audit

- Report intake uses the existing report reasons and target types. One
  open case per reporter and target; duplicates return the existing case
  state without creating a second case. Self reports are denied.
- Queue order: personal information first, then harassment, impersonation,
  copyright, academic integrity, spam and other; oldest first inside a
  band. Own-university content stays with that university queue; Global
  reports go to the platform queue with no university attached.
- Only a moderator with MFA acts, never on their own content, never as
  the reporter and never outside their university queue. Actions are
  hide, remove, dismiss and warn. Every action writes a redacted audit
  entry; the author is told the outcome except on dismiss, and the
  reporter is told a decision was made without case internals.
- The author may appeal once. The appeal is decided by a different
  moderator than the first decision. A second appeal is denied.

## Client guard fix in this block

Community comment, comment list, reaction list and reaction toggle, and
messaging create conversation, member list and message list now check
their per-feature flag before any request, matching list and create
calls. With flags off every community and messaging client call throws
before network, proven by test with a counting fetch stub.

## Gate

Contract tests pass and sample behaviour is unchanged while flags are
off. Real messaging, posting and moderation stay disabled for real users
until accounts, the Phase 2 isolation proof, moderator staffing and the
appeal workflow exist with evidence. Founder decisions still needed:
Phase 2 QA project and domains, AIUB authority route, lawyer review,
real-phone acceptance and moderator staffing before any real community.
