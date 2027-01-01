'use strict';
const assert = require('assert'); const fs = require('fs'); const vm = require('vm');
const c = require('../backend/community/contracts.cjs');
(async () => {
  let n = 0; const ok = (cond, m) => { assert(cond, m); n++; };
  const s = { signedIn: true, userId: 'u1', universityId: 'uni-a' };
  // 1. UniChat and UniVerse pages honest sample wording in raw HTML.
  ok(/Sample · not connected/.test(fs.readFileSync('messages.html', 'utf8')), 'UniChat sample wording');
  ok(/nothing can be sent/.test(fs.readFileSync('messages.html', 'utf8')), 'UniChat nothing sent');
  ok(/Sample data only\. Posting is not connected yet/.test(fs.readFileSync('community.html', 'utf8')), 'UniVerse sample wording');
  ok(/Course files always stay inside your own university/.test(fs.readFileSync('community.html', 'utf8')), 'UniVerse course file boundary');
  // 2. Folder mapping from conversation plus member rows.
  const direct = { id: 'c1', universityId: 'uni-a', type: 'direct', createdBy: 'u2' };
  const member = { userId: 'u1', conversationId: 'c1', accepted: true };
  ok(c.chatFolder(s, direct, member, {}).folder === 'inbox', 'accepted direct inbox');
  ok(c.chatFolder(s, direct, { ...member, accepted: false }, {}).folder === 'requests', 'unaccepted direct requests');
  ok(c.chatFolder(s, { ...direct, type: 'study_group' }, member, {}).folder === 'groups', 'study group folder');
  ok(c.chatFolder(s, direct, { ...member, archived: true }, {}).folder === 'archived', 'archived folder');
  ok(c.chatFolder(s, direct, member, { blockedEitherWay: true }).folder === 'blocked', 'blocked folder');
  ok(c.chatFolder(s, { ...direct, universityId: 'uni-b' }, member, {}).status === 403, 'other university chat denied');
  ok(c.chatFolder(s, direct, { userId: 'u9', conversationId: 'c1' }, {}).status === 403, 'non member denied');
  ok(c.chatFolder({ signedIn: false }, direct, member, {}).status === 401, 'signed out 401');
  // 3. Sending: member only, block both ways, mute receiver-side only.
  ok(c.sendMessageDecision(s, direct, member, {}, { body: 'Hello' }).allowed, 'member sends');
  ok(!c.sendMessageDecision(s, direct, member, { blockedEitherWay: true }, { body: 'Hi' }).allowed, 'blocked direct cannot send');
  ok(c.sendMessageDecision(s, direct, member, { receiverMuted: true }, { body: 'Hi' }).notify === 'muted', 'mute silences notify only');
  ok(!c.sendMessageDecision(s, direct, { ...member, accepted: false }, {}, { body: 'Hi' }).allowed, 'request not accepted cannot reply');
  ok(!c.sendMessageDecision(s, direct, member, {}, { body: 'x'.repeat(c.MAX_MESSAGE_CHARS + 1) }).allowed, 'oversize message denied');
  ok(!c.sendMessageDecision(s, direct, member, {}, { body: '  ' }).allowed, 'empty message denied');
  ok(c.sendMessageDecision(s, direct, member, {}, { attachmentPath: 'uni-a/u1/c1/note.pdf' }).allowed, 'own university attachment');
  ok(!c.sendMessageDecision(s, direct, member, {}, { attachmentPath: 'uni-b/u1/c1/note.pdf' }).allowed, 'other university attachment denied');
  ok(!c.sendMessageDecision(s, direct, member, {}, { attachmentPath: 'uni-a/../c1/note.pdf' }).allowed, 'traversal attachment denied');
  // 4. Unread excludes own and blocked senders; marker only moves forward.
  const msgs = [
    { conversationId: 'c1', senderId: 'u2', createdAt: 10 },
    { conversationId: 'c1', senderId: 'u1', createdAt: 11 },
    { conversationId: 'c1', senderId: 'u3', createdAt: 12 },
    { conversationId: 'c1', senderId: 'u2', createdAt: 5 }];
  ok(c.unreadCount(s, { conversationId: 'c1', lastReadAt: 6 }, msgs, []).unread === 2, 'unread others after marker');
  ok(c.unreadCount(s, { conversationId: 'c1', lastReadAt: 6 }, msgs, ['u3']).unread === 1, 'unread excludes blocked sender');
  ok(c.advanceReadMarker({ lastReadAt: 10 }, 4, 12).lastReadAt === 10, 'marker never moves back');
  ok(c.advanceReadMarker({ lastReadAt: 10 }, 99, 12).lastReadAt === 12, 'marker capped at latest');
  // 5. Block mute report effects; self actions denied.
  ok(c.relationDecision(s, 'block', 'u2').effect === 'direct_chat_closed_both_ways', 'block closes direct both ways');
  ok(c.relationDecision(s, 'mute', 'u2').effect === 'notifications_silenced_for_actor_only', 'mute actor only');
  ok(c.relationDecision(s, 'report', 'u2').notifyTarget === false, 'report never notifies target');
  ok(!c.relationDecision(s, 'block', 'u1').allowed, 'self block denied');
  // 6. My university feed: own active university rows only.
  const feed = c.myUniversityFeed(s, [
    { id: 'p1', scope: 'university', universityId: 'uni-a', status: 'active', format: 'Signals', body: 'A' },
    { id: 'p2', scope: 'university', universityId: 'uni-b', status: 'active', format: 'Signals', body: 'B' },
    { id: 'p3', scope: 'global', universityId: null, status: 'active', format: 'Signals', body: 'G' },
    { id: 'p4', scope: 'university', universityId: 'uni-a', status: 'hidden', format: 'Signals', body: 'H' }]);
  ok(feed.posts.length === 1 && feed.posts[0].id === 'p1', 'my university active only');
  // 7. Post creation: Global never in a university row, course files blocked.
  const globalPost = c.createPostDecision(s, { scope: 'global', format: 'Signals', body: 'Hello world' });
  ok(globalPost.allowed && globalPost.row.universityId === null && globalPost.row.scope === 'global', 'global row has no university');
  ok(!c.createPostDecision(s, { scope: 'global', format: 'Signals', kind: 'file', body: 'Notes' }).allowed, 'global file kind blocked');
  ok(!c.createPostDecision(s, { scope: 'global', format: 'Signals', body: 'Notes', courseFileId: 'f1' }).allowed, 'global course file blocked');
  ok(!c.createPostDecision(s, { scope: 'global', format: 'Pulse', body: 'Notes', attachmentPath: 'uni-a/u1/x.pdf' }).allowed, 'global attachment blocked');
  const uniPost = c.createPostDecision(s, { scope: 'university', format: 'Sparks', body: 'Clip' });
  ok(uniPost.allowed && uniPost.row.universityId === 'uni-a', 'university post session university');
  ok(!c.createPostDecision(s, { scope: 'university', universityId: 'uni-b', format: 'Waves', body: 'Long' }).allowed, 'client other university denied');
  ok(!c.createPostDecision(s, { scope: 'university', format: 'Echo' + 'es', body: 'Old name' }).allowed, 'retired format name denied');
  ok(c.FORMATS.join(',') === 'Pulse,Sparks,Waves,Signals', 'permanent format names');
  // 8. Comments follow post scope.
  ok(c.commentDecision(s, { id: 'p1', scope: 'university', universityId: 'uni-a', status: 'active' }, { body: 'Nice' }).allowed, 'own university comment');
  ok(!c.commentDecision(s, { id: 'p2', scope: 'university', universityId: 'uni-b', status: 'active' }, { body: 'Nice' }).allowed, 'other university comment denied');
  ok(!c.commentDecision(s, { id: 'p3', scope: 'global', universityId: null, status: 'active' }, { body: 'File', courseFileId: 'f1' }).allowed, 'global comment course file blocked');
  // 9. Report intake: dedup, queues, self report denied.
  const report = c.reportIntake(s, { targetType: 'post', targetId: 'p9', targetAuthorId: 'u2', reason: 'harassment' }, []);
  ok(report.status === 201 && report.case.queue === 'university' && report.case.universityId === 'uni-a', 'university report queue');
  const dup = c.reportIntake(s, { targetType: 'post', targetId: 'p9', targetAuthorId: 'u2', reason: 'spam' },
    [{ reporterId: 'u1', targetType: 'post', targetId: 'p9', status: 'open' }]);
  ok(dup.duplicate === true && dup.created === false, 'duplicate open report deduped');
  const globalReport = c.reportIntake(s, { scope: 'global', targetType: 'post', targetId: 'g1', targetAuthorId: 'u2', reason: 'spam' }, []);
  ok(globalReport.case.queue === 'platform' && globalReport.case.universityId === null, 'global report platform queue');
  ok(c.reportIntake(s, { targetType: 'post', targetId: 'p1', targetAuthorId: 'u1', reason: 'spam' }, []).status === 400, 'self report denied');
  ok(c.reportIntake(s, { targetType: 'post', targetId: 'p1', targetAuthorId: 'u2', reason: 'dislike' }, []).status === 400, 'unknown reason denied');
  // 10. Queue severity order, moderator action gates, one appeal.
  const queue = c.moderationQueue([
    { id: 'q1', reason: 'spam', status: 'open', createdAt: 1 },
    { id: 'q2', reason: 'personal_information', status: 'open', createdAt: 9 },
    { id: 'q3', reason: 'harassment', status: 'reviewing', createdAt: 2 },
    { id: 'q4', reason: 'harassment', status: 'resolved', createdAt: 1 }]);
  ok(queue.join(',') === 'q2,q3,q1', 'severity then oldest queue order');
  const mod = { signedIn: true, userId: 'm1', universityId: 'uni-a', role: 'moderator', mfa: true };
  const modCase = { id: 'q3', queue: 'university', universityId: 'uni-a', reporterId: 'u9', targetAuthorId: 'u2' };
  ok(c.moderationAction(mod, modCase, 'hide').allowed, 'moderator with MFA hides');
  ok(!c.moderationAction({ ...mod, mfa: false }, modCase, 'hide').allowed, 'moderator without MFA denied');
  ok(!c.moderationAction({ ...mod, role: 'student' }, modCase, 'hide').allowed, 'student cannot moderate');
  ok(!c.moderationAction(mod, { ...modCase, targetAuthorId: 'm1' }, 'hide').allowed, 'own content conflict denied');
  ok(!c.moderationAction(mod, { ...modCase, universityId: 'uni-b' }, 'hide').allowed, 'other university queue denied');
  const appeal = c.appealDecision({ signedIn: true, userId: 'u2', universityId: 'uni-a' }, modCase, { action: 'hide', decidedBy: 'm1' });
  ok(appeal.allowed && appeal.appeal.excludeReviewerId === 'm1', 'author appeal excludes first reviewer');
  ok(!c.appealDecision({ signedIn: true, userId: 'u2', universityId: 'uni-a' }, { ...modCase, appealUsed: true }, { action: 'hide', decidedBy: 'm1' }).allowed, 'second appeal denied');
  // 11. Browser client community and messaging calls zero network while off,
  // including comment, reaction and conversation sub-calls.
  let fetches = 0;
  const sandbox = { sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    location: { origin: 'https://example.test' }, fetch: async () => { fetches++; throw new Error('network'); },
    CustomEvent: class {}, crypto: require('crypto').webcrypto, URL, URLSearchParams, Blob, FormData, File: class {} };
  sandbox.window = sandbox;
  sandbox.window.UniBuddy_CONFIG = { enableExperimentalBackend: false, supabaseUrl: '', supabaseAnonKey: '', features: { unichat: false, universe: false } };
  sandbox.window.dispatchEvent = () => {};
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync('assets/backend-client.js', 'utf8'), sandbox);
  const api = sandbox.window.UniBuddy_API;
  const uuid = '123e4567-e89b-42d3-a456-426614174000';
  for (const call of [() => api.community.listPosts(uuid),
                      () => api.community.createPost({ universityId: uuid, body: 'Hi' }),
                      () => api.community.comment({ universityId: uuid, postId: uuid, body: 'Hi' }),
                      () => api.community.listComments(uuid, [uuid]),
                      () => api.community.listReactions(uuid, [uuid]),
                      () => api.community.toggleReaction({ universityId: uuid, postId: uuid }),
                      () => api.messaging.listConversations(uuid),
                      () => api.messaging.createConversation({ universityId: uuid, participants: [uuid] }),
                      () => api.messaging.listMembers(uuid, uuid),
                      () => api.messaging.listMessages(uuid, uuid),
                      () => api.messaging.sendMessage({ universityId: uuid, conversationId: uuid, body: 'Hi' })]) {
    let threw = false; try { await call(); } catch { threw = true; } ok(threw, 'community call blocked while off');
  }
  ok(fetches === 0, 'zero network while off');
  console.log(`community-contracts: ${n}/${n} checks passed`);
})().catch(e => { console.error(e); process.exit(1); });
