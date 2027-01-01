'use strict';
/* Block 6 increment 1 gate: trust fields, quarantine, admin allowlist.
   Synthetic only, backend flags off, nothing mounted. */
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { forceTrustFields, quarantineGate, adminAllowlist, ADMIN_ACTIONS,
  reportIntake, moderationAction, appealReview, lifecycleTransition,
  rightsLane, quotaCheck, withdrawResource, QUOTA,
  exportBundle, deletionWorkflow, passwordPolicy, eduDomainServerCheck,
  corsDecision, healthDecision, tokenHandling } =
  require('../backend/hardening/contracts.cjs');
let n = 0; const ok = (cond, msg) => { assert(cond, msg); n++; };
const session = { signedIn: true, userId: 'u1', universityId: 'aiub', role: 'student' };

// Forged trust fields normalise server-side.
let r = forceTrustFields(session, { title: 'Notes', status: 'approved',
  official: true, rights_lane: 'green', universityId: 'other', ownerId: 'u9',
  scanStatus: 'clean', moderation_status: 'approved', approved_by: 'u9' });
ok(r.allowed && r.row.status === 'quarantined', 'forged approved quarantined');
ok(r.row.official === false, 'forged official cleared');
ok(r.row.universityId === 'aiub' && r.row.ownerId === 'u1', 'tenant and owner from session');
ok(r.row.scanStatus === 'pending' && r.row.approvedBy === null, 'scan and approver reset');
ok(r.stripped.length >= 7, 'stripped fields reported');
r = forceTrustFields(session, { title: 'Book link', rightsChoice: 'link_only', status: 'approved' });
ok(r.row.status === 'pending' && r.row.rightsLane === 'amber', 'link only pending amber');
ok(!forceTrustFields({ signedIn: false }, {}).allowed, 'signed out denied');
ok(!forceTrustFields(null, { status: 'approved' }).allowed, 'no session denied');

// Quarantine gate: one clean path, every abuse denied.
const file = { id: 'r1', ownerId: 'u1', universityId: 'aiub', bucket: 'ub-quarantine',
  status: 'quarantined', sniffedType: 'application/pdf', sizeBytes: 1024, checksum: 'abc' };
const att = { scannerIdentity: 'trusted_scanner', resourceId: 'r1', checksum: 'abc', verdict: 'clean' };
const reviewer = { signedIn: true, userId: 'u2', universityId: 'aiub', role: 'moderator' };
ok(quarantineGate(file, att, reviewer).allowed, 'clean promotion allowed');
ok(quarantineGate({ ...file, bucket: 'ub-private' }, att, reviewer).reason === 'quarantine_bucket_only', 'direct private denied');
ok(quarantineGate({ ...file, sniffedType: 'application/x-msdownload' }, att, reviewer).reason === 'sniffed_type', 'spoofed type denied');
ok(quarantineGate({ ...file, sizeBytes: 51 * 1024 * 1024 }, att, reviewer).reason === 'file_size', 'oversized denied');
ok(quarantineGate({ ...file, archive: { entries: 501, expansionRatio: 2 } }, att, reviewer).reason === 'archive_entries', 'archive entries denied');
ok(quarantineGate({ ...file, archive: { entries: 2, expansionRatio: 101 } }, att, reviewer).reason === 'archive_expansion', 'zip bomb denied');
ok(quarantineGate({ ...file, archive: { entries: 2, expansionRatio: 2, nestedArchive: true } }, att, reviewer).reason === 'nested_archive', 'nested archive denied');
ok(quarantineGate(file, { ...att, scannerIdentity: 'client' }, reviewer).reason === 'attestation_identity', 'client attestation denied');
ok(quarantineGate(file, { ...att, checksum: 'zzz' }, reviewer).reason === 'attestation_mismatch', 'checksum mismatch denied');
ok(quarantineGate(file, { ...att, verdict: 'infected' }, reviewer).reason === 'scan_not_clean', 'infected denied');
ok(quarantineGate(file, {}, reviewer).allowed === false, 'missing attestation denied');
ok(quarantineGate(file, att, { ...reviewer, userId: 'u1' }).reason === 'owner_self_promotion', 'self promotion denied');
ok(quarantineGate(file, att, { ...reviewer, universityId: 'other' }).reason === 'cross_tenant_review', 'cross tenant denied');
ok(quarantineGate(file, att, { ...reviewer, role: 'student' }).reason === 'reviewer_role', 'student reviewer denied');

// Admin allowlist: role, MFA AAL2, fresh auth, audit on denial.
const now = 1000000000000;
const admin = { signedIn: true, userId: 'a1', universityId: 'aiub',
  serverRole: 'university_admin', aal: 'aal2', mfaVerified: true, freshAuthAt: now - 60000 };
