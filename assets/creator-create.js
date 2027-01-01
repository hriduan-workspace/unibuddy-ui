/* UniBuddy creator creation pages uni68: announcement optional image, visibility rules, device-only drafts, autosave, nothing sent. */
(function () {
  var root = document.querySelector('[data-create-type]');
  if (!root) return;
  var type = root.getAttribute('data-create-type');
  var key = 'ub-create-draft-' + type;
  var fields = Array.prototype.slice.call(root.querySelectorAll('[data-draft]'));
  var checks = Array.prototype.slice.call(root.querySelectorAll('[data-check]'));
  var status = document.getElementById('uccStatus');
  var title = document.getElementById('uccTitle');
  function say(msg) { if (status) status.textContent = msg; }
  function fieldByLabel(name) {
    var found = null;
    fields.forEach(function (f) {
      var label = f.closest('.ucc-field');
      var span = label ? label.querySelector('span') : null;
      if (span && span.textContent.trim() === name) found = f;
    });
    return found;
  }
  function preview() {
    var t = document.getElementById('uccPreviewTitle');
    if (t && title) t.textContent = title.value.trim() || t.getAttribute('data-empty') || 'Your title';
    var meta = document.getElementById('uccPreviewMeta');
    var course = fieldByLabel('Course'), term = fieldByLabel('Term part'), vis = fieldByLabel('Visibility');
    if (meta) {
      var typeName = meta.textContent.split(' · ')[0];
      meta.textContent = typeName + (course && course.value.trim() ? ' · ' + course.value.trim() : '') +
        ' · ' + (term ? term.value : 'Mid') + ' · ' + (vis ? vis.value : 'University') + ' · Draft';
    }
    var help = document.querySelector('[data-visibility-help]');
    if (help && vis) help.textContent = {
      Public: 'Public can be seen beyond your university after publishing connects.',
      Private: 'Private is only for you.',
      Unlisted: 'Unlisted is reachable only with its link after publishing connects.',
      Scheduled: 'Scheduled uses the planned date below after publishing connects.',
      University: 'University keeps this inside your own university.'
    }[vis.value] || '';
    var desc = fieldByLabel('Description'), pd = document.getElementById('uccPreviewDesc');
    if (pd) pd.textContent = desc && desc.value.trim() ? desc.value.trim() :
      'Students will see the title, course, term part and description first. Make the first line useful.';
    var filled = fields.filter(function (f) { return f.value && f.value.trim(); }).length;
    var pct = fields.length ? Math.round(filled / fields.length * 100) : 0;
    var bar = document.getElementById('uccCompleteBar'), txt = document.getElementById('uccCompleteText');
    if (bar) bar.style.width = pct + '%';
    if (txt) txt.textContent = pct + '% complete · ' + filled + ' of ' + fields.length + ' fields filled';
  }
  var pt = document.getElementById('uccPreviewTitle');
  if (pt) pt.setAttribute('data-empty', pt.textContent);
  function progress() {
    var done = checks.filter(function (c) { return c.checked; }).length;
    var bar = document.getElementById('uccProgressBar');
    var txt = document.getElementById('uccProgressText');
    if (bar) bar.style.width = (checks.length ? Math.round(done / checks.length * 100) : 0) + '%';
    if (txt) txt.textContent = done + ' of ' + checks.length + ' ready';
  }
  try {
    var saved = JSON.parse(localStorage.getItem(key) || 'null');
    if (saved) {
      fields.forEach(function (f, i) { if (saved.values && saved.values[i] != null) f.value = saved.values[i]; if (f.tagName === 'SELECT' && f.selectedIndex < 0) f.value = f.hasAttribute('data-visibility') ? 'University' : f.options[0].value; });
      checks.forEach(function (c, i) { c.checked = !!(saved.checks && saved.checks[i]); });
      say('Draft restored from this device. Nothing was sent.');
    }
  } catch (e) { /* private mode: page still works without storage */ }
  var autosaveTimer = null;
  function autosave() {
    clearTimeout(autosaveTimer);
    autosaveTimer = setTimeout(function () {
      try {
        localStorage.setItem(key, JSON.stringify({
          values: fields.map(function (f) { return f.value; }),
          checks: checks.map(function (c) { return c.checked; })
        }));
        say('Autosaved on this device only. Nothing was sent or uploaded.');
      } catch (e) { /* storage unavailable: draft stays in the form */ }
    }, 800);
  }
  fields.forEach(function (f) {
    f.addEventListener('input', function () { preview(); autosave(); });
    f.addEventListener('change', function () { preview(); autosave(); });
  });
  checks.forEach(function (c) { c.addEventListener('change', function () { progress(); autosave(); }); });
  root.querySelectorAll('[data-file]').forEach(function (input) {
    input.addEventListener('change', function () {
      var note = input.parentElement.querySelector('[data-file-name]');
      if (note) note.textContent = input.files && input.files[0]
        ? 'Selected on this device: ' + input.files[0].name + ' (' + Math.max(1, Math.round(input.files[0].size / 1024)) + ' KB). Nothing uploads yet.'
        : 'Choose a file on this device. Nothing uploads yet.';
    });
  });
  var save = document.getElementById('uccSave');
  if (save) save.addEventListener('click', function () {
    try {
      localStorage.setItem(key, JSON.stringify({
        values: fields.map(function (f) { return f.value; }),
        checks: checks.map(function (c) { return c.checked; })
      }));
      say('Draft saved on this device only. Clearing browser data can remove it.');
    } catch (e) { say('This browser could not save the draft. Copy the summary instead.'); }
  });
  var clear = document.getElementById('uccClear');
  if (clear) clear.addEventListener('click', function () {
    try { localStorage.removeItem(key); } catch (e) {}
    fields.forEach(function (f) { if (f.tagName === 'SELECT') { var d = f.querySelector('option[selected]'); f.value = d ? d.value : f.options[0].value; } else f.value = ''; });
    checks.forEach(function (c) { c.checked = false; }); if (typeof postImages !== 'undefined' && postImages.length) { postImages.forEach(function (item) { URL.revokeObjectURL(item.url); }); postImages = []; renderImages('Draft and selected image cleared from this device.'); }
    preview(); progress(); say('Draft cleared from this device.');
  });
  var copy = document.getElementById('uccCopy');
  if (copy) copy.addEventListener('click', function () {
    var lines = fields.map(function (f) {
      var label = f.closest('.ucc-field');
      var name = label ? label.querySelector('span').textContent : 'Field';
      return name + ': ' + (f.value || '');
    }).join('\n') + (postImages.length ? '\nAnnouncement image (optional): ' + postImages[0].file.name : '\nAnnouncement image (optional): none');
    function done() { say('Summary copied. Paste it anywhere you keep creator plans.'); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(lines).then(done, function () { say('Copy was blocked by the browser. Select the text manually.'); });
    } else say('Copy is not available in this browser.');
  });
  var publish = document.getElementById('uccPublish');
  if (publish) publish.addEventListener('click', function () {
    say('Publishing is not connected yet. Nothing was sent or uploaded.');
  });
  var templates = {
    'create-video': 'Opening: what students will learn.\nKey idea: explain with one example.\nPractice: one short question.\nRecap: three points to remember.',
    'create-notes': 'Topic 1: key definitions.\nTopic 2: worked examples.\nFormulas to remember:\nCommon mistakes:',
    'create-slides': 'Slide 1: Title and goal\nSlide 2: Key idea\nSlide 3: Example\nSlide 4: Practice\nSlide 5: References',
    'create-books': 'Start with chapters: \nRead for concepts: \nRead for practice problems: \nEdition note:',
    'create-links': 'Core reading:\nPractice:\nVideo help:\nOfficial source:',
    'create-announcement': 'What is happening:\nWho should join:\nDate, time and place:\nNext step:'
  };
  var templateBtn = document.getElementById('uccTemplate');
  if (templateBtn) templateBtn.addEventListener('click', function () {
    var desc = fieldByLabel('Description');
    if (desc && !desc.value.trim()) { desc.value = templates[type] || ''; preview(); autosave(); say('Starter template added to the description. Edit it in your own words.'); }
    else say('Description already has text, so the template was not added.');
  });
  function summaryText() {
    return fields.map(function (f) {
      var label = f.closest('.ucc-field');
      var name = label ? label.querySelector('span').textContent : 'Field';
      return name + ': ' + (f.value || '');
    }).join('\n') + (postImages.length ? '\nAnnouncement image (optional): ' + postImages[0].file.name : '\nAnnouncement image (optional): none');
  }
  var download = document.getElementById('uccDownload');
  if (download) download.addEventListener('click', function () {
    var blob = new Blob([summaryText()], { type: 'text/plain' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = type + '-draft.txt';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    say('Summary downloaded from this device. Nothing was sent.');
  });
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault(); if (save) save.click();
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault(); if (publish) publish.click();
    }
  });

  var postImages = [];
  var imageInput = document.getElementById('uccPostImages');
  var imageGrid = document.getElementById('uccImageGrid');
  var imageCount = document.getElementById('uccImageCount');
  var imageStatus = document.getElementById('uccImageStatus');
  var clearImages = document.getElementById('uccClearImages');
  var previewImages = document.getElementById('uccPreviewImages');
  function renderImages(message) {
    if (imageCount) imageCount.textContent = postImages.length ? '1 image selected' : 'No image selected';
    if (imageStatus) imageStatus.textContent = message || (postImages.length ? 'One optional image selected on this device. Nothing uploads yet.' : 'No image selected. This is optional.');
    if (clearImages) clearImages.hidden = !postImages.length;
    if (imageGrid) {
      imageGrid.textContent = '';
      postImages.forEach(function (item, index) {
        var figure = document.createElement('figure'); figure.className = 'ucc-image-item';
        var img = document.createElement('img'); img.src = item.url; img.alt = 'Selected announcement image: ' + item.file.name;
        var caption = document.createElement('figcaption'); caption.textContent = item.file.name;
        var tools = document.createElement('div'); tools.className = 'ucc-image-tools';
        [['Remove image','Remove', false, function () { URL.revokeObjectURL(postImages[index].url); postImages.splice(index, 1); renderImages('Image removed. No image selected. This is optional.'); }]]
        .forEach(function (spec) {
          var button = document.createElement('button'); button.type = 'button'; button.textContent = spec[0]; button.disabled = spec[2];
          button.setAttribute('aria-label', spec[1] + ' image: ' + item.file.name);
          button.addEventListener('click', spec[3]); tools.appendChild(button);
        });
        figure.appendChild(img); figure.appendChild(caption); figure.appendChild(tools); imageGrid.appendChild(figure);
      });
    }
    if (previewImages) {
      previewImages.textContent = '';
      postImages.forEach(function (item, index) {
        var img = document.createElement('img'); img.src = item.url; img.alt = 'Announcement image preview';
        previewImages.appendChild(img);
      });
    }
  }
  if (imageInput) imageInput.addEventListener('change', function () {
    var chosen = Array.prototype.slice.call(imageInput.files || []);
    var images = chosen.filter(function (file) { return file.type.indexOf('image/') === 0; });
    if (!images.length) {
      renderImages(chosen.length ? 'That file is not an image. No image was added.' : undefined);
      imageInput.value = '';
      return;
    }
    postImages.forEach(function (item) { URL.revokeObjectURL(item.url); });
    postImages = [{ file: images[0], url: URL.createObjectURL(images[0]) }];
    renderImages('One optional image selected.' + (chosen.length > 1 ? ' Only the first image was kept because an announcement allows one image.' : '') + ' Nothing uploads yet.');
    imageInput.value = '';
  });
  if (clearImages) clearImages.addEventListener('click', function () {
    postImages.forEach(function (item) { URL.revokeObjectURL(item.url); });
    postImages = []; renderImages('Image removed. No image selected. This is optional.');
  });
  renderImages();
  preview(); progress();
})();
