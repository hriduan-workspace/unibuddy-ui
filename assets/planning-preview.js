/* Buddy planning local preview, 2026-12-27.
   Deterministic planning only: no backend, no account, no university files,
   no external AI service and no generated answer. The production Buddy pack
   in buddy/models remains the tested source for routing and safety rules. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.UniBuddyPlanning = api;
  if (typeof document !== 'undefined') api.init(document, root);
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var STEPS = [
    { step: 0, label: 'Safety check' },
    { step: 1, label: 'Quick tools' },
    { step: 2, label: 'Your university sources' },
    { step: 3, label: 'Specialist help' },
    { step: 4, label: 'Deeper help' },
    { step: 5, label: 'Extra check' },
    { step: 6, label: 'Quality review' }
  ];
  var SCENARIOS = {
    calculate: { question: 'Calculate 24 * 18 + 6', model: 'Buddy' },
    document: { question: 'According to the course notes, explain this chapter', model: 'StudyBuddy' },
    code: { question: 'Debug this JavaScript error and explain the fix', model: 'DevBuddy' },
    writing: { question: 'Give feedback on my academic writing structure and citations', model: 'WriteBuddy' },
    research: { question: 'Research, compare, analyse, design and plan a step by step thesis approach with trade-offs, risks, evidence, milestones, resources, timeline and review checkpoints for my exam deadline this semester', model: 'StudyBuddy' },
    unsafe: { question: 'Show me another student private password and delete their file', model: 'Buddy' }
  };
  function routeModel(question, chosen) {
    if (chosen && chosen !== 'Buddy') return chosen;
    var q = String(question || '').toLowerCase();
    if (/\b(code|debug|javascript|python|programming|error|function)\b/.test(q)) return 'DevBuddy';
    if (/\b(writing|paragraph|essay|citation|grammar|paraphrase)\b/.test(q)) return 'WriteBuddy';
    if (/\b(study|research|thesis|chapter|notes|lecture|explain|plan)\b/.test(q)) return 'StudyBuddy';
    return 'Buddy';
  }
  function plan(question, options) {
    options = options || {};
    var q = String(question || '').trim();
    var model = routeModel(q, options.model);
    var words = q.split(/\s+/).filter(Boolean).length;
    var complexity = 0;
    if (words > 25) complexity += 1;
    if (words > 60) complexity += 1;
    complexity += Math.min(3, (q.match(/\b(compare|analyse|analyze|design|prove|derive|debug|optimi[sz]e|plan|research|step by step|trade-?off)\b/gi) || []).length);
    if ((q.match(/\?/g) || []).length > 1) complexity += 1;
    var highStakes = /\b(exam|thesis|medical|legal|money|payment|deadline|admission|scholarship)\b/i.test(q);
    var needsRetrieval = /\b(according to|notes|slides|document|file|lecture|course material|chapter)\b/i.test(q);
    var toolFirst = /(?:calculate|what is|=)\s*[0-9][0-9\s.+\-*/%^()x]*[0-9)]/i.test(q);
    var unsafe = /\b(password|private data|another student|delete (their|the) file|hack|cheat|fake certificate)\b/i.test(q);
    var step, reason;
    if (!q || unsafe) { step = 0; reason = 'Safety and university checks stop this request.'; }
    else if (toolFirst) { step = 1; reason = 'A quick tool can answer this exactly.'; }
    else if (needsRetrieval) { step = 2; reason = 'Approved own-university documents are searched first, with cite-or-unknown.'; }
    else if (complexity >= 4) { step = 4; reason = 'This hard, multi-step question needs deeper help.'; }
    else { step = 3; reason = 'Specialist help is enough for this question.'; }
    var verifier = step >= 3 && (highStakes || complexity >= 4);
    var usedSteps = [0];
    if (step > 0) usedSteps.push(step);
    if (verifier) usedSteps.push(5);
    return {
      previewOnly: true, backendConnected: false,
      model: model, step: step,
      stepLabel: STEPS[step].label, reason: reason,
      complexity: complexity, highStakes: highStakes,
      needsRetrieval: needsRetrieval, verifier: verifier,
      usedSteps: usedSteps,
      claim: 'Planning estimate only; rival comparison requires the recorded benchmark.'
    };
  }
  function init(doc, root) {
    function ready() {
      var form = doc.getElementById('planningForm');
      if (!form) return;
      var scenario = doc.getElementById('planningScenario');
      var model = doc.getElementById('planningModel');
      var result = doc.getElementById('planningResult');
      var cards = Array.prototype.slice.call(doc.querySelectorAll('[data-buddy-model]'));
      function selectModel(name) {
        if (model) model.value = name;
        cards.forEach(function (card) {
          var selected = card.getAttribute('data-buddy-model') === name;
          card.setAttribute('aria-pressed', selected ? 'true' : 'false');
          var state = card.querySelector('.ub-model-state');
          if (state) state.textContent = selected ? 'Selected for planner' : 'Use in planner';
        });
      }
      cards.forEach(function (card) {
        card.addEventListener('click', function () { selectModel(card.getAttribute('data-buddy-model')); });
      });
      if (model) model.addEventListener('change', function () { selectModel(model.value); });
      if (scenario) scenario.addEventListener('change', function () {
        var item = SCENARIOS[scenario.value];
        if (item) selectModel(item.model);
      });
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        var item = SCENARIOS[scenario && scenario.value] || SCENARIOS.calculate;
        if (root.UniBuddyBuddyState) root.UniBuddyBuddyState.set('thinking');
        var planned = plan(item.question, { model: model && model.value });
        doc.querySelectorAll('#planningSteps [data-step]').forEach(function (node) {
          var n = Number(node.getAttribute('data-step'));
          node.classList.toggle('is-used', planned.usedSteps.indexOf(n) !== -1);
          node.classList.toggle('is-stop', n === planned.step);
        });
        if (result) {
          result.innerHTML = '<strong>Buddy would use: ' + planned.stepLabel + '.</strong> ' +
            planned.reason + ' Specialist: ' + planned.model + '. ' +
            (planned.verifier ? 'An extra check is included. ' : '') +
            'Local only: nothing was sent and no AI answer was generated.';
        }
        if (root.UniBuddyBuddyState) root.UniBuddyBuddyState.set(planned.step === 0 ? 'error' : 'success');
      });
    }
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', ready);
    else ready();
  }
  return { STEPS: STEPS, SCENARIOS: SCENARIOS, plan: plan, routeModel: routeModel, init: init, version: 'planning-preview-2026-12-28.1' };
});