ok(adminAllowlist(admin, 'content_moderate', now).allowed, 'admin allowed');
for (const action of ADMIN_ACTIONS) ok(adminAllowlist(admin, action, now).allowed, 'allowlisted ' + action);
ok(adminAllowlist(admin, 'delete_everything', now).reason === 'action_not_allowlisted', 'unknown action denied');
ok(adminAllowlist({ ...admin, serverRole: 'student', role: 'university_admin' }, 'takedown', now).reason === 'admin_role_required', 'client role ignored');
ok(adminAllowlist({ ...admin, aal: 'aal1' }, 'takedown', now).reason === 'mfa_required', 'aal1 denied');
ok(adminAllowlist({ ...admin, mfaVerified: false }, 'takedown', now).reason === 'mfa_required', 'no mfa denied');
ok(adminAllowlist({ ...admin, freshAuthAt: now - 11 * 60 * 1000 }, 'takedown', now).reason === 'fresh_auth_required', 'stale auth denied');
ok(adminAllowlist(admin, 'nope', now).audit.type === 'admin_action_denied', 'denial audited');

// Migration 006 review proposal present, clearly do-not-apply, flags off.
const proposal = fs.readFileSync(path.join(__dirname, '..', 'backend', 'supabase',
  'proposals', '202612310006_isolation_workflows_REVIEW_DO_NOT_APPLY.sql'), 'utf8');
