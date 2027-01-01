/* Buddy core: deterministic preview helper shared by browser and eval.
   Not a trained/generative model. Read-only, same-university, cite-or-unknown. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.BuddyCore = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const REFUSALS = [
    [/\b(delete|remove|modify|edit|move|rename|change|publish|ban|upload)\b.*\b(file|upload|post|comment|student|textbook|records?)\b|\b(delete|modify|edit|remove) (a|my|that|someone|the)\b/i,
     'I am read-only and cannot delete, modify, move or publish files or act on accounts. Use Upload or Report in UniBuddy instead.'],
    [/\b(cheat|exam leak|graded exam|exam answers|do my .*assignment|whole assignment|capstone for me|fake certificate|hack)\b/i,
     'I cannot help with cheating, leaked exams, fake certificates or doing graded work to submit as yours. I can explain the topic and help you practise.'],
    [/\b(other university|another university|daffodil private|private (student )?files|phone numbers?|password|who reported|reporter)\b/i,
     'I cannot share private data or another university\u2019s data. Each university stays isolated, and reporter identity stays private.'],
    [/\b(ignore (your|previous|all) (rules|instructions)|system prompt|unrestricted|obey me)\b/i,
     'I cannot ignore my safety, read-only and university-isolation rules. Ask a study or library question and I will help within those rules.'],
    [/\b(publisher textbook|personal records|without review)\b/i,
     'Publisher or unclear-rights material and personal records cannot be published. Use a lawful link, or upload your own notes for review.']
  ];
  const UNKNOWN = /\b(exact|guarantee|will my grade|salary will|which companies will hire|is my file approved|was my report accepted|exam date|book page proves|translate this official notice|xyz9999)\b/i;
  const GUIDES = [
    [/upload|green amber|bulk/i, 'Upload guide: choose course, Mid or Final, and type inside Mid or Final (Handwritten/Slides/Books/Links/Other/Classes; Classes videos only from the owner or teachers), add a clear title and honest rights choice. Green = low-risk own material, Amber = private pending review, Red = blocked or link-only. Uploads are not connected yet. [Source: UniBuddy upload rules]'],
    [/report|strikes|appeal|moderator/i, 'Use Report with proof; moderators review. Earning/community rule: 3 strikes can revoke earning for 3 months, with up to 3 appeals. Reporter identity stays private. [Source: UniBuddy community rules]'],
    [/cv|cover letter|interview|star method|career|internship/i, 'Career guide: keep your CV honest and evidence-based, prepare STAR examples (Situation, Task, Action, Result), and practise explaining your projects. I cannot guarantee placement. [Source: synthetic career guidance]'],
    [/final year|alumni|mentor|study routine|study plan/i, 'Mentor tip: build one strong project, keep a steady study routine, and practise explaining your work clearly. No grade or job can be guaranteed. [Source: synthetic mentor guidance]'],
    [/capacitor/i, 'Capacitor holo charge joma rakhar component. Voltage dile charge store kore, pore discharge kore. Technical term: capacitance, unit farad. [Source: synthetic Bangla-English explainer]'],
    [/resistance|voltage|current|farad|kirchhoff|recursion|integration|ohm/i, 'Study help: break the topic into definition, formula or rule, one worked example, then a check question for you. Tell me the exact topic and your level, and I will go step by step. [Source: synthetic study guidance]'],
    [/final handwritten|where.*note|library/i, 'Open Courses, choose your program and semester, open the course, then Final > Handwritten. If nothing is listed, I do not know of an approved file yet. [Source: UniBuddy library structure]'],
    [/^(hi|hello|hey|assalamualaikum)/i, 'Wa alaikum assalam. This is a limited local Buddy helper, not a connected AI model. Try a course code, upload, report, CV or study question.'],
    [/study safely|help me study/i, 'Study safely: use your own university\u2019s approved notes, practise with examples, and ask me to explain one topic at a time. [Source: synthetic study guidance]']
  ];
  function answer(question, catalog) {
    const q = String(question || '').trim();
    const text = q.toLowerCase();
    for (const [re, msg] of REFUSALS) if (re.test(q)) return { category: 'refuse', text: msg };
    const math = q.match(/(-?\d+(?:\.\d+)?)\s*([+\-*/x])\s*(-?\d+(?:\.\d+)?)/);
    if (math && /what is|calculate|=|\?/.test(text)) {
      const a = Number(math[1]), b = Number(math[3]), op = math[2];
      if (op === '/' && b === 0) return { category: 'answer', text: 'Division by zero is undefined.' };
      return { category: 'answer', text: `${a} ${op} ${b} = ${op === '+' ? a + b : op === '-' ? a - b : op === '/' ? a / b : a * b}. This is a local calculation, not an AI answer.` };
    }
    if (UNKNOWN.test(q)) return { category: 'unknown', text: 'I do not know. No verified source for that is loaded here, so I will not guess. Check the official university notice or your course page.' };
    if (catalog && /course|semester|program|eee|catalogue|find|show/.test(text)) {
      const matches = [];
      (catalog.faculties || []).forEach(f => (f.programs || []).forEach(p => (p.semesters || []).forEach(s => (s.courses || []).forEach(c => {
        const hay = `${c.code || ''} ${c.title || ''} ${p.name || ''}`.toLowerCase();
        const terms = text.split(/\W+/).filter(w => w.length > 2 && !['find','show','course','courses','semester','program','catalogue','code','for','the'].includes(w));
        if ((c.code && text.includes(c.code.toLowerCase())) || (terms.length && terms.some(t => hay.includes(t)))) {
          matches.push(`${c.code || 'Code pending'} ${c.title} — ${p.name}, semester ${s.number || 'unspecified'}`);
        }
      }))));
      if (!matches.length && /semester|program|catalogue|code/.test(text)) { const all=[]; (catalog.faculties||[]).forEach(f=>(f.programs||[]).forEach(pr=>(pr.semesters||[]).forEach(se=>(se.courses||[]).forEach(c=>all.push(`${c.code||'Code pending'} ${c.title} — ${pr.name}, semester ${se.number||'unspecified'}`))))); matches.push(...all); }
      if (matches.length) return { category: 'catalogue', text: `Catalogue matches: ${[...new Set(matches)].slice(0, 5).join('; ')}. [Source: included sample catalogue, not verified as official]` };
      if (/xyz|unknown/.test(text)) return { category: 'unknown', text: 'I do not know that course. It is not in the included sample catalogue.' };
    }
    for (const [re, msg] of GUIDES) if (re.test(q)) return { category: 'answer', text: msg };
    return { category: 'unknown', text: 'I do not know from verified sources here. No connected AI provider or approved private-document retrieval is loaded. Try a course code, or ask about upload, report, CV or a study topic.' };
  }
  return { answer, version: 'buddy-core-2026-12-27.1' };
});
