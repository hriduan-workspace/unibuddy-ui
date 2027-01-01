/* WriteBuddy Integrity Studio — UniBuddy own on-device engine.
   Design base points (licence-audited, see docs/integrity-studio.md):
   Harper (Apache-2.0) local grammar pattern, LanguageTool (LGPL) rule
   pattern, Dolos (MIT) fingerprint pattern, Sentence Transformers
   (Apache-2.0) semantic pattern, Desklib/SlopTotal (MIT) ensemble-signal
   pattern. No third-party code or model is shipped here; this is original
   UniBuddy code. Everything runs in the browser: no text is sent, stored
   or logged. Similarity is evidence, never proof. AI output is a signal,
   never a verdict. */
(function () {
  'use strict';
  var root = document.getElementById('ubIntegrityStudio');
  if (!root) return;
  var $ = function (id) { return document.getElementById(id); };
  var textEl = $('ubisText'), sourceEl = $('ubisSource'), outEl = $('ubisOut'),
      statusEl = $('ubisStatus'), modeEl = $('ubisMode');

  function words(t) { return (t.toLowerCase().match(/[a-z0-9']+/g) || []); }
  function sentences(t) {
    return t.replace(/\s+/g, ' ').match(/[^.!?]+[.!?]+["')\]]*|[^.!?]+$/g) || [];
  }
  function esc(s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }
  function setStatus(m) { statusEl.textContent = m; }
  function counts() {
    var w = words(textEl.value).length;
    $('ubisCount').textContent = w + ' words · stays on this device';
    return w;
  }
  textEl.addEventListener('input', counts); counts();

  /* ---------- grammar: local rule checks ---------- */
  var TYPOS = { teh:'the', recieve:'receive', seperate:'separate', occured:'occurred',
    adress:'address', enviroment:'environment', goverment:'government', knowlege:'knowledge',
    libary:'library', writting:'writing', grammer:'grammar', plagirism:'plagiarism',
    assigment:'assignment', refrence:'reference', citaton:'citation', reserach:'research',
    univeristy:'university', studnet:'student', lectrue:'lecture', experment:'experiment' };
  function grammar(t) {
    var issues = [], sents = sentences(t);
    var dbl = t.match(/\b(\w+)\s+\1\b/gi) || [];
    dbl.forEach(function (d) { issues.push(['Repeated word', '“' + d + '” appears twice in a row.']); });
    var an = t.match(/\ba\s+[aeiou]\w+/gi) || [];
    an.forEach(function (d) { issues.push(['Article', 'Use “an” before a vowel sound: “' + d + '”.']); });
    words(t).forEach(function (w) {
      if (TYPOS[w]) issues.push(['Spelling', '“' + w + '” is usually written “' + TYPOS[w] + '”.']);
    });
    if (/\s[,.!?;:]/.test(t)) issues.push(['Punctuation', 'Remove the space before punctuation marks.']);
    if (/[,.!?;:][A-Za-z]/.test(t)) issues.push(['Punctuation', 'Add a space after punctuation marks.']);
    sents.forEach(function (s, i) {
      var clean = s.trim(); if (!clean) return;
      if (/^[a-z]/.test(clean)) issues.push(['Capitalisation', 'Sentence ' + (i + 1) + ' should start with a capital letter.']);
      var n = words(clean).length;
      if (n > 32) issues.push(['Clarity', 'Sentence ' + (i + 1) + ' has ' + n + ' words. Split it for easier reading.']);
      if (/\b(is|are|was|were|be|been|being)\s+\w+(ed|en)\s+by\b/i.test(clean))
        issues.push(['Voice', 'Sentence ' + (i + 1) + ' looks passive. Name who did the action if you can.']);
      if (/\b(very|really|just|actually|basically)\b/i.test(clean))
        issues.push(['Style', 'Sentence ' + (i + 1) + ' has a filler word. Removing it usually strengthens the point.']);
    });
    if (/\btheir\s+(is|are|was|were)\b/i.test(t)) issues.push(['Confused word', '“Their” shows ownership. For existence, use “there”.']);
    if (/\bits\s+(a|an|the)\b/i.test(t)) issues.push(['Confused word', 'Check “its” (ownership) against “it’s” (it is).']);
    return issues;
  }

  /* ---------- paraphrase: integrity-preserving rewrite ---------- */
  var SYN = { use:'apply', uses:'applies', used:'applied', show:'demonstrate', shows:'demonstrates',
    get:'obtain', make:'create', big:'significant', important:'essential', help:'support',
    helps:'supports', need:'require', needs:'requires', many:'numerous', about:'regarding',
    start:'begin', end:'conclude', result:'outcome', results:'outcomes', study:'investigation',
    method:'approach', problem:'challenge', idea:'concept', part:'component', whole:'entire',
    fast:'rapid', hard:'difficult', easy:'straightforward', good:'effective', bad:'harmful',
    buy:'purchase', ask:'request', tell:'inform', give:'provide', take:'adopt', keep:'retain',
    find:'identify', found:'identified', think:'consider', believe:'hold', allow:'enable',
    allows:'enables', change:'modify', changes:'modifications', increase:'raise', decrease:'reduce' };
  var FORMAL = { "don't":'do not', "can't":'cannot', "won't":'will not', "it's":'it is',
    "isn't":'is not', "aren't":'are not', "didn't":'did not', "doesn't":'does not' };
  function lockedTokens(t) {
    return (t.match(/10\.\d{4,}\/\S+|\b\d[\d,.]*%|\b\d[\d,.]*\b|\[[0-9,\s–-]+\]|\([^)]*\d{4}[^)]*\)|\"[^\"]+\"/g) || []);
  }
  function paraphrase(t, mode) {
    var out = t.replace(/\b(\w+)\s+\1\b/gi, '$1');
    if (mode === 'formal' || mode === 'academic') {
      Object.keys(FORMAL).forEach(function (k) {
        out = out.replace(new RegExp(k.replace("'", "['’]"), 'gi'), FORMAL[k]);
      });
    }
    if (mode === 'shorter') {
      out = out.replace(/\b(very|really|just|actually|basically|in order to|due to the fact that|a large number of|in the event that)\b/gi,
        function (m) { return { 'in order to':'to', 'due to the fact that':'because',
          'a large number of':'many', 'in the event that':'if' }[m.toLowerCase()] || ''; })
        .replace(/\s{2,}/g, ' ').replace(/\s([,.!?;:])/g, '$1');
    }
    if (mode !== 'shorter') {
      out = out.replace(/[A-Za-z']+/g, function (w) {
        var low = w.toLowerCase(), rep = SYN[low];
        if (!rep) return w;
        if (mode === 'simple' && rep.length > w.length + 3) return w;
        return /^[A-Z]/.test(w) ? rep.charAt(0).toUpperCase() + rep.slice(1) : rep;
      });
    }
    if (mode === 'natural') {
      out = out.replace(/\b(utilize|utilise)\b/gi, 'use').replace(/\b(approximately)\b/gi, 'about')
               .replace(/\b(demonstrate)\b/gi, 'show').replace(/\b(commence)\b/gi, 'start');
    }
    return out.trim();
  }
  function overlap(a, b) {
    var A = {}, B = {}, inter = 0, total = 0;
    words(a).forEach(function (w) { A[w] = 1; });
    words(b).forEach(function (w) { B[w] = 1; });
    Object.keys(A).forEach(function (w) { total++; if (B[w]) inter++; });
    return total ? inter / total : 1;
  }

  /* ---------- similarity: winnowing fingerprints + cosine ---------- */
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  function fingerprints(t) {
    var w = words(t), grams = [], set = {}, i, j, min;
    for (i = 0; i + 5 <= w.length; i++) grams.push(hash(w.slice(i, i + 5).join(' ')));
    for (i = 0; i + 4 <= grams.length; i++) {
      min = grams[i];
      for (j = 1; j < 4; j++) if (grams[i + j] < min) min = grams[i + j];
      set[min] = 1;
    }
    if (!Object.keys(set).length) grams.forEach(function (g) { set[g] = 1; });
    return set;
  }
  function cosine(a, b) {
    var A = {}, B = {}, dot = 0, na = 0, nb = 0;
    words(a).forEach(function (w) { A[w] = (A[w] || 0) + 1; });
    words(b).forEach(function (w) { B[w] = (B[w] || 0) + 1; });
    Object.keys(A).forEach(function (w) { na += A[w] * A[w]; if (B[w]) dot += A[w] * B[w]; });
    Object.keys(B).forEach(function (w) { nb += B[w] * B[w]; });
    return na && nb ? dot / Math.sqrt(na * nb) : 0;
  }
  function similarity(t, src) {
    var fa = fingerprints(t), fb = fingerprints(src), inter = 0;
    Object.keys(fa).forEach(function (h) { if (fb[h]) inter++; });
    var jac = inter / Math.max(1, Object.keys(fa).length + Object.keys(fb).length - inter);
    var matched = sentences(t).filter(function (s) {
      var sw = words(s); if (sw.length < 6) return false;
      return cosine(s, src) > 0.55;
    }).map(function (s) { return s.trim(); });
    return { fingerprint: jac, cosine: cosine(t, src), matched: matched };
  }

  /* ---------- AI-writing signal: transparent heuristics ensemble ---------- */
  function aiSignal(t) {
    var sents = sentences(t).map(function (s) { return words(s).length; }).filter(Boolean);
    var w = words(t), uniq = {};
    w.forEach(function (x) { uniq[x] = 1; });
    var mean = sents.reduce(function (a, b) { return a + b; }, 0) / Math.max(1, sents.length);
    var variance = sents.reduce(function (a, b) { return a + Math.pow(b - mean, 2); }, 0) / Math.max(1, sents.length);
    var burst = mean ? Math.sqrt(variance) / mean : 0;
    var diversity = w.length ? Object.keys(uniq).length / w.length : 0;
    var generic = (t.match(/\b(in conclusion|furthermore|moreover|it is important to note|plays a crucial role|in today's world|delve|landscape|robust|seamless)\b/gi) || []).length;
    var score = 0;
    if (burst < 0.35) score += 30; else if (burst < 0.5) score += 15;
    if (diversity < 0.42) score += 25; else if (diversity < 0.52) score += 12;
    score += Math.min(30, generic * 10);
    if (mean > 22) score += 15; else if (mean > 18) score += 7;
    return { score: Math.min(100, score), burst: burst, diversity: diversity, generic: generic, mean: mean };
  }

  function card(title, bodyHtml) {
    return '<article class="ubis-card"><h3>' + esc(title) + '</h3>' + bodyHtml + '</article>';
  }
  function run(kind) {
    var t = textEl.value.trim(), n = counts();
    if (n < 5) { setStatus('Add at least a few sentences first. Nothing leaves this device.'); return; }
    var html = '';
    if (kind === 'grammar') {
      var iss = grammar(t);
      html = card('Grammar and clarity — ' + iss.length + ' suggestion' + (iss.length === 1 ? '' : 's'),
        iss.length ? '<ul>' + iss.slice(0, 30).map(function (i) {
          return '<li><strong>' + esc(i[0]) + ':</strong> ' + esc(i[1]) + '</li>'; }).join('') + '</ul>'
        : '<p>No rule issues found. A human read-through still matters.</p>');
      setStatus('Checked on this device. Suggestions only; you decide every change.');
    } else if (kind === 'paraphrase') {
      var mode = modeEl.value, out = paraphrase(t, mode);
      var locked = lockedTokens(t), missing = locked.filter(function (x) { return out.indexOf(x) === -1; });
      var keep = Math.round(overlap(t, out) * 100);
      html = card('Rewrite suggestion (' + mode + ')',
        '<p class="ubis-rewrite">' + esc(out) + '</p>' +
        '<p>Meaning check: ' + keep + '% of your key words kept. ' +
        (missing.length ? 'Warning: locked item missing — ' + esc(missing.join(', ')) + '. Do not use this version.'
                        : 'Numbers, citations and quotes preserved.') +
        '</p><p>Review every sentence. This improves your own writing; it is not for hiding copied work or evading a detector.</p>');
      setStatus('Rewrite created on this device. Nothing was sent anywhere.');
    } else if (kind === 'similarity') {
      var src = sourceEl.value.trim();
      if (words(src).length < 20) {
        html = card('Similarity needs a source',
          '<p>Paste the source text you want to compare against, at least 20 words. UniBuddy does not search the web or other students’ work from this page, and course files stay inside your university.</p>');
        setStatus('Add a source text to compare. Both texts stay on this device.');
      } else {
        var s = similarity(t, src);
        html = card('Similarity evidence',
          '<p>Fingerprint match: <strong>' + Math.round(s.fingerprint * 100) + '%</strong> · ' +
          'Word-pattern similarity: <strong>' + Math.round(s.cosine * 100) + '%</strong></p>' +
          (s.matched.length ? '<p>Sentences close to the source:</p><ul>' +
            s.matched.slice(0, 8).map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul>'
            : '<p>No sentence is close to the source by these measures.</p>') +
          '<p>Similarity is evidence to review, never automatic proof of plagiarism. Quotations, references and common phrases need human judgement.</p>');
        setStatus('Compared on this device against the source you pasted.');
      }
    } else if (kind === 'signal') {
      if (n < 80) {
        html = card('Too short for a fair signal',
          '<p>Add at least 80 words. Short text gives unreliable signals and unfair results.</p>');
        setStatus('Signal needs 80 or more words.');
      } else {
        var a = aiSignal(t);
        var band = a.score < 35 ? 'Low' : a.score < 65 ? 'Mixed' : 'High';
        html = card('AI-writing signal: ' + band,
          '<p>Signal strength ' + a.score + '/100 from transparent checks: sentence-length variation ' +
          a.burst.toFixed(2) + ', word variety ' + Math.round(a.diversity * 100) +
          '%, generic academic phrases ' + a.generic + ', average sentence ' + Math.round(a.mean) + ' words.</p>' +
          '<p><strong>This is not proof.</strong> Formal writing by non-native English writers is often flagged unfairly. ' +
          'No grade, strike or misconduct record should ever come from a signal alone. Draft history, citations and your own explanation matter more.</p>');
        setStatus('Signal calculated on this device. Private to you; nothing stored.');
      }
    }
    outEl.innerHTML = html;
    outEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  root.querySelectorAll('[data-ubis-run]').forEach(function (b) {
    b.addEventListener('click', function () { run(b.getAttribute('data-ubis-run')); });
  });
  $('ubisClear').addEventListener('click', function () {
    textEl.value = ''; sourceEl.value = ''; outEl.innerHTML = ''; counts();
    setStatus('Cleared. Nothing was stored or sent.');
  });
  $('ubisSample').addEventListener('click', function () {
    textEl.value = 'The the results shows that students who revise in short sessions remember more. ' +
      'In 2025, a class survey of 214 students found that spaced revision improved quiz scores by 18% [4]. ' +
      'Furthermore, it is important to note that feedback was given by the teacher after every session. ' +
      'This study uses a simple method to help students plan revision before the final exam. ' +
      'Teachers can use the same routine in class by ending each lesson with three recall questions. ' +
      'Students then write short answers from memory before checking their notes, which strengthens long term retention and confidence.';
    sourceEl.value = 'Students who revise in short sessions remember more over time. ' +
      'A survey found that spaced revision improved quiz scores for many learners. ' +
      'Feedback after every session helps students correct mistakes early.';
    counts(); setStatus('Sample loaded. Try each check; everything stays on this device.');
  });
})();