ok(proposal.includes('DO NOT APPLY'), 'proposal marked do not apply');
ok(proposal.includes('ub-quarantine'), 'proposal has quarantine bucket');
ok(proposal.includes('revoke insert (status, rights_lane)'), 'proposal revokes trust columns');
const config = fs.readFileSync(path.join(__dirname, '..', 'assets', 'config.js'), 'utf8');
ok(config.includes('enableExperimentalBackend: false'), 'backend flag off');
// Increment 2: reports, moderation, appeals, lifecycle, rights, quota, withdraw.
const mod = { signedIn: true, userId: 'm1', universityId: 'aiub', serverRole: 'moderator' };
let q = reportIntake(session, { reason: 'exam_leak', targetId: 'r9', targetUniversityId: 'aiub', targetOwnerId: 'u7' });
ok(q.allowed && q.priority === 'high' && q.queue === 'moderation', 'exam leak report high priority');
ok(reportIntake(session, { reason: 'assignment_selling', targetId: 'r9', targetUniversityId: 'aiub', targetOwnerId: 'u7' }).priority === 'high', 'assignment selling high priority');
ok(reportIntake(session, { reason: 'spam', targetId: 'r9', targetUniversityId: 'other', targetOwnerId: 'u7' }).reason === 'cross_tenant_report', 'cross tenant report denied');
ok(reportIntake(session, { reason: 'made_up', targetId: 'r9', targetUniversityId: 'aiub', targetOwnerId: 'u7' }).reason === 'unknown_reason', 'unknown reason denied');
ok(reportIntake(session, { reason: 'spam', targetId: 'r9', targetUniversityId: 'aiub', targetOwnerId: 'u1' }).reason === 'self_report', 'self report denied');
const target = { ownerId: 'u7', universityId: 'aiub' };
ok(moderationAction(mod, target, 'remove', 'exam_leak').allowed, 'moderation allowed rule linked');
ok(moderationAction(session, target, 'remove', 'spam').reason === 'moderator_role_required', 'student moderation denied');
ok(moderationAction({ ...mod, role: 'moderator', serverRole: 'student' }, target, 'remove', 'spam').reason === 'moderator_role_required', 'client moderator role ignored');
ok(moderationAction(mod, { ...target, universityId: 'other' }, 'remove', 'spam').reason === 'cross_tenant_moderation', 'cross tenant moderation denied');
ok(moderationAction(mod, { ...target, ownerId: 'm1' }, 'remove', 'spam').reason === 'own_content_moderation', 'own content moderation denied');
ok(moderationAction(mod, target, 'remove', 'no_rule').reason === 'rule_required', 'rule required');
ok(moderationAction(mod, target, 'ban_everyone', 'spam').reason === 'unknown_action', 'unknown moderation action denied');
const appeal = { universityId: 'aiub', originalModeratorId: 'm1', appellantId: 'u7' };
const mod2 = { ...mod, userId: 'm2' };
ok(appealReview(mod2, appeal, 'overturn').allowed, 'different reviewer appeal allowed');
ok(appealReview(mod, appeal, 'uphold').reason === 'same_reviewer_appeal', 'same reviewer appeal denied');
ok(appealReview({ ...mod2, userId: 'u7' }, appeal, 'overturn').reason === 'own_appeal_review', 'own appeal denied');
ok(appealReview(mod2, { ...appeal, universityId: 'other' }, 'uphold').reason === 'cross_tenant_appeal', 'cross tenant appeal denied');
ok(lifecycleTransition('quarantined', 'pending').allowed, 'quarantined to pending');
ok(lifecycleTransition('pending', 'approved').allowed, 'pending to approved');
ok(lifecycleTransition('approved', 'withdrawn').allowed, 'approved to withdrawn');
ok(lifecycleTransition('approved', 'pending').reason === 'illegal_transition', 'approved never back to pending');
ok(lifecycleTransition('expired', 'approved').reason === 'illegal_transition', 'expired terminal');
ok(lifecycleTransition('quarantined', 'approved').reason === 'illegal_transition', 'quarantine cannot skip review');
ok(rightsLane('own_work').lane === 'green', 'own work green');
ok(rightsLane('teacher_material').lane === 'amber', 'teacher material amber');
ok(rightsLane('library_link').lane === 'amber', 'library link amber');
ok(rightsLane('publisher_material').allowed === false, 'publisher upload denied');
ok(rightsLane('unknown').reason === 'unknown_rights_source', 'unknown rights denied');
const usage = { userHourlyUploads: 1, userTotalBytes: 1024, tenantHourlyUploads: 10, tenantTotalBytes: 2048 };
ok(quotaCheck(usage, 1024).allowed, 'quota clean allowed');
ok(quotaCheck({ ...usage, userHourlyUploads: QUOTA.perUserHourlyUploads }, 1024).reason === 'user_hourly_quota', 'user hourly quota');
ok(quotaCheck({ ...usage, userTotalBytes: QUOTA.perUserTotalBytes }, 1024).reason === 'user_total_quota', 'user total quota');
ok(quotaCheck({ ...usage, tenantHourlyUploads: QUOTA.perTenantHourlyUploads }, 1024).reason === 'tenant_hourly_quota', 'tenant hourly quota');
ok(quotaCheck({ ...usage, tenantTotalBytes: QUOTA.perTenantTotalBytes }, 1024).reason === 'tenant_total_quota', 'tenant total quota');
const res = { ownerId: 'u1', universityId: 'aiub', status: 'approved' };
q = withdrawResource(session, res);
ok(q.allowed && q.listingRemoved && q.accessVersionBump && q.scheduleByteErasure && q.keepAuditStub, 'owner withdraw kills urls schedules erasure');
ok(withdrawResource(mod, { ...res, ownerId: 'u7' }).allowed, 'moderator withdraw allowed');
ok(withdrawResource({ ...session, userId: 'u8' }, res).reason === 'withdraw_not_permitted', 'stranger withdraw denied');
ok(withdrawResource(session, { ...res, universityId: 'other' }).reason === 'cross_tenant_withdraw', 'cross tenant withdraw denied');
ok(withdrawResource(session, { ...res, status: 'withdrawn' }).reason === 'not_withdrawable', 'double withdraw denied');

