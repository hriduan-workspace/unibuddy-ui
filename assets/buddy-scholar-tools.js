/* UniBuddy Buddy UniScholar, 2026-12-28.
   Every Buddy model can call UniScholar and Citations as read-only
   tools. Public scholarly metadata only: no private or own-university
   files are sent to scholarly APIs, and own-university document answers
   stay isolated and cited separately. Answers cite a source or say the
   answer is unknown. Provenance, licence and retraction flags travel
   with every record. */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.UniBuddyScholarTools = api;
})(typeof window !== 'undefined' ? window : null, function () {
  'use strict';
  var MODELS = ['Buddy', 'DevBuddy', 'WriteBuddy', 'StudyBuddy', 'Super Buddy'];
  var CAPABILITIES = {
    Buddy: ['scholar.search', 'scholar.detail', 'cite.generate'],
    DevBuddy: ['scholar.search', 'scholar.detail', 'cite.generate'],
    WriteBuddy: ['scholar.search', 'scholar.detail', 'cite.generate'],
    StudyBuddy: ['scholar.search', 'scholar.detail', 'scholar.citedBy', 'scholar.related', 'cite.generate'],
    'Super Buddy': ['scholar.search', 'scholar.detail', 'scholar.citedBy', 'scholar.related', 'cite.generate']
  };
  var STYLES = ['APA 7', 'MLA 9', 'Chicago author-date', 'Harvard', 'IEEE', 'Vancouver', 'BibTeX', 'RIS'];

  function routeIntent(model, text) {
    var m = MODELS.indexOf(model) >= 0 ? model : 'Buddy';
    var t = String(text || '').toLowerCase();
    var tool = null;
    if (/\b(cite|citation|reference|bibliography|bibtex|apa|mla|ieee|harvard|vancouver)\b/.test(t)) tool = 'cite.generate';
    else if (/\b(cited by|citing|who cited)\b/.test(t)) tool = 'scholar.citedBy';
    else if (/\b(related|similar papers|more like)\b/.test(t)) tool = 'scholar.related';
    else if (/\b(papers?|journals?|articles?|research|study|studies|doi|literature|evidence|sources?)\b/.test(t)) tool = 'scholar.search';
    if (tool && CAPABILITIES[m].indexOf(tool) < 0) tool = 'scholar.search';
    return { model: m, tool: tool, readOnly: true, ownUniversityIsolated: true };
  }

  function normaliseWork(it, source, retrievedAt) {
    it = it || {};
    var doi = String(it.doi || it.DOI || '').replace(/^https?:\/\/doi\.org\//i, '');
    return {
      id: doi ? 'doi:' + doi.toLowerCase() : String(it.id || ''),
      title: Array.isArray(it.title) ? (it.title[0] || 'Untitled') : (it.title || 'Untitled'),
      authors: (it.authors || it.author || []).map(function (a) {
        return typeof a === 'string' ? a : [a.given, a.family].filter(Boolean).join(' ') || a.name || '';
      }).filter(Boolean),
      year: it.year || null,
      venue: it.venue || (Array.isArray(it['container-title']) ? it['container-title'][0] : '') || '',
      doi: doi,
      url: doi ? 'https://doi.org/' + doi : (it.url || ''),
      citations: it.citations != null ? it.citations : (it['is-referenced-by-count'] != null ? it['is-referenced-by-count'] : null),
      citationSource: source,
      licence: it.licence || it.license || '',
      abstractLicence: it.abstractLicence || '',
      integrityFlags: [].concat(it.integrityFlags || it.integrity || [], it.is_retracted ? ['retracted'] : []),
      version: it.version || '',
      source: source,
      retrievedAt: retrievedAt || new Date().toISOString().slice(0, 10)
    };
  }

  function formatAnswer(records, instruction) {
    var list = (records || []).filter(function (r) { return r && r.title; });
    if (!list.length) {
      return { status: 'unknown', text: 'Unknown. UniScholar found no matching source, so Buddy will not invent one.', citations: [] };
    }
    var lines = list.slice(0, 5).map(function (r, i) {
      var flags = r.integrityFlags && r.integrityFlags.length ? ' Integrity flag: ' + r.integrityFlags.join(', ') + '.' : '';
      var licence = r.licence ? ' Licence: ' + r.licence + '.' : '';
      return '[' + (i + 1) + '] ' + r.title + (r.authors.length ? ' — ' + r.authors.join(', ') : '') +
        (r.year ? ' (' + r.year + ')' : '') + (r.venue ? ', ' + r.venue : '') +
        '. Source: ' + r.source + ', retrieved ' + r.retrievedAt + '.' + licence + flags +
        (r.url ? ' ' + r.url : '');
    });
    return {
      status: 'cited',
      instruction: String(instruction || ''),
      text: lines.join('\n'),
      citations: list.slice(0, 5).map(function (r) { return { title: r.title, doi: r.doi, url: r.url, source: r.source }; })
    };
  }

  function citationFor(record, style) {
    var r = normaliseWork(record, (record && record.source) || 'UniScholar', record && record.retrievedAt);
    var s = STYLES.indexOf(style) >= 0 ? style : 'APA 7';
    var authors = r.authors.join(', ');
    var missing = [];
    if (!authors) missing.push('authors');
    if (!r.year) missing.push('year');
    if (!r.venue) missing.push('venue');
    var text;
    if (s === 'BibTeX') {
      var key = ((r.authors[0] || 'source').split(' ').pop() + (r.year || '')).toLowerCase().replace(/[^a-z0-9]/g, '');
      text = '@article{' + key + ',\n  title = {' + r.title + '},\n  author = {' + r.authors.join(' and ') +
        '},\n  journal = {' + r.venue + '},\n  year = {' + (r.year || '') + '},\n  doi = {' + r.doi + '}\n}';
    } else if (s === 'RIS') {
      text = ['TY  - JOUR', 'TI  - ' + r.title].concat(r.authors.map(function (a) { return 'AU  - ' + a; }),
        ['JO  - ' + r.venue, 'PY  - ' + (r.year || ''), 'DO  - ' + r.doi, 'ER  - ']).join('\n');
    } else if (s === 'IEEE') {
      text = authors + ', "' + r.title + '," ' + r.venue + ', ' + (r.year || 'n.d.') + (r.doi ? ', doi: ' + r.doi : '') + '.';
    } else if (s === 'MLA 9') {
      text = authors + '. "' + r.title + '." ' + r.venue + ', ' + (r.year || 'n.d.') + (r.doi ? ', doi:' + r.doi : '') + '.';
    } else {
      text = authors + ' (' + (r.year || 'n.d.') + '). ' + r.title + '. ' + r.venue + '.' + (r.doi ? ' https://doi.org/' + r.doi : '');
    }
    return { style: s, text: text, missingFields: missing, invented: false };
  }

  function createTools(deps) {
    deps = deps || {};
    var fetchJson = deps.fetchJson || function (url) {
      return fetch(url, { headers: { Accept: 'application/json' } }).then(function (r) {
        if (!r.ok) throw new Error('scholarly source unavailable: ' + r.status);
        return r.json();
      });
    };
    function crossrefWorks(query, extra) {
      var p = new URLSearchParams(Object.assign({ query: query, rows: '5' }, extra || {}));
      return fetchJson('https://api.crossref.org/works?' + p).then(function (d) {
        return ((d.message && d.message.items) || []).map(function (it) {
          var parts = ((it.published || it.created || {})['date-parts'] || [])[0] || [];
          return normaliseWork(Object.assign({}, it, { year: parts[0] || null }), 'Crossref');
        });
      });
    }
    return {
      capabilities: CAPABILITIES,
      routeIntent: routeIntent,
      search: function (model, query) {
        var route = routeIntent(model, 'paper ' + query);
        return crossrefWorks(String(query || '')).then(function (records) {
          return { route: route, records: records, answer: formatAnswer(records, query) };
        });
      },
      detail: function (doi) {
        var clean = String(doi || '').replace(/^https?:\/\/doi\.org\//i, '');
        return fetchJson('https://api.crossref.org/works/' + encodeURIComponent(clean)).then(function (d) {
          var it = d.message || {};
          var parts = ((it.published || it.created || {})['date-parts'] || [])[0] || [];
          var record = normaliseWork(Object.assign({}, it, { year: parts[0] || null }), 'Crossref');
          return { record: record, answer: formatAnswer([record], clean) };
        });
      },
      citedBy: function (openAlexId) {
        return fetchJson('https://api.openalex.org/works?filter=cites:' + encodeURIComponent(openAlexId) + '&per-page=5')
          .then(function (d) {
            var records = (d.results || []).map(function (it) {
              return normaliseWork({ id: it.id, title: it.title, year: it.publication_year,
                doi: it.doi, citations: it.cited_by_count, is_retracted: it.is_retracted }, 'OpenAlex');
            });
            return { records: records, answer: formatAnswer(records, 'cited by') };
          });
      },
      related: function (openAlexId) {
        return fetchJson('https://api.openalex.org/works/' + encodeURIComponent(openAlexId)).then(function (d) {
          var ids = (d.related_works || []).slice(0, 5);
          if (!ids.length) return { records: [], answer: formatAnswer([], 'related') };
          return fetchJson('https://api.openalex.org/works?filter=openalex_id:' +
            ids.map(function (x) { return String(x).split('/').pop(); }).join('|') + '&per-page=5').then(function (d2) {
            var records = (d2.results || []).map(function (it) {
              return normaliseWork({ id: it.id, title: it.title, year: it.publication_year, doi: it.doi,
                citations: it.cited_by_count, is_retracted: it.is_retracted }, 'OpenAlex');
            });
            return { records: records, answer: formatAnswer(records, 'related') };
          });
        });
      },
      cite: function (record, style) { return citationFor(record, style); }
    };
  }

  return { MODELS: MODELS, CAPABILITIES: CAPABILITIES, STYLES: STYLES,
    routeIntent: routeIntent, normaliseWork: normaliseWork,
    formatAnswer: formatAnswer, citationFor: citationFor, createTools: createTools };
});