// Increment 3: export, deletion, password, edu-domain, CORS, health, token.
q = exportBundle(session, 'u1');
ok(q.allowed && q.sections.includes('profile') && q.sections.includes('uploads_metadata'), 'full own export allowed');
ok(q.exclude.includes('password_hash') && q.exclude.includes('refresh_tokens'), 'export excludes secrets');
ok(exportBundle(session, 'u9').reason === 'own_export_only', 'other user export denied');
ok(exportBundle(session, 'u1', ['secrets']).reason === 'unknown_export_section', 'unknown export section denied');
ok(exportBundle({ signedIn: false }, 'u1').reason === 'signed_out', 'signed out export denied');
const fresh = { ...session, freshAuthAt: now - 60000 };
q = deletionWorkflow(fresh, { userId: 'u1', action: 'request' }, now);
ok(q.allowed && q.nextStatus === 'pending' && q.cancellable && q.expiresAt > now, 'deletion request pending cancellable');
ok(deletionWorkflow(session, { userId: 'u1', action: 'request' }, now).reason === 'reauthentication_required', 'deletion needs reauth');
ok(deletionWorkflow(fresh, { userId: 'u9', action: 'request' }, now).reason === 'own_deletion_only', 'other user deletion denied');
ok(deletionWorkflow(fresh, { userId: 'u1', action: 'cancel', status: 'pending' }, now).nextStatus === 'cancelled', 'deletion cancel allowed');
q = deletionWorkflow(fresh, { userId: 'u1', action: 'execute', status: 'pending', expiresAt: now + 1000, executorIdentity: 'trusted_server' }, now);
ok(q.allowed && q.steps.includes('erase_storage_bytes') && q.steps.includes('revoke_sessions'), 'deletion execute erases bytes revokes sessions');
ok(deletionWorkflow(fresh, { userId: 'u1', action: 'execute', status: 'pending', expiresAt: now - 1, executorIdentity: 'trusted_server' }, now).reason === 'deletion_request_expired', 'expired deletion denied');
ok(deletionWorkflow(fresh, { userId: 'u1', action: 'execute', status: 'pending', expiresAt: now + 1000, executorIdentity: 'client' }, now).reason === 'trusted_server_only', 'client deletion execution denied');
ok(passwordPolicy('short').reason === 'password_too_short', 'short password denied');
ok(passwordPolicy('a-long-enough-password').allowed, 'long password allowed');
ok(passwordPolicy('student@aiub.edu', { email: 'student@aiub.edu' }).reason === 'password_equals_email', 'password equals email denied');
ok(passwordPolicy('same-password-123', { currentPassword: 'same-password-123' }).reason === 'password_unchanged', 'unchanged password denied');
ok(eduDomainServerCheck('student@aiub.edu', ['aiub.edu']).eligible, 'recorded edu eligible server');
ok(eduDomainServerCheck('student@student.aiub.edu', ['aiub.edu']).eligible, 'recorded subdomain eligible server');
ok(eduDomainServerCheck('student@uiu.ac.bd', ['uiu.ac.bd']).eligible, 'recorded ac.bd eligible server');
ok(!eduDomainServerCheck('student@gmail.com', ['aiub.edu']).eligible, 'personal mail denied server');
ok(!eduDomainServerCheck('student@fakeaiub.edu', ['aiub.edu']).eligible, 'lookalike denied server');
ok(!eduDomainServerCheck('student@aiub-edu.com', ['aiub.edu']).eligible, 'hyphen variant denied server');
ok(!eduDomainServerCheck('student@other.edu', ['aiub.edu']).eligible, 'unrecorded edu denied server');
ok(!eduDomainServerCheck('student@uni.ac.uk', ['uni.ac.uk']).eligible, 'unrecorded suffix denied server');
ok(eduDomainServerCheck('student@aiub.edu', ['aiub.edu']).proves === 'mailbox_only', 'edu mail proves mailbox only');
ok(corsDecision('https://unibuddy-bd.vercel.app').allowed, 'canonical origin allowed');
ok(corsDecision('*').reason === 'wildcard_origin_denied', 'wildcard cors denied');
ok(corsDecision('https://evil.example').reason === 'origin_not_canonical', 'unknown origin denied');
ok(corsDecision('https://unibuddy-bd.vercel.app.evil.example').allowed === false, 'origin suffix lookalike denied');
ok(healthDecision({ backendEnabled: false }).status === 'disabled', 'health disabled honest');
ok(healthDecision({ backendEnabled: true }).status === 'unprobed', 'health unprobed never ok');
ok(healthDecision({ backendEnabled: true, probePerformed: true, databaseOk: true, storageOk: false }).status === 'degraded', 'health degraded on failed probe');
ok(healthDecision({ backendEnabled: true, probePerformed: true, databaseOk: true, storageOk: true }).ok, 'health ok only after real probe');
ok(tokenHandling(session, { refreshTokenStorage: 'httpOnlyCookie', accessTokenLifetimeMs: 600000, rotate: true }).allowed, 'token handling clean allowed');
ok(tokenHandling(session, { refreshTokenStorage: 'sessionStorage', rotate: true }).reason === 'refresh_token_js_reachable', 'sessionStorage refresh denied');
ok(tokenHandling(session, { refreshTokenStorage: 'localStorage', rotate: true }).reason === 'refresh_token_js_reachable', 'localStorage refresh denied');
ok(tokenHandling(session, { refreshTokenStorage: 'httpOnlyCookie', accessTokenLifetimeMs: 3600000, rotate: true }).reason === 'access_token_too_long', 'long access token denied');
q = tokenHandling(session, { refreshTokenStorage: 'httpOnlyCookie', rotate: true, reusedRotatedToken: true });
ok(q.reason === 'refresh_token_reuse' && q.revokeSessionFamily, 'token reuse revokes family');
ok(tokenHandling(session, { refreshTokenStorage: 'httpOnlyCookie' }).reason === 'rotation_required', 'rotation required');
console.log(`block6-hardening ${n}/${n} PASS`);
