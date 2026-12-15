/* Course player: navigation, lessons, knowledge checks, quizzes, assignments, grades, certificate. */
(function () {
  "use strict";
  var CFG = window.COURSE_CONFIG;
  var C = window.COURSE;
  var CAP = C.capstone, EXAM = C.exam;
  var params = new URLSearchParams(location.search);
  var REVIEWER = !!CFG.reviewer;   // reviewer / presenter edition: everything unlocked, answers shown, no real certificates
  var SAMPLE = !!CFG.sample;       // free sample edition: first modules open, the rest shown as previews
  var WEBSITE = !!CFG.website;     // website edition: progress saves to the member account; the Academy issues certificates
  var RECERT = !!CFG.recert;       // recertification refresher: current ID checked on entry, new ID issued on passing
  var REVIEW = REVIEWER || params.get("review") === "1" || !CFG.lockSequence;
  var OPEN = REVIEW || SAMPLE;     // lessons, quizzes and assignments open in any order
  // AI coach (js/coach.js), website edition only: written answers are reviewed within 24 hours, and the
  // capstone must be approved by the coach before the certification exam opens.
  var COACH_ON = WEBSITE && !REVIEWER && !!(window.COACH && window.COACH.on());
  var CAP_REVIEW = COACH_ON && !RECERT;

  // ---------- data ----------
  var built = {};
  C.modules.forEach(function (m) { built[m.id] = m; });
  var MODULES = C.outline.map(function (o) { return built[o.id] ? Object.assign({ built: true }, built[o.id]) : Object.assign({ built: false }, o, (C.preview || {})[o.id] ? { preview: true } : {}, (C.preview || {})[o.id]); });
  var LESSONS = [];
  MODULES.forEach(function (m) { if (m.built) m.lessons.forEach(function (l, i) { l.module = m; l.index = i; LESSONS.push(l); }); });
  function mod(id) { return MODULES.filter(function (m) { return m.id === id; })[0]; }
  function lesson(id) { return LESSONS.filter(function (l) { return l.id === id; })[0]; }
  // Trainer's Field Guide: entries ship with each module (m.guide) and are gathered here.
  var GUIDE = [];
  MODULES.forEach(function (m) { if (m.built && m.guide) m.guide.forEach(function (g) { g.module = m; GUIDE.push(g); }); });

  // ---------- state ----------
  SCORM.init();
  var S = SCORM.load(CFG.storageKey) || {};
  S.v = 1; S.p = S.p || {}; S.l = S.l || {}; S.q = S.q || {}; S.s = S.s || {}; S.n = S.n || {}; S.sa = S.sa || null; S.cert = S.cert || null; S.c = S.c || null; S.x = S.x || null; S.k = S.k || {};
  if (!S.name) S.name = SCORM.learnerName() || "";
  function save() {
    if (WEBSITE) { try { S._grade = grades().courseGrade; S._pct = overallProgress(); } catch (e) {} }   // summary columns for the Academy's progress list
    SCORM.save(CFG.storageKey, S); report();
  }

  // ---------- labels (the refresher reuses the player with its own names) ----------
  var NMOD = C.outline.length, EXAMQ = Object.keys(EXAM.draw).reduce(function (a, k) { return a + EXAM.draw[k]; }, 0), NDOM = Object.keys(EXAM.draw).length;
  var NUMW = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
  function allModsText() { return "all " + (NUMW[NMOD] || NMOD) + " modules"; }
  function examScope() { return "all " + (NUMW[NDOM] || NDOM) + (RECERT ? " refresher modules" : " core modules"); }

  // ---------- helpers ----------
  var $app = document.getElementById("app");
  var $nav = document.getElementById("sidenav");
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function mins(n) { return n >= 60 ? (Math.floor(n / 60) + " hr" + (n % 60 ? " " + (n % 60) + " min" : "")) : n + " min"; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function go(h) { location.hash = h; }
  function letter(i) { return "ABCDEFG".charAt(i); }
  // ---------- free sample ----------
  function ctaHtml(lead) {
    return '<div class="panel cta"><h2>' + esc(lead || "Unlock the full program") + '</h2><p>The full ' + esc(CFG.programName) + ' includes all nine modules, the capstone practicum, the certification exam and a certificate with a verifiable certification ID.</p>' +
      (CFG.fullCourseUrl ? '<a class="btn" href="' + esc(CFG.fullCourseUrl) + '" target="_top" rel="noopener">Get the full course</a>' : '<p class="muted">Contact the ' + esc(CFG.orgName) + ' to enroll.</p>') + '</div>';
  }
  function sampleDone() { return MODULES.filter(function (m) { return m.built; }).every(moduleDone); }
  // ---------- reviewer edition: answer keys ----------
  function keyNote(q, lt) { return '<p class="key-note"><b>Answer: ' + lt + '.</b> ' + esc(q.explain) + '</p>'; }
  function answerKey(list, start) {
    return '<ol class="answer-key" start="' + (start || 1) + '">' + list.map(function (q) {
      return '<li><p class="ak-q">' + esc(q.q) + '</p><ol class="ak-opts" type="A">' + q.options.map(function (o, i) { return '<li' + (i === q.answer ? ' class="key-opt"' : "") + '>' + esc(o) + (i === q.answer ? ' <b class="ak-mark">Correct</b>' : "") + '</li>'; }).join("") + '</ol>' + keyNote(q, letter(q.answer)) + '</li>';
    }).join("") + '</ol>';
  }

  // A lesson added after launch (l.added) counts as done for learners who had already taken that module's quiz.
  function lessonDone(l) { return !!(S.l[l.id] && S.l[l.id].d) || (!!l.added && !!S.q[l.module.id]); }
  function lessonsDone(m) { return m.built && m.lessons.every(lessonDone); }
  function quizPassed(m) { return !m.quiz || (S.q[m.id] && S.q[m.id].b >= CFG.passMark); }
  function asgDone(m) { return !m.assignment || !!S.s[m.id]; }
  // Scenario practice: ungraded, must be answered before the module quiz. A quiz record from before scenario practice existed counts as done.
  function scenDone(m) { return !m.scenarios || !!S.p[m.id] || !!S.q[m.id]; }
  function quizOpen(m) { return OPEN || (lessonsDone(m) && scenDone(m)); }
  function moduleDone(m) { return m.built && lessonsDone(m) && scenDone(m) && quizPassed(m) && asgDone(m); }
  function moduleUnlocked(m) {
    if (OPEN) return true;
    var i = MODULES.indexOf(m);
    return i === 0 || moduleDone(MODULES[i - 1]);
  }
  function lessonUnlocked(l) {
    if (OPEN) return true;
    if (!moduleUnlocked(l.module)) return false;
    return l.index === 0 || lessonDone(l.module.lessons[l.index - 1]);
  }
  function allModulesDone() { return MODULES.every(moduleDone); }
  function capUnlocked() { return REVIEW || allModulesDone(); }
  function capDone() { return !!S.c && (!CAP_REVIEW || !!S.c.ok); }
  function capInReview() { return CAP_REVIEW && !!S.c && !S.c.ok; }
  function examUnlocked() { return REVIEW || (allModulesDone() && capDone()); }
  function examPassed() { return !!(S.x && S.x.b >= CFG.passMark); }
  function moduleProgress(m) {
    if (!m.built) return 0;
    var total = m.lessons.length + (m.scenarios ? 1 : 0) + (m.quiz ? 1 : 0) + (m.assignment ? 1 : 0);
    var done = m.lessons.filter(lessonDone).length + (m.scenarios && scenDone(m) ? 1 : 0) + (m.quiz && quizPassed(m) ? 1 : 0) + (m.assignment && asgDone(m) ? 1 : 0);
    return Math.round(100 * done / total);
  }
  function overallProgress() {
    var total = 0, done = 0;
    MODULES.forEach(function (m) {
      var n = m.built ? m.lessons.length + (m.scenarios ? 1 : 0) + (m.quiz ? 1 : 0) + (m.assignment ? 1 : 0) : (m.lessons ? m.lessons.length + 2 : 4);
      total += n; done += m.built ? Math.round(n * moduleProgress(m) / 100) : 0;
    });
    total += 2; // capstone + exam
    done += (capDone() ? 1 : 0) + (examPassed() ? 1 : 0);
    return Math.round(100 * done / total);
  }
  function grades() {
    var qs = MODULES.filter(function (m) { return m.built && m.quiz; });
    var qTaken = qs.filter(function (m) { return S.q[m.id]; });
    var quizAvg = qTaken.length ? Math.round(qTaken.reduce(function (a, m) { return a + S.q[m.id].b; }, 0) / qTaken.length) : null;
    var as = MODULES.filter(function (m) { return m.built && m.assignment; });
    var aDone = as.filter(function (m) { return S.s[m.id]; });
    var asgPct = aDone.length ? 100 : null;
    var examBest = S.x ? S.x.b : null;
    // Components not yet completed are left out, so the grade reflects work done so far.
    var capPct = capDone() ? 100 : null;
    var w = CFG.weights, parts = [[quizAvg, w.quiz], [asgPct, w.assignment], [capPct, w.capstone], [examBest, w.exam]], num = 0, den = 0;
    parts.forEach(function (x) { if (x[0] != null) { num += x[0] * x[1]; den += x[1]; } });
    var courseGrade = den ? Math.round(num / den) : null;
    return { quizAvg: quizAvg, asgPct: asgPct, quizTaken: qTaken.length, quizTotal: qs.length, asgDone: aDone.length, asgTotal: as.length, examBest: examBest, courseGrade: courseGrade };
  }
  function report() {
    var g = grades();
    if (g.examBest != null && g.courseGrade != null) SCORM.setScore(g.courseGrade);
    else if (g.quizAvg != null) SCORM.setScore(g.quizAvg);
    SCORM.setProgress(overallProgress() / 100);
    // Report the course as passed to the LMS as soon as every course-scored requirement is met.
    if (allModulesDone() && capDone() && examPassed() && g.courseGrade >= CFG.passMark && !S._done) { S._done = 1; SCORM.complete(true); }
  }

  // ---------- sidebar ----------
  function renderNav(activeModule, activeLesson) {
    var h = '<div class="nav-progress"><div class="bar"><span style="width:' + overallProgress() + '%"></span></div><small>' + overallProgress() + '% of program complete</small></div><ul class="nav-mods">';
    h += '<li><a href="#/" class="' + (!activeModule ? "on" : "") + '">Dashboard</a></li>';
    MODULES.forEach(function (m) {
      var unlocked = (m.built && moduleUnlocked(m)) || (SAMPLE && m.preview);
      var cls = (activeModule === m.id ? "on " : "") + (moduleDone(m) ? "done " : "") + (!unlocked ? "locked" : "");
      h += '<li class="' + cls + '">';
      h += unlocked ? '<a href="#/module/' + m.id + '">' : '<span class="nav-dis">';
      h += '<b>' + m.number + '</b> ' + esc(m.title) + (m.built ? "" : (m.preview ? ' <em>Full course</em>' : ' <em>Coming soon</em>'));
      h += unlocked ? '</a>' : '</span>';
      if (activeModule === m.id && m.built) {
        h += '<ul class="nav-lessons">';
        m.lessons.forEach(function (l) {
          var u = lessonUnlocked(l);
          h += '<li class="' + (activeLesson === l.id ? "on " : "") + (lessonDone(l) ? "done " : "") + (u ? "" : "locked") + '">' + (u ? '<a href="#/lesson/' + l.id + '">' : "<span>") + m.number + "." + (l.index + 1) + " " + esc(l.title) + (u ? "</a>" : "</span>") + "</li>";
        });
        if (m.scenarios) h += '<li class="' + (activeLesson === "scen" ? "on " : "") + (scenDone(m) ? "done " : "") + (lessonsDone(m) || OPEN ? "" : "locked") + '">' + (lessonsDone(m) || OPEN ? '<a href="#/scenarios/' + m.id + '">Scenario practice</a>' : "<span>Scenario practice</span>") + "</li>";
        if (m.quiz) h += '<li class="' + (activeLesson === "quiz" ? "on " : "") + (quizPassed(m) ? "done " : "") + (quizOpen(m) ? "" : "locked") + '">' + (quizOpen(m) ? '<a href="#/quiz/' + m.id + '">Module quiz</a>' : "<span>Module quiz</span>") + "</li>";
        if (m.assignment) h += '<li class="' + (activeLesson === "asg" ? "on " : "") + (asgDone(m) ? "done " : "") + (lessonsDone(m) || OPEN ? "" : "locked") + '">' + (lessonsDone(m) || OPEN ? '<a href="#/assignment/' + m.id + '">Assignment</a>' : "<span>Assignment</span>") + "</li>";
        h += "</ul>";
      }
      h += "</li>";
    });
    var cu = capUnlocked() || SAMPLE, eu = examUnlocked() || SAMPLE;
    h += '<li class="' + (activeModule === "capstone" ? "on " : "") + (capDone() ? "done " : "") + (cu ? "" : "locked") + '">' + (cu ? '<a href="#/capstone">' : '<span class="nav-dis">') + '<b>&#9733;</b> ' + esc(CAP.title) + (cu ? "</a>" : "</span>") + "</li>";
    h += '<li class="' + (activeModule === "exam" ? "on " : "") + (examPassed() ? "done " : "") + (eu ? "" : "locked") + '">' + (eu ? '<a href="#/exam">' : '<span class="nav-dis">') + '<b>&#9733;</b> ' + esc(EXAM.title) + (eu ? "</a>" : "</span>") + "</li>";
    if (GUIDE.length) h += '<li class="nav-guide"><a href="#/guide" class="' + (activeModule === "guide" ? "on" : "") + '">Field Guide</a></li>';
    h += '<li><a href="#/grades" class="' + (activeModule === "grades" ? "on" : "") + '">Grades</a></li>';
    h += '<li><a href="#/certificate" class="' + (activeModule === "cert" ? "on" : "") + '">Certificate</a></li>';
    h += '<li><a href="#/help" class="' + (activeModule === "help" ? "on" : "") + '">Help</a></li>';
    h += "</ul>";
    $nav.innerHTML = h;
  }

  // ---------- views ----------
  function viewDashboard() {
    renderNav(null);
    var next = LESSONS.filter(function (l) { return !lessonDone(l) && lessonUnlocked(l); })[0];
    var h = '<section class="hero"><p class="eyebrow">' + esc(CFG.programTagline) + '</p><h1>' + (S.name ? "Welcome, " + esc(S.name.split(" ")[0]) : "Welcome") + '</h1>';
    h += '<p>You are ' + overallProgress() + '% of the way to ' + (RECERT ? "renewing " : "") + 'your ' + esc(CFG.credentialName) + ' credential.</p>';
    if (next) h += '<a class="btn" href="#/lesson/' + next.id + '">' + (Object.keys(S.l).length ? "Continue" : "Start") + ": " + next.module.number + "." + (next.index + 1) + " " + esc(next.title) + "</a>";
    else if (!REVIEW && capInReview()) h += '<a class="btn" href="#/capstone">' + (S.c.rev ? "Revise your capstone" : "Capstone under review") + '</a>';
    else if (!REVIEW && allModulesDone() && !capDone()) h += '<a class="btn" href="#/capstone">Continue: ' + esc(CAP.title) + '</a>';
    else if (!REVIEW && capDone() && !examPassed()) h += '<a class="btn" href="#/exam">Continue: ' + esc(EXAM.title) + '</a>';
    else if (!REVIEW && examPassed()) h += '<a class="btn" href="#/certificate">View your certificate</a>';
    if (!S.name) h += '<form class="name-form" id="nameForm"><label for="nm">Your name as it should appear on your certificate</label><div><input id="nm" required autocomplete="name"><button class="btn btn-2">Save</button></div></form>';
    h += '</section>';
    if (COACH_ON) h += '<div id="coachNews"></div>';
    if (REVIEW) h += '<p class="banner">Review mode is on: every module is unlocked for browsing.</p>';
    if (RECERT) h += recertBanner();
    if (SAMPLE) h += sampleDone() ? ctaHtml("You've finished the free sample") : '<p class="banner">Free sample: Modules 0 to ' + (CFG.sampleOpen - 1) + ' are fully open, with their videos, knowledge checks, quizzes and assignments. The rest of the program is shown as a preview.</p>';
    h += '<h2>' + (RECERT ? "Recertification Path" : "Core Certification Path") + '</h2><ol class="mod-list">';
    MODULES.forEach(function (m) {
      var u = (m.built && moduleUnlocked(m)) || (SAMPLE && m.preview), p = moduleProgress(m), done = moduleDone(m);
      var status = done ? "Complete" : (!m.built ? (m.preview ? "Full course" : "Coming soon") : (u ? (p ? "In progress" : "Not started") : "Locked"));
      h += '<li class="mod-row ' + (u ? "" : "is-locked ") + (done ? "is-done" : "") + '">';
      h += '<span class="mod-badge" aria-hidden="true">' + (done ? "&#10003;" : m.number) + '</span>';
      h += '<div class="mod-main"><h3>' + (u ? '<a href="#/module/' + m.id + '">' : "") + '<span class="sr-only">Module ' + m.number + ': </span>' + esc(m.title) + (u ? "</a>" : "") + '</h3><p>' + esc(m.summary || "") + '</p></div>';
      h += '<div class="mod-meta"><small>' + mins(m.minutes) + (m.lessons && m.lessons.length && (m.built || m.preview) ? " &middot; " + m.lessons.length + (m.lessons.length === 1 ? " lesson" : " lessons") : "") + '</small>' + (m.built ? '<div class="bar sm"><span style="width:' + p + '%"></span></div>' : "") + '</div>';
      h += '<span class="tag ' + (done ? "tag-done" : "") + '">' + status + '</span></li>';
    });
    [["capstone", CAP.title, CAP.summary, mins(CAP.minutes), capUnlocked(), capDone(), S.c ? (capInReview() ? (S.c.rev ? "Revise and resubmit" : "Under review") : "Submitted") : null],
     ["exam", EXAM.title, EXAMQ + " questions across " + examScope() + ". Score " + CFG.passMark + "% or higher to " + (RECERT ? "renew" : "earn") + " your credential.", "about " + EXAM.minutes + " min", examUnlocked(), examPassed(), S.x ? "Best: " + S.x.b + "%" : null]].forEach(function (r) {
      var status = r[5] ? (r[0] === "exam" ? "Passed" : "Submitted") : (r[4] ? (r[6] || "Not started") : (SAMPLE ? "Full course" : "Locked"));
      if (SAMPLE) r[4] = true;
      h += '<li class="mod-row ' + (r[4] ? "" : "is-locked ") + (r[5] ? "is-done" : "") + '"><span class="mod-badge" aria-hidden="true">' + (r[5] ? "&#10003;" : "&#9733;") + '</span><div class="mod-main"><h3>' + (r[4] ? '<a href="#/' + r[0] + '">' : "") + esc(r[1]) + (r[4] ? "</a>" : "") + '</h3><p>' + esc(r[2]) + '</p></div><div class="mod-meta"><small>' + r[3] + '</small></div><span class="tag ' + (r[5] ? "tag-done" : "") + '">' + status + '</span></li>';
    });
    h += "</ol>";
    $app.innerHTML = h;
    var f = document.getElementById("nameForm");
    if (f) f.onsubmit = function (e) { e.preventDefault(); S.name = document.getElementById("nm").value.trim(); save(); viewDashboard(); };
  }

  function viewPreview(m) {
    renderNav(m.id);
    var h = '<p class="crumb"><a href="#/">Dashboard</a> / Module ' + m.number + '</p><h1>Module ' + m.number + ": " + esc(m.title) + '</h1><p class="lead">' + esc(m.summary || "") + '</p>';
    h += '<div class="meta"><span>' + mins(m.minutes) + '</span><span>' + m.lessons.length + ' lessons</span>' + (m.quiz ? "<span>Graded quiz</span>" : "") + (m.assignment ? "<span>Assignment</span>" : "") + '<span class="tag">Full course</span></div>';
    h += '<div class="panel"><h2>By the end of this module, you will be able to:</h2><ul>' + (m.objectives || []).map(function (o) { return "<li>" + esc(o) + "</li>"; }).join("") + '</ul>' + (m.capabilities ? '<p class="caps"><strong>ATD capabilities:</strong> ' + m.capabilities.map(esc).join(", ") + '</p>' : "") + '</div>';
    h += '<ol class="lesson-list">' + m.lessons.map(function (l, i) { return '<li class="locked"><span><span class="ln">' + m.number + "." + (i + 1) + '</span><span class="lt">' + esc(l.title) + '</span><span class="lm">' + l.minutes + ' min</span></span></li>'; }).join("") + '</ol>';
    $app.innerHTML = h + ctaHtml("This module is part of the full program");
  }

  function viewModule(id) {
    var m = mod(id);
    if (m && !m.built && m.preview && SAMPLE) return viewPreview(m);
    if (!m || !m.built) return go("#/");
    renderNav(m.id);
    var h = '<p class="crumb"><a href="#/">Dashboard</a> / Module ' + m.number + '</p><h1>Module ' + m.number + ": " + esc(m.title) + "</h1>";
    h += '<p class="lead">' + esc(m.summary) + "</p>";
    h += '<div class="meta"><span>' + mins(m.minutes) + "</span><span>" + m.lessons.length + " lessons</span>" + (m.quiz ? "<span>Graded quiz</span>" : "") + (m.assignment ? "<span>Assignment</span>" : "") + "</div>";
    h += '<div class="panel"><h2>By the end of this module, you will be able to:</h2><ul>' + m.objectives.map(function (o) { return "<li>" + esc(o) + "</li>"; }).join("") + "</ul>";
    if (m.capabilities) h += '<p class="caps"><strong>ATD capabilities:</strong> ' + m.capabilities.map(esc).join(", ") + "</p>";
    h += "</div><ol class=\"lesson-list\">";
    m.lessons.forEach(function (l) {
      var u = lessonUnlocked(l);
      h += '<li class="' + (lessonDone(l) ? "done" : "") + (u ? "" : " locked") + '">' + (u ? '<a href="#/lesson/' + l.id + '">' : "<span>") + '<span class="ln">' + m.number + "." + (l.index + 1) + '</span><span class="lt">' + esc(l.title) + '</span><span class="lm">' + l.minutes + " min</span>" + (u ? "</a>" : "</span>") + "</li>";
    });
    if (m.scenarios) { var su = lessonsDone(m) || OPEN; h += '<li class="' + (scenDone(m) ? "done" : "") + (su ? "" : " locked") + '">' + (su ? '<a href="#/scenarios/' + m.id + '">' : "<span>") + '<span class="ln">S</span><span class="lt">Scenario practice</span><span class="lm">' + m.scenarios.length + " scenarios</span>" + (su ? "</a>" : "</span>") + "</li>"; }
    if (m.quiz) { var qu = quizOpen(m); h += '<li class="' + (quizPassed(m) && S.q[m.id] ? "done" : "") + (qu ? "" : " locked") + '">' + (qu ? '<a href="#/quiz/' + m.id + '">' : "<span>") + '<span class="ln">Q</span><span class="lt">Module quiz</span><span class="lm">' + (S.q[m.id] ? "Best: " + S.q[m.id].b + "%" : m.quiz.draw + " questions") + "</span>" + (qu ? "</a>" : "</span>") + "</li>"; }
    if (m.assignment) { var au = lessonsDone(m) || OPEN; h += '<li class="' + (asgDone(m) ? "done" : "") + (au ? "" : " locked") + '">' + (au ? '<a href="#/assignment/' + m.id + '">' : "<span>") + '<span class="ln">A</span><span class="lt">Assignment: ' + esc(m.assignment.title) + '</span><span class="lm">' + m.assignment.minutes + " min</span>" + (au ? "</a>" : "</span>") + "</li>"; }
    h += "</ol>";
    $app.innerHTML = h;
  }

  // Closing message from the program director, shown once the certificate is issued (and in the reviewer edition).
  var FINAL_VIDEO = "media/video/final-congratulations.mp4";
  function congratsHtml() {
    if (RECERT) return "";   // the refresher package doesn't carry the main course's closing video
    return '<section class="step"><h2>A message from Milo</h2><div class="video"><video controls preload="metadata" poster="' + FINAL_VIDEO.replace(".mp4", ".jpg") + '" src="' + ((window.VIDEO_URLS && window.VIDEO_URLS[FINAL_VIDEO]) || FINAL_VIDEO) + '"></video></div></section>';
  }
  function addCaptions(vid, src) {
    if (!vid || !window.CAPTIONS || !window.CAPTIONS[src]) return;
    var tr = document.createElement("track");
    tr.kind = "captions"; tr.srclang = "en"; tr.label = "English";
    tr.src = URL.createObjectURL(new Blob([window.CAPTIONS[src]], { type: "text/vtt" }));
    vid.appendChild(tr);
  }

  function mediaBlock(l) {
    var md = l.media, h = '<section class="step"><h2><span class="sn">3</span> Watch or listen</h2>';
    if (md.type === "video") {
      h += '<div class="video"><video controls preload="metadata" poster="' + md.src.replace(".mp4", ".jpg") + '" src="' + ((window.VIDEO_URLS && window.VIDEO_URLS[md.src]) || md.src) + '"></video></div>';
      h += '<details class="transcript"><summary>Read the transcript (' + md.duration + ')</summary>' + (md.transcript || md.script.split(/\n\n+/).map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("")) + "</details>";
    } else {
      h += '<div class="audio-card" data-src="' + md.src + '"><div class="audio-art" aria-hidden="true">&#9654;</div><div><strong>Narrated lesson</strong><p class="muted">Audio narration is in production.</p><audio controls preload="none" src="' + md.src + '" hidden></audio></div></div>';
      h += '<details class="transcript"><summary>Read the narration script</summary>' + md.script.split(/\n\n+/).map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + "</details>";
    }
    return h + "</section>";
  }

  function checkBlock(l) {
    if (!l.check.length) return "";
    var h = '<section class="step"><h2><span class="sn">6</span> Knowledge check</h2><p class="muted">Practice only. Answer every question to complete the lesson. You can try again as often as you like.</p>';
    l.check.forEach(function (c, qi) {
      h += '<fieldset class="q" data-q="' + qi + '"><legend><span class="qn">' + (qi + 1) + ".</span> " + esc(c.q) + "</legend>";
      c.options.forEach(function (o, oi) { h += '<label class="opt' + (REVIEWER && oi === c.answer ? " key-opt" : "") + '"><input type="radio" name="kc' + qi + '" value="' + oi + '"> <span>' + esc(o) + "</span></label>"; });
      if (REVIEWER) h += keyNote(c, letter(c.answer));
      h += '<div class="q-actions"><button type="button" class="btn btn-2 kc-check">Check answer</button></div><div class="fb" role="status" aria-live="polite"></div></fieldset>';
    });
    return h + "</section>";
  }

  function selfAssessBlock(l) {
    var r = (S.sa && S.sa.r) || [], g = (S.sa && S.sa.g) || ["", "", ""];
    var h = '<section class="step"><h2><span class="sn">5</span> Rate your confidence</h2><p class="muted">1 = not yet confident, 5 = very confident</p><table class="tbl sa"><thead><tr><th>Skill</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th></tr></thead><tbody>';
    l.selfassess.forEach(function (s, i) {
      h += "<tr><th scope=\"row\">" + esc(s) + "</th>";
      for (var v = 1; v <= 5; v++) h += '<td><input type="radio" aria-label="' + esc(s) + " " + v + '" name="sa' + i + '" value="' + v + '"' + (r[i] === v ? " checked" : "") + "></td>";
      h += "</tr>";
    });
    h += '</tbody></table><h3>My three learning goals</h3>';
    for (var i = 0; i < 3; i++) h += '<label class="goal">Goal ' + (i + 1) + '<input type="text" class="sa-goal" value="' + esc(g[i] || "") + '" placeholder="By the end of the program, I will..."></label>';
    h += '<button type="button" class="btn" id="saSave">Save my self-assessment</button><span class="saved" id="saMsg" role="status"></span></section>';
    return h;
  }

  function viewLesson(id) {
    var l = lesson(id);
    if (!l) return go("#/");
    if (!lessonUnlocked(l)) return go("#/module/" + l.module.id);
    var m = l.module, num = m.number + "." + (l.index + 1);
    renderNav(m.id, l.id);
    SCORM.setLocation(l.id);
    if (WEBSITE) S._loc = l.id;
    var h = '<p class="crumb"><a href="#/">Dashboard</a> / <a href="#/module/' + m.id + '">Module ' + m.number + "</a> / Lesson " + num + "</p>";
    h += '<h1><span class="lnum">' + num + "</span> " + esc(l.title) + '</h1><div class="meta"><span>' + l.minutes + " min</span>" + (lessonDone(l) ? '<span class="ok">Completed</span>' : "") + "</div>";
    h += '<section class="step hook"><h2><span class="sn">1</span> Think about it</h2><p class="hook-q">' + esc(l.hook) + "</p></section>";
    h += '<section class="step"><h2><span class="sn">2</span> Objectives</h2><p>By the end of this lesson, you will be able to:</p><ul>' + l.objectives.map(function (o) { return "<li>" + esc(o) + "</li>"; }).join("") + "</ul></section>";
    h += mediaBlock(l);
    h += '<section class="step"><h2><span class="sn">4</span> Read</h2><div class="prose">' + l.read + "</div>";
    if (l.visual) h += '<figure class="visual"><figcaption>' + esc(l.visual.title) + "</figcaption>" + l.visual.html + "</figure>";
    h += "</section>";
    if (l.type === "selfassess") { h += selfAssessBlock(l); }
    else if (l.apply) {
      h += '<section class="step"><h2><span class="sn">5</span> Apply it</h2><p>' + esc(l.apply.prompt) + '</p><textarea id="applyTxt" rows="5" placeholder="' + esc(l.apply.placeholder) + '">' + esc(S.n[l.id] || "") + '</textarea><small class="muted">' + (COACH_ON ? "Saved automatically. Submit it for review, and your coach replies here within 24 hours." : "Saved automatically. Only you can see this.") + '</small>' + (COACH_ON ? '<div class="coach" id="coachBox"></div>' : "") + '</section>';
    }
    h += checkBlock(l);
    if (l.takeaway) h += '<section class="step takeaway"><h2><span class="sn">7</span> Take it to work: ' + esc(l.takeaway.title) + "</h2>" + l.takeaway.html + '<button type="button" class="btn btn-2" onclick="window.print()">Print this lesson</button></section>';
    var nextL = m.lessons[l.index + 1];
    var nextHref = nextL ? "#/lesson/" + nextL.id : m.scenarios ? "#/scenarios/" + m.id : (m.quiz ? "#/quiz/" + m.id : "#/module/" + m.id);
    h += '<div class="lesson-end"><button class="btn" id="doneBtn" ' + (lessonDone(l) ? "" : "disabled") + ">" + (lessonDone(l) ? "Continue" : "Complete lesson and continue") + '</button><p class="muted" id="doneHint">' + (lessonDone(l) ? "" : (l.type === "selfassess" ? "Save your self-assessment to complete this lesson." : "Answer every knowledge check question to complete this lesson.")) + "</p></div>";
    $app.innerHTML = h;
    window.scrollTo(0, 0);

    // Closed captions: WebVTT text ships in js/captions.js and is attached as a blob URL so it works from file://, an LMS or a single file.
    var vid = $app.querySelector(".video video");
    if (vid && window.CAPTIONS && window.CAPTIONS[l.media.src]) {
      var tr = document.createElement("track");
      tr.kind = "captions"; tr.srclang = "en"; tr.label = "English";
      tr.src = URL.createObjectURL(new Blob([window.CAPTIONS[l.media.src]], { type: "text/vtt" }));
      vid.appendChild(tr);
    }

    // Narration audio: show the player once the file exists (narration is produced separately).
    var ac = $app.querySelector(".audio-card");
    if (ac) {
      var au = ac.querySelector("audio");
      au.preload = "metadata";
      au.addEventListener("loadedmetadata", function () { au.hidden = false; ac.querySelector(".muted").textContent = "Listen to the narrated lesson, or read the script below."; });
      au.load();
    }

    var answered = {};
    function updateDone() {
      var ready = lessonDone(l) || (l.type === "selfassess" ? !!S.sa : Object.keys(answered).length === l.check.length);
      var b = document.getElementById("doneBtn");
      b.disabled = !ready;
      if (ready) document.getElementById("doneHint").textContent = "";
    }
    var ta = document.getElementById("applyTxt");
    if (ta) ta.oninput = function () { S.n[l.id] = ta.value; clearTimeout(ta._t); ta._t = setTimeout(save, 500); };
    if (ta && COACH_ON) window.COACH.mount(document.getElementById("coachBox"), { key: l.id, kind: "apply", title: "Lesson " + num + ": " + l.title, minWords: 10, getAnswer: function () { save(); return { text: ta.value }; } });
    Array.prototype.forEach.call($app.querySelectorAll(".kc-check"), function (btn) {
      btn.onclick = function () {
        var fs = btn.closest(".q"), qi = +fs.dataset.q, c = l.check[qi];
        var sel = fs.querySelector("input:checked"), fb = fs.querySelector(".fb");
        if (!sel) { fb.className = "fb warn"; fb.textContent = "Choose an answer first."; return; }
        var ok = +sel.value === c.answer;
        answered[qi] = true;
        if (ok && RECERT) { S.k[l.id + ":" + qi] = Date.now(); save(); }
        fb.className = "fb " + (ok ? "good" : "bad");
        fb.innerHTML = "<strong>" + (ok ? "Correct." : "Not quite.") + "</strong> " + (ok ? "" : "The best answer is " + letter(c.answer) + ": " + esc(c.options[c.answer]) + ". ") + esc(c.explain);
        updateDone();
      };
    });
    var saBtn = document.getElementById("saSave");
    if (saBtn) saBtn.onclick = function () {
      var r = l.selfassess.map(function (_, i) { var x = $app.querySelector('input[name="sa' + i + '"]:checked'); return x ? +x.value : 0; });
      if (r.indexOf(0) > -1) { document.getElementById("saMsg").textContent = "Please rate every skill."; return; }
      var g = Array.prototype.map.call($app.querySelectorAll(".sa-goal"), function (x) { return x.value.trim(); });
      if (g.filter(Boolean).length < 3) { document.getElementById("saMsg").textContent = "Please write all three goals."; return; }
      S.sa = { r: r, g: g, t: new Date().toISOString().slice(0, 10) }; save();
      document.getElementById("saMsg").textContent = "Saved."; updateDone();
    };
    document.getElementById("doneBtn").onclick = function () {
      if (!lessonDone(l)) { S.l[l.id] = { d: 1, t: new Date().toISOString().slice(0, 10) }; save(); }
      go(nextHref);
    };
  }

  function viewQuiz(id) {
    var m = mod(id);
    if (!m || !m.built || !m.quiz) return go("#/");
    if (!quizOpen(m)) return go(lessonsDone(m) && m.scenarios ? "#/scenarios/" + id : "#/module/" + id);
    renderNav(m.id, "quiz");
    var rec = S.q[m.id] || { n: 0, b: 0 };
    var left = CFG.quizAttempts - rec.n;
    var h = '<p class="crumb"><a href="#/">Dashboard</a> / <a href="#/module/' + m.id + '">Module ' + m.number + "</a> / Quiz</p><h1>Module " + m.number + " Quiz</h1>";
    h += '<div class="panel"><ul class="facts"><li><b>' + m.quiz.draw + "</b> questions drawn at random</li><li><b>" + CFG.passMark + "%</b> to pass</li><li><b>" + left + "</b> of " + CFG.quizAttempts + " attempts remaining</li><li>Best score: <b>" + (rec.b ? rec.b + "%" : "none yet") + "</b></li></ul>";
    var inRem = S.x && S.x.rem && S.x.rem.mods.indexOf(m.id) > -1;
    if (inRem) h += remDone(m.id) ? '<p class="ok">Passed again for your exam review. <a href="#/exam">Back to the certification exam</a></p>' : '<p class="banner">Certification exam review: pass this quiz again to help unlock a new set of exam attempts.</p>';
    else if (rec.b >= CFG.passMark) h += '<p class="ok">You passed this quiz. You can retake it to raise your score if attempts remain.</p>';
    h += "</div>";
    if (left > 0) h += '<button class="btn" id="startQuiz">' + (rec.n ? "Start another attempt" : "Start the quiz") + "</button>";
    else if (rec.b < CFG.passMark) h += '<p class="banner">You have used all attempts. Contact your program administrator to request a reset.' + (REVIEW ? ' <button class="btn btn-2" id="resetQ">Reset attempts (review mode)</button>' : "") + "</p>";
    if (REVIEWER) h += '<section class="key-sec"><div class="key-head"><h2>Answer key: Module ' + m.number + ' quiz</h2><button class="btn btn-2 no-print" onclick="window.print()">Print answer key</button></div><p class="muted">All ' + m.quiz.pool.length + ' questions in this quiz\'s pool. Each attempt draws ' + m.quiz.draw + ' of them at random, and answer choices are shuffled, so letters on a learner\'s attempt may differ.</p>' + answerKey(m.quiz.pool) + '</section>';
    $app.innerHTML = h;
    var r = document.getElementById("resetQ"); if (r) r.onclick = function () { delete S.q[m.id]; save(); viewQuiz(id); };
    var st = document.getElementById("startQuiz"); if (st) st.onclick = function () { runQuiz(m); };
  }

  function runQuiz(m) {
    var qs = shuffle(m.quiz.pool).slice(0, m.quiz.draw).map(function (q) {
      var order = shuffle(q.options.map(function (_, i) { return i; }));
      return { q: q, order: order };
    });
    var h = '<p class="crumb">Module ' + m.number + ' Quiz in progress</p><h1>Module ' + m.number + ' Quiz</h1><form id="quizForm">';
    qs.forEach(function (x, qi) {
      h += '<fieldset class="q"><legend><span class="qn">' + (qi + 1) + ".</span> " + esc(x.q.q) + "</legend>";
      x.order.forEach(function (oi, pos) { h += '<label class="opt"><input type="radio" name="q' + qi + '" value="' + oi + '"> <span>' + letter(pos) + ". " + esc(x.q.options[oi]) + "</span></label>"; });
      h += "</fieldset>";
    });
    h += '<p class="muted" id="qMsg" role="status"></p><button class="btn">Submit answers</button></form>';
    $app.innerHTML = h; window.scrollTo(0, 0);
    document.getElementById("quizForm").onsubmit = function (e) {
      e.preventDefault();
      var ans = qs.map(function (_, qi) { var s = $app.querySelector('input[name="q' + qi + '"]:checked'); return s ? +s.value : -1; });
      if (ans.indexOf(-1) > -1) { document.getElementById("qMsg").textContent = "Please answer every question before submitting."; return; }
      var right = ans.filter(function (a, qi) { return a === qs[qi].q.answer; }).length;
      var pct = Math.round(100 * right / qs.length);
      var rec = S.q[m.id] || { n: 0, b: 0 };
      rec.n += 1; rec.b = Math.max(rec.b, pct); rec.t = new Date().toISOString().slice(0, 10); if (pct >= CFG.passMark) rec.p = Date.now();
      S.q[m.id] = rec; checkRemediation(); save();
      var passed = pct >= CFG.passMark;
      var out = '<p class="crumb"><a href="#/module/' + m.id + '">Module ' + m.number + '</a> / Quiz results</p><h1>Your score: ' + pct + "%</h1>";
      out += '<p class="' + (passed ? "ok" : "banner") + '">' + (passed ? "You passed. " : "You need " + CFG.passMark + "% to pass. ") + right + " of " + qs.length + " correct. Best score: " + rec.b + "%. Attempts used: " + rec.n + " of " + CFG.quizAttempts + ".</p>";
      out += "<h2>Review</h2>";
      qs.forEach(function (x, qi) {
        var ok = ans[qi] === x.q.answer;
        out += '<div class="review ' + (ok ? "good" : "bad") + '"><p><strong>' + (qi + 1) + ". " + esc(x.q.q) + "</strong></p><p>Your answer: " + esc(x.q.options[ans[qi]]) + (ok ? " &#10003;" : "") + "</p>" + (ok ? "" : "<p>Best answer: " + esc(x.q.options[x.q.answer]) + "</p>") + '<p class="muted">' + esc(x.q.explain) + "</p></div>";
      });
      out += '<div class="lesson-end">' + (m.assignment ? '<a class="btn" href="#/assignment/' + m.id + '">Go to the assignment</a> ' : "") + '<a class="btn btn-2" href="#/quiz/' + m.id + '">Back to quiz overview</a></div>';
      $app.innerHTML = out; window.scrollTo(0, 0); renderNav(m.id, "quiz");
      Array.prototype.forEach.call($app.querySelectorAll('a[href="#/quiz/' + m.id + '"]'), function (a) { a.onclick = function (ev) { ev.preventDefault(); viewQuiz(m.id); window.scrollTo(0, 0); }; });
    };
  }

  function viewAssignment(id) {
    var m = mod(id);
    if (!m || !m.assignment) return go("#/");
    if (!lessonsDone(m) && !OPEN) return go("#/module/" + id);
    renderNav(m.id, "asg");
    var a = m.assignment, key = "asg-" + m.id, sub = S.s[m.id];
    var h = '<p class="crumb"><a href="#/">Dashboard</a> / <a href="#/module/' + m.id + '">Module ' + m.number + "</a> / Assignment</p><h1>Assignment: " + esc(a.title) + "</h1>";
    h += '<div class="meta"><span>' + a.minutes + " min</span>" + (sub ? '<span class="ok">Submitted ' + esc(sub.t) + "</span>" : "") + "</div>";
    h += '<div class="prose">' + a.brief + "</div><h2>Your analysis should cover</h2><ol>" + a.steps.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ol>";
    h += '<label for="asgTxt"><h2>Your response</h2></label><textarea id="asgTxt" rows="14" placeholder="Write or paste your analysis here.">' + esc(S.n[key] || "") + '</textarea><p class="muted"><span id="wc">0</span> words. Saved automatically.' + (COACH_ON ? " When you submit, your coach reviews your response within 24 hours and replies on this page." : "") + '</p>' + (COACH_ON ? '<div class="coach" id="coachBox"></div>' : "");
    h += '<h2>Check your work against the rubric</h2><p class="muted">Tick each criterion your response meets. All criteria must be met to submit.</p><ul class="rubric">';
    a.rubric.forEach(function (r, i) { h += '<li><label><input type="checkbox" class="rb" ' + (sub ? "checked" : "") + "> " + esc(r) + "</label></li>"; });
    h += '</ul><div class="lesson-end"><button class="btn" id="asgSubmit">' + (sub ? "Update submission" : "Submit assignment") + '</button> <button class="btn btn-2" id="asgDl">Download my response</button><p class="muted" id="asgMsg" role="status"></p></div>';
    $app.innerHTML = h; window.scrollTo(0, 0);
    var ta = document.getElementById("asgTxt"), wc = document.getElementById("wc");
    function count() { wc.textContent = (ta.value.trim().match(/\S+/g) || []).length; }
    count();
    ta.oninput = function () { count(); S.n[key] = ta.value; clearTimeout(ta._t); ta._t = setTimeout(save, 500); };
    var coachOpts = { key: key, kind: "assignment", title: "Module " + m.number + " assignment: " + a.title, auto: true, getAnswer: function () { return { text: ta.value }; } };
    if (COACH_ON) window.COACH.mount(document.getElementById("coachBox"), coachOpts);
    document.getElementById("asgSubmit").onclick = function () {
      var words = (ta.value.trim().match(/\S+/g) || []).length;
      var all = Array.prototype.every.call($app.querySelectorAll(".rb"), function (c) { return c.checked; });
      var msg = document.getElementById("asgMsg");
      if (words < 150) { msg.textContent = "Your response has " + words + " words. Aim for at least 300."; return; }
      if (!all) { msg.textContent = "Revise your response until it meets every rubric criterion, then tick each one."; return; }
      S.s[m.id] = { t: new Date().toISOString().slice(0, 10), w: words }; save();
      if (COACH_ON) {
        msg.textContent = "Submitting\u2026";
        window.COACH.send(coachOpts).then(function (t) { msg.textContent = "Submitted. Well done. Your coach will review it within 24 hours and reply on this page. You can carry on with the next module meanwhile."; var cb = document.getElementById("coachBox"); if (cb && cb._redraw) cb._redraw(); });
        return;
      }
      msg.textContent = "Submitted. Well done.";
      setTimeout(function () { viewModule(m.id); go("#/module/" + m.id); }, 900);
    };
    document.getElementById("asgDl").onclick = function () {
      var text = a.title + "\n" + (S.name || "") + "\n" + new Date().toISOString().slice(0, 10) + "\n\n" + ta.value;
      var blob = new Blob([text], { type: "text/plain" }), u = URL.createObjectURL(blob), link = document.createElement("a");
      link.href = u; link.download = a.title.replace(/\W+/g, "-").toLowerCase() + ".txt"; document.body.appendChild(link); link.click(); link.remove();
    };
  }

  function viewGrades() {
    renderNav("grades");
    var g = grades(), w = CFG.weights;
    var h = RECERT ? '<h1>Grades</h1><p class="lead">Your renewal grade combines the practice portfolio and the recertification exam. The portfolio counts in full once submitted, because you can only submit it when it meets every rubric criterion.</p><table class="tbl"><thead><tr><th>Component</th><th>Weight</th><th>Status</th><th>Score</th></tr></thead><tbody>' : '<h1>Grades</h1><p class="lead">Your certification grade combines four components. ' + (CAP_REVIEW ? "Assignments count in full once submitted. The capstone counts in full once your coach approves it, which needs every rubric criterion at 3 (Proficient) or higher." : "Assignments and the capstone count in full once submitted, because you can only submit them when they meet every rubric criterion.") + '</p><table class="tbl"><thead><tr><th>Component</th><th>Weight</th><th>Status</th><th>Score</th></tr></thead><tbody>';
    if (!RECERT) h += "<tr><td>Module quizzes</td><td>" + w.quiz + "%</td><td>" + g.quizTaken + " of " + g.quizTotal + " taken</td><td>" + (g.quizAvg == null ? "&ndash;" : g.quizAvg + "%") + "</td></tr>";
    if (!RECERT) h += "<tr><td>Assignments</td><td>" + w.assignment + "%</td><td>" + g.asgDone + " of " + g.asgTotal + " submitted</td><td>" + (g.asgPct == null ? "&ndash;" : g.asgPct + "%") + "</td></tr>";
    h += "<tr><td>" + esc(CAP.title) + "</td><td>" + w.capstone + "%</td><td>" + (S.c ? (capInReview() ? (S.c.rev ? "Revise and resubmit" : "Under review (submitted " + esc(S.c.t) + ")") : (CAP_REVIEW ? "Approved " + esc(S.c.ok) : "Submitted " + esc(S.c.t))) : (capUnlocked() ? "Open" : "Opens after Module " + MODULES[MODULES.length - 1].number)) + "</td><td>" + (capDone() ? "100%" : "&ndash;") + "</td></tr>";
    h += "<tr><td>" + esc(EXAM.title) + "</td><td>" + w.exam + "%</td><td>" + (S.x ? (S.x.rem ? (RECERT ? "Module review needed" : "Quiz review needed") : S.x.n + " of " + CFG.examAttempts + " attempts used") : (examUnlocked() ? "Open" : "Opens after the capstone")) + "</td><td>" + (g.examBest == null ? "&ndash;" : g.examBest + "%" + (g.examBest >= CFG.passMark ? " &#10003;" : "")) + "</td></tr>";
    h += '<tr class="total"><td><strong>Final grade</strong></td><td>100%</td><td>' + (RECERT ? "Both components" : "All four components") + '</td><td><strong>' + (g.courseGrade == null ? "&ndash;" : g.courseGrade + "%") + "</strong></td></tr></tbody></table>";
    h += "<h2>By module</h2><table class=\"tbl\"><thead><tr><th>Module</th><th>Lessons</th><th>Quiz (best)</th><th>Attempts</th><th>Assignment</th></tr></thead><tbody>";
    MODULES.forEach(function (m) {
      if (!m.built) { h += "<tr class=\"muted\"><td>" + m.number + ". " + esc(m.title) + '</td><td colspan="4">' + (m.preview ? "In the full course" : "Coming soon") + '</td></tr>'; return; }
      var q = S.q[m.id];
      h += "<tr><td>" + m.number + ". " + esc(m.title) + "</td><td>" + m.lessons.filter(lessonDone).length + " / " + m.lessons.length + "</td><td>" + (m.quiz ? (q ? q.b + "%" + (q.b >= CFG.passMark ? " &#10003;" : "") : "&ndash;") : "n/a") + "</td><td>" + (m.quiz ? (q ? q.n : 0) + " / " + CFG.quizAttempts : "n/a") + "</td><td>" + (m.assignment ? (S.s[m.id] ? "Submitted " + esc(S.s[m.id].t) : "&ndash;") : "n/a") + "</td></tr>";
    });
    h += "</tbody></table>";
    $app.innerHTML = h;
  }

  // ---------- recertification: current ID check, renewal window and new ID ----------
  function mIdx(y, m) { return y * 12 + (m - 1); }
  function mName(i) { return ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][i % 12] + " " + Math.floor(i / 12); }
  function nowIdx() { var d = new Date(); return mIdx(d.getFullYear(), d.getMonth() + 1); }
  // What the learner may do with an ID, today. exp = the month the credential expires (issue month + certValidYears).
  function renewalStatus(r) {
    if (!r.ok && WEBSITE) return { ok: false, msg: "This ID doesn't match the certificate on your Academy account. Check it against your certificate and try again. If you certified through your organization, contact the " + CFG.orgName + " and we'll add your certificate to your account." };
    if (!r.ok) return { ok: false, msg: "This certification ID isn't valid for this course. Check it against your certificate and try again. If you certified through a different organization or directly with the " + CFG.orgName + ", renew there instead." };
    if (CFG.recertPackage && r.pkg !== CFG.certPackage) return { ok: false, msg: "This certification ID was issued by a different organization, so this package can't renew it. Ask your learning administrator, or renew with the " + CFG.orgName + "." };
    var issued = mIdx(r.year, r.month), exp = issued + 12 * CFG.certValidYears, now = nowIdx();
    if (issued > now + CFG.recertBefore) return { ok: false, msg: "This certification ID isn't valid for this course." };
    if (now < exp - CFG.recertBefore) return { ok: false, early: true, msg: "Your credential is valid until " + mName(exp) + ". Renewal opens in " + mName(exp - CFG.recertBefore) + ", " + CFG.recertBefore + " months before it expires. Come back then." };
    if (now > exp + CFG.recertGrace) return { ok: false, lapsed: true, msg: "Your credential expired in " + mName(exp) + ", more than " + CFG.recertGrace + " months ago, so it can no longer be renewed. To become certified again, complete the full " + CFG.programName + "." };
    // Early renewers keep their full term: the new period starts when the old one ends. Late renewers start the month they renew.
    return { ok: true, issued: issued, exp: exp, start: Math.max(now, exp), late: now >= exp };
  }
  // The current credential being renewed. Packages read it from the ID with the program key; the website edition has no key,
  // so it uses the issue month and package that the Academy's certificate registry returned when the ID was checked.
  function rcRead() {
    if (WEBSITE) return S.rc && S.rc.issued != null ? { ok: true, year: Math.floor(S.rc.issued / 12), month: S.rc.issued % 12 + 1, pkg: S.rc.pkg } : { ok: false };
    return CertID.read(S.rc.id, CFG.certKey, CFG.certIdPrefix);
  }
  function viewGate() {
    $nav.innerHTML = '<ul><li><a href="#/help">Help</a></li></ul>';
    var h = '<section class="hero"><p class="eyebrow">' + esc(CFG.credentialName) + ' recertification</p><h1>Renew your certification</h1><p>Enter the certification ID from your current certificate. It looks like <b>' + esc(CFG.certIdPrefix) + '-XXXX-XXXX-XXXX</b>. This course checks it and confirms that you are inside the renewal window: from ' + CFG.recertBefore + ' months before your credential expires until ' + CFG.recertGrace + ' months after.</p></section>';
    h += '<form class="panel" id="gateForm"><label for="gId">Your current certification ID</label><div class="name-form"><div><input id="gId" autocomplete="off" spellcheck="false" placeholder="' + esc(CFG.certIdPrefix) + '-XXXX-XXXX-XXXX" value="' + esc((S.rcTry || "")) + '"></div></div>';
    h += '<label for="gName">Your name as it appears on your certificate</label><div class="name-form"><div><input id="gName" autocomplete="name" value="' + esc(S.name) + '"><button class="btn">Check my ID</button></div></div><p class="muted" id="gMsg" role="status" aria-live="polite"></p></form>';
    $app.innerHTML = h;
    document.getElementById("gateForm").onsubmit = function (e) {
      e.preventDefault();
      var id = document.getElementById("gId").value.trim(), n = document.getElementById("gName").value.trim(), msg = document.getElementById("gMsg");
      if (n.split(/\s+/).length < 2) { msg.textContent = "Please enter your first and last name."; return; }
      var btn = this.querySelector("button");
      function done(r) {
        btn.disabled = false;
        var st = renewalStatus(r);
        S.rcTry = id; save();
        if (!st.ok) { msg.textContent = st.msg; return; }
        var c = id.toUpperCase().replace(/O/g, "0").replace(/[IL]/g, "1").replace(/[^0-9A-Z]/g, "").slice(-12);
        S.name = n; S.rc = { id: CFG.certIdPrefix + "-" + c.slice(0, 4) + "-" + c.slice(4, 8) + "-" + c.slice(8), issued: st.issued, exp: st.exp, pkg: r.pkg, at: new Date().toISOString().slice(0, 10) };
        delete S.rcTry; save(); go("#/"); route();
      }
      // Website edition: the Academy's registry confirms the ID (window.lookupCertId, set by the site loader).
      if (WEBSITE && window.lookupCertId) {
        btn.disabled = true; msg.textContent = "Checking your ID…";
        window.lookupCertId(id).then(done, function () { btn.disabled = false; msg.textContent = "We couldn't check your ID just now. Please try again in a minute."; });
        return;
      }
      done(CertID.read(id, CFG.certKey, CFG.certIdPrefix));
    };
  }
  function recertBanner() {
    if (!S.rc) return "";
    var st = renewalStatus(rcRead());
    var t = 'Renewing <b>' + esc(S.rc.id) + '</b>, valid until ' + mName(S.rc.exp) + '. ';
    if (st.ok) t += st.late ? "Your credential has expired, and you are in the " + CFG.recertGrace + "-month grace period. Complete the renewal by " + mName(S.rc.exp + CFG.recertGrace) + "." : "Renew by " + mName(S.rc.exp + CFG.recertGrace) + " at the latest. Your new two years start when your current credential expires, so renewing early loses no time.";
    else t += esc(st.msg);
    return '<p class="banner">' + t + '</p>';
  }

  function certId(date) {
    return CertID.make({ prefix: CFG.certIdPrefix, key: CFG.certKey, pkg: CFG.certPackage, year: +date.slice(0, 4), month: +date.slice(5, 7) });
  }

  function certDate(iso) {
    var M = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    var d = String(iso || "").split("-");
    return d.length === 3 ? M[+d[1] - 1] + " " + (+d[2]) + ", " + d[0] : String(iso || "");
  }
  function certSeal() {
    var ring = (CFG.credentialName || "").toUpperCase() + " • " + (CFG.certValidYears || 2) + "-YEAR CREDENTIAL • ";
    return '<svg class="cert-seal" viewBox="0 0 200 200" aria-hidden="true" focusable="false"><defs><path id="sealRing" d="M100,100 m-72,0 a72,72 0 1,1 144,0 a72,72 0 1,1 -144,0"/><linearGradient id="sealTeal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#14897f"/><stop offset="1" stop-color="#0b4f4c"/></linearGradient></defs>' +
      '<circle cx="100" cy="100" r="98" fill="#e0b54a"/><circle cx="100" cy="100" r="92" fill="#fff"/><circle cx="100" cy="100" r="88" fill="url(#sealTeal)"/><circle cx="100" cy="100" r="56" fill="#fff"/><circle cx="100" cy="100" r="51" fill="none" stroke="#e0b54a" stroke-width="2"/>' +
      '<text font-family="Arial, Helvetica, sans-serif" font-size="13" font-weight="700" fill="#fff"><textPath href="#sealRing" startOffset="0" textLength="446" lengthAdjust="spacing">' + esc(ring) + '</textPath></text>' +
      '<text x="100" y="98" text-anchor="middle" font-family="Georgia, serif" font-size="34" font-weight="700" fill="#0b4f4c">' + esc(CFG.certIdPrefix || "") + '</text><text x="100" y="120" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="10" font-weight="700" letter-spacing="2" fill="#b0892f">CERTIFIED</text></svg>';
  }
  // Signature: "Milo Gonzalez" in Allura (SIL Open Font License), outlined by tools/signature_path.py so it renders the same on every device.
  var SIG = { w: 5518, h: 1250, d: "M41 877Q19 877 5 863Q-9 849 -9 824Q-9 810 -3 792Q2 775 15 755Q38 719 74 674Q111 630 152 586Q193 542 229 505Q266 469 288 449Q298 419 307 387Q317 355 327 321Q299 347 263 360Q228 373 197 375H196Q186 375 186 368Q186 360 198 359Q227 356 258 336Q289 317 315 286Q342 256 356 221Q358 215 369 212Q381 209 394 209Q405 209 413 211Q422 214 420 221Q402 267 385 309Q368 352 352 392Q411 342 462 308Q514 275 546 273Q603 270 635 292Q668 314 681 350Q695 387 695 428Q695 438 694 447Q694 456 693 465Q688 511 673 570Q658 629 641 680Q639 685 635 697Q631 710 634 710Q635 710 644 697Q669 656 692 616Q716 577 743 535Q783 473 830 410Q878 347 926 297Q945 277 965 267Q986 257 1004 257Q1024 257 1037 270Q1051 284 1051 312Q1051 319 1049 327Q1048 336 1046 346Q1034 394 1018 434Q1002 474 986 512Q970 551 957 593Q945 635 940 686Q939 695 938 703Q938 711 938 718Q938 752 948 767Q958 783 974 783Q993 783 1018 766Q1044 750 1070 725Q1096 701 1117 677Q1138 654 1148 640Q1150 637 1154 637Q1158 637 1161 640Q1164 643 1161 648Q1148 668 1124 694Q1101 721 1075 745Q1050 770 1030 785Q1015 796 995 803Q976 810 957 810Q935 810 917 799Q899 788 892 761Q889 751 888 740Q887 729 887 717Q887 675 899 623Q911 572 929 520Q947 469 963 426Q980 384 989 359Q996 345 996 333Q996 312 978 312Q963 312 943 329Q914 354 879 394Q845 434 809 482Q774 530 740 580Q707 631 679 677Q652 724 635 760Q628 775 619 775Q612 775 605 766Q599 757 595 746Q592 736 594 732Q607 700 618 653Q629 607 636 554Q643 502 643 454Q643 390 627 345Q611 301 571 301Q545 301 505 323Q465 345 418 382Q372 419 323 464Q314 486 296 528Q279 570 255 621Q232 672 203 722Q175 773 145 811Q118 845 91 861Q64 877 41 877ZM46 842Q72 842 99 814Q127 787 154 744Q182 702 205 656Q228 610 244 571Q261 532 268 513Q240 540 209 572Q178 605 148 638Q119 672 95 701Q71 730 57 749Q41 771 33 788Q26 806 26 819Q26 842 46 842ZM1293 452Q1280 452 1266 449Q1252 447 1252 431Q1252 428 1265 417Q1279 406 1293 394Q1308 383 1311 381Q1328 367 1332 367Q1337 367 1332 380Q1327 393 1327 403Q1327 408 1321 420Q1315 432 1307 442Q1299 452 1293 452ZM1184 810Q1166 810 1151 802Q1137 794 1130 772Q1129 769 1128 766Q1128 763 1128 759Q1128 739 1137 709Q1146 679 1159 651Q1153 659 1145 670Q1137 682 1122 700Q1118 704 1113 704Q1106 704 1106 696Q1106 690 1110 686Q1136 653 1156 627Q1177 601 1187 583Q1187 582 1186 581Q1186 581 1186 580Q1186 577 1189 571Q1197 547 1205 530Q1214 514 1224 512Q1226 512 1228 511Q1230 511 1232 511Q1243 511 1252 516Q1261 521 1261 531Q1261 540 1254 553Q1248 566 1238 585Q1216 631 1198 668Q1181 706 1179 730Q1178 734 1178 737Q1178 741 1178 745Q1178 785 1204 785Q1220 785 1245 767Q1270 750 1296 724Q1322 699 1343 675Q1365 652 1373 640Q1376 637 1379 637Q1383 637 1385 640Q1388 643 1386 648Q1377 665 1355 690Q1334 716 1307 741Q1281 767 1256 785Q1243 795 1223 802Q1204 810 1184 810ZM1425 810Q1383 810 1366 789Q1350 768 1350 737Q1350 708 1363 664Q1377 620 1399 569Q1421 518 1446 467Q1472 417 1497 374Q1523 332 1542 306Q1561 281 1583 256Q1605 231 1632 214Q1659 197 1693 197Q1716 197 1732 209Q1749 222 1749 247Q1749 257 1745 270Q1742 283 1734 297Q1673 403 1588 493Q1504 583 1410 660Q1406 675 1402 687Q1399 699 1397 706Q1396 711 1396 716Q1396 722 1396 727Q1396 751 1404 769Q1412 787 1431 787Q1449 787 1475 769Q1502 752 1529 726Q1556 701 1578 677Q1600 653 1609 640Q1612 637 1615 637Q1619 637 1621 641Q1624 645 1621 651Q1611 668 1589 693Q1567 718 1540 743Q1513 769 1488 788Q1457 810 1425 810ZM1424 620Q1462 594 1503 552Q1544 511 1583 462Q1623 413 1655 365Q1688 317 1708 278Q1714 267 1716 258Q1719 250 1719 243Q1719 224 1703 224Q1689 224 1668 239Q1614 281 1568 346Q1522 412 1486 484Q1450 556 1424 620ZM1673 811Q1645 811 1624 798Q1589 777 1589 722Q1589 699 1597 669Q1604 644 1622 614Q1640 585 1664 558Q1689 531 1718 514Q1747 497 1776 497Q1788 497 1797 500Q1809 504 1817 514Q1826 525 1826 541Q1826 558 1817 560Q1809 562 1809 556Q1809 554 1809 552Q1810 550 1810 549Q1810 541 1805 534Q1801 528 1789 528Q1773 528 1749 545Q1726 562 1701 590Q1677 619 1658 653Q1640 687 1634 721Q1633 726 1632 730Q1632 735 1632 740Q1632 763 1642 778Q1653 794 1676 794Q1704 794 1730 772Q1756 751 1776 721Q1797 691 1807 668Q1815 650 1818 637Q1821 624 1821 615Q1821 607 1819 601Q1818 595 1816 591Q1814 585 1814 582Q1814 574 1820 569Q1827 564 1834 564Q1840 564 1847 568Q1855 570 1869 571Q1883 572 1899 572Q1916 572 1933 571Q1951 570 1964 567Q1966 566 1970 566Q1977 566 1977 570Q1977 574 1970 577Q1935 593 1907 594Q1880 595 1860 595Q1862 620 1849 648Q1836 677 1822 699Q1805 724 1783 750Q1761 776 1734 793Q1707 811 1673 811ZM2403 1170Q2367 1170 2345 1150Q2324 1130 2324 1096Q2324 1069 2339 1035Q2354 1002 2387 965Q2455 887 2538 837Q2622 787 2718 756Q2732 718 2744 678Q2756 639 2768 599Q2719 645 2660 690Q2601 736 2535 766Q2469 797 2398 797Q2346 797 2299 777Q2253 758 2224 718Q2195 678 2195 615Q2195 460 2333 336Q2413 263 2507 230Q2602 198 2707 198Q2719 198 2741 200Q2764 203 2788 210Q2812 218 2830 231Q2848 245 2851 266Q2852 270 2852 273Q2852 276 2852 279Q2852 291 2848 297Q2844 303 2839 303Q2829 303 2829 287Q2827 260 2811 245Q2796 231 2773 226Q2751 221 2728 221Q2691 221 2639 236Q2588 252 2531 279Q2474 307 2418 344Q2363 382 2318 426Q2273 471 2246 520Q2219 569 2219 619Q2219 688 2264 718Q2310 749 2380 749Q2448 749 2524 725Q2581 708 2622 682Q2663 657 2700 623Q2737 590 2779 550Q2797 504 2826 491Q2855 478 2880 478Q2894 478 2905 480Q2916 482 2920 482Q2928 483 2928 488Q2928 497 2916 495Q2885 493 2862 523Q2839 554 2825 596Q2812 631 2800 668Q2788 705 2774 742Q2825 728 2850 728Q2862 728 2866 731Q2870 734 2870 739Q2870 748 2863 745Q2857 743 2850 743Q2837 743 2817 747Q2797 752 2781 759Q2765 766 2761 776Q2718 885 2670 960Q2622 1035 2573 1081Q2525 1128 2481 1149Q2437 1170 2403 1170ZM2431 1144Q2468 1144 2504 1115Q2540 1087 2573 1042Q2607 997 2634 946Q2662 895 2682 849Q2702 803 2712 775Q2630 802 2560 847Q2490 892 2435 960Q2405 997 2391 1029Q2378 1061 2378 1086Q2378 1113 2392 1128Q2407 1144 2431 1144ZM3037 811Q3009 811 2988 798Q2953 777 2953 722Q2953 699 2961 669Q2968 644 2986 614Q3004 585 3028 558Q3053 531 3082 514Q3111 497 3140 497Q3152 497 3161 500Q3173 504 3181 514Q3190 525 3190 541Q3190 558 3181 560Q3173 562 3173 556Q3173 554 3173 552Q3174 550 3174 549Q3174 541 3169 534Q3165 528 3153 528Q3137 528 3113 545Q3090 562 3065 590Q3041 619 3022 653Q3004 687 2998 721Q2997 726 2996 730Q2996 735 2996 740Q2996 763 3006 778Q3017 794 3040 794Q3068 794 3094 772Q3120 751 3140 721Q3161 691 3171 668Q3179 650 3182 637Q3185 624 3185 615Q3185 607 3183 601Q3182 595 3180 591Q3178 585 3178 582Q3178 574 3184 569Q3191 564 3198 564Q3204 564 3211 568Q3219 570 3233 571Q3247 572 3263 572Q3280 572 3297 571Q3315 570 3328 567Q3330 566 3334 566Q3341 566 3341 570Q3341 574 3334 577Q3299 593 3271 594Q3244 595 3224 595Q3226 620 3213 648Q3200 677 3186 699Q3169 724 3147 750Q3125 776 3098 793Q3071 811 3037 811ZM3264 813Q3257 813 3260 806Q3263 800 3271 778Q3279 757 3289 727Q3300 697 3311 665Q3322 633 3331 605Q3341 577 3347 561Q3349 555 3351 543Q3353 532 3359 522Q3366 513 3382 513Q3412 513 3412 527Q3412 532 3407 544Q3395 571 3381 606Q3367 641 3356 672Q3345 703 3339 720Q3349 706 3371 680Q3394 654 3422 624Q3450 594 3480 566Q3511 538 3537 520Q3564 503 3583 503Q3607 503 3607 529Q3607 538 3602 556Q3593 581 3579 604Q3565 628 3554 654Q3535 701 3532 730Q3531 734 3531 737Q3531 741 3531 745Q3531 785 3558 785Q3573 785 3598 767Q3623 749 3649 724Q3676 699 3697 675Q3718 652 3726 640Q3729 637 3732 637Q3736 637 3738 640Q3741 643 3739 648Q3730 665 3708 690Q3687 716 3661 741Q3635 767 3610 785Q3595 795 3573 803Q3551 811 3529 810Q3501 807 3489 790Q3477 774 3477 751Q3477 724 3487 693Q3498 663 3511 636Q3524 609 3532 595Q3540 579 3540 570Q3540 562 3533 562Q3526 562 3512 571Q3498 580 3474 602Q3452 621 3427 651Q3402 682 3378 714Q3355 746 3337 769Q3320 792 3313 796Q3308 799 3290 806Q3273 813 3264 813ZM3954 833Q3934 840 3913 840Q3886 840 3859 829Q3833 818 3804 800Q3787 790 3765 782Q3746 795 3728 804Q3711 814 3697 814Q3689 814 3686 812Q3680 809 3680 797Q3680 782 3695 762Q3710 742 3746 742Q3765 742 3786 748Q3812 728 3817 721Q3858 686 3899 646Q3941 607 3972 577Q3947 569 3927 564Q3907 559 3886 556Q3881 555 3876 554Q3871 554 3866 554Q3843 554 3827 562Q3811 570 3797 583Q3780 598 3764 616Q3748 635 3734 653Q3731 657 3725 664Q3719 672 3715 668Q3711 664 3711 660Q3711 656 3714 652Q3736 622 3754 596Q3773 571 3782 560Q3801 532 3820 522Q3839 513 3858 513Q3875 513 3893 517Q3911 522 3930 527Q3948 531 3968 535Q3989 540 4007 544Q4015 537 4035 526Q4056 515 4070 515Q4084 515 4084 529Q4084 546 4068 559Q4053 573 4032 579Q4012 586 3998 583Q3964 612 3916 652Q3868 693 3827 730Q3821 734 3814 740Q3808 746 3800 753Q3808 757 3815 760Q3823 763 3830 767Q3858 784 3883 796Q3909 808 3934 808Q3958 808 3981 795Q4002 783 4033 756Q4064 730 4095 698Q4126 666 4145 640Q4148 636 4155 636Q4159 636 4161 637Q4164 639 4162 643Q4154 657 4135 679Q4117 701 4093 725Q4069 750 4045 771Q4021 793 4002 807Q3984 820 3973 825Q3962 831 3954 833ZM4410 810Q4393 810 4378 802Q4364 794 4357 772Q4354 763 4354 747Q4354 725 4360 698Q4366 671 4373 652Q4368 654 4354 669Q4341 685 4321 706Q4302 728 4278 749Q4255 771 4230 785Q4205 799 4181 799Q4165 799 4147 789Q4129 780 4118 765Q4103 745 4103 724Q4103 697 4121 668Q4140 639 4169 611Q4199 584 4232 561Q4266 539 4296 523Q4327 508 4346 503Q4366 497 4391 497Q4405 497 4420 500Q4435 504 4445 512Q4453 516 4458 523Q4463 530 4463 538Q4463 546 4456 543Q4448 531 4434 527Q4421 524 4407 524Q4367 524 4319 550Q4271 576 4233 611Q4221 621 4200 645Q4180 670 4163 699Q4146 728 4146 752Q4146 765 4153 775Q4157 782 4166 782Q4180 782 4203 767Q4227 752 4252 730Q4277 709 4297 689Q4318 669 4327 660Q4332 655 4346 639Q4361 624 4378 606Q4395 588 4408 575Q4422 562 4426 562Q4431 562 4442 564Q4454 567 4462 572Q4470 577 4465 585Q4439 623 4423 664Q4408 706 4405 730Q4404 734 4404 737Q4404 741 4404 745Q4404 785 4432 785Q4447 785 4472 767Q4497 749 4523 724Q4549 699 4570 675Q4592 652 4600 640Q4603 637 4606 637Q4610 637 4613 640Q4616 644 4613 649Q4602 667 4581 692Q4560 717 4534 742Q4508 767 4483 785Q4470 795 4450 802Q4430 810 4410 810ZM4648 810Q4606 810 4589 789Q4573 768 4573 737Q4573 708 4586 664Q4600 620 4622 569Q4644 518 4669 467Q4695 417 4720 374Q4746 332 4765 306Q4784 281 4806 256Q4828 231 4855 214Q4882 197 4916 197Q4939 197 4955 209Q4972 222 4972 247Q4972 257 4968 270Q4965 283 4957 297Q4896 403 4811 493Q4727 583 4633 660Q4629 675 4625 687Q4622 699 4620 706Q4619 711 4619 716Q4619 722 4619 727Q4619 751 4627 769Q4635 787 4654 787Q4672 787 4698 769Q4725 752 4752 726Q4779 701 4801 677Q4823 653 4832 640Q4835 637 4838 637Q4842 637 4844 641Q4847 645 4844 651Q4834 668 4812 693Q4790 718 4763 743Q4736 769 4711 788Q4680 810 4648 810ZM4647 620Q4685 594 4726 552Q4767 511 4806 462Q4846 413 4878 365Q4911 317 4931 278Q4937 267 4939 258Q4942 250 4942 243Q4942 224 4926 224Q4912 224 4891 239Q4837 281 4791 346Q4745 412 4709 484Q4673 556 4647 620ZM4909 815Q4864 815 4831 794Q4798 773 4798 730Q4798 707 4812 674Q4822 651 4849 621Q4876 591 4912 562Q4948 534 4985 515Q5022 497 5052 497Q5063 497 5072 500Q5089 506 5095 519Q5102 532 5102 546Q5102 559 5098 571Q5094 583 5088 592Q5070 619 5036 640Q5003 661 4968 673Q4934 685 4912 687H4910Q4897 687 4897 679Q4897 674 4905 674Q4929 672 4965 651Q5002 631 5030 609Q5042 599 5058 581Q5075 563 5075 546Q5075 528 5058 528Q5049 528 5039 532Q5030 536 5024 538Q4995 552 4960 581Q4925 611 4896 647Q4868 684 4857 721Q4854 729 4853 736Q4852 744 4852 751Q4852 775 4867 785Q4883 795 4905 795Q4938 795 4973 780Q5008 766 5041 743Q5074 720 5101 693Q5129 667 5148 642Q5151 638 5155 637Q5159 637 5160 639Q5164 640 5164 644Q5164 649 5162 653Q5134 692 5094 729Q5055 766 5007 790Q4960 815 4909 815ZM5381 833Q5361 840 5340 840Q5313 840 5286 829Q5260 818 5231 800Q5214 790 5192 782Q5173 795 5155 804Q5138 814 5124 814Q5116 814 5113 812Q5107 809 5107 797Q5107 782 5122 762Q5137 742 5173 742Q5192 742 5213 748Q5239 728 5244 721Q5285 686 5326 646Q5368 607 5399 577Q5374 569 5354 564Q5334 559 5313 556Q5308 555 5303 554Q5298 554 5293 554Q5270 554 5254 562Q5238 570 5224 583Q5207 598 5191 616Q5175 635 5161 653Q5158 657 5152 664Q5146 672 5142 668Q5138 664 5138 660Q5138 656 5141 652Q5163 622 5181 596Q5200 571 5209 560Q5228 532 5247 522Q5266 513 5285 513Q5302 513 5320 517Q5338 522 5357 527Q5375 531 5395 535Q5416 540 5434 544Q5442 537 5462 526Q5483 515 5497 515Q5511 515 5511 529Q5511 546 5495 559Q5480 573 5459 579Q5439 586 5425 583Q5391 612 5343 652Q5295 693 5254 730Q5248 734 5241 740Q5235 746 5227 753Q5235 757 5242 760Q5250 763 5257 767Q5285 784 5310 796Q5336 808 5361 808Q5385 808 5408 795Q5429 783 5460 756Q5491 730 5522 698Q5553 666 5572 640Q5575 636 5582 636Q5586 636 5588 637Q5591 639 5589 643Q5581 657 5562 679Q5544 701 5520 725Q5496 750 5472 771Q5448 793 5429 807Q5411 820 5400 825Q5389 831 5381 833Z" };
  function certHtml(c, sample) {
    var logo = document.querySelector(".brand-mark").outerHTML.replace('class="brand-mark"', 'class="cert-logo"');
    return '<div class="certificate' + (sample ? " sample" : "") + '"><div class="cert-in">' +
      '<div class="cert-band"></div>' +
      '<div class="cert-body">' + certSeal() +
      '<p class="cert-title">' + esc(CFG.credentialName) + (c.renewed ? ' <span class="cert-renewed">Renewed</span>' : "") + '</p>' +
      '<p class="cert-small">is presented by the ' + esc(CFG.orgName) + ' to</p>' +
      '<p class="cert-name">' + esc(c.name) + '</p>' +
      (c.renewed ? '<p class="cert-desc">for completing the recertification requirements of the ' + esc(CFG.programName) + ', including a refresher course, a practice portfolio and the recertification exam.</p>' : '<p class="cert-desc">for successfully completing every requirement of the ' + esc(CFG.programName) + ' and demonstrating the ability to design, deliver and evaluate effective workplace training.</p>') +
      '<div class="cert-row">' +
        '<div class="cert-stats"><div><b>' + esc(CFG.learningHours || 25) + '</b><span>Learning hours</span></div><div><b>' + esc(CFG.lessonCount || 45) + '</b><span>Lessons</span></div><div><b>' + esc(CFG.certValidYears) + '</b><span>Years valid</span></div></div>' +
        '<div class="cert-line"><b>' + esc(certDate(c.issued)) + '</b><span>' + (c.renewed ? "Date renewed" : "Date of issue") + '</span></div>' +
        '<div class="cert-line cert-sign"><b class="sig"><svg viewBox="-80 -40 ' + (SIG.w + 160) + ' ' + (SIG.h + 80) + '" role="img" aria-label="Signature of ' + esc(CFG.signatory) + '"><path d="' + SIG.d + '" fill="#14213d"/></svg></b><span>' + esc(CFG.signatory) + ', ' + esc(CFG.signatoryTitle) + '</span></div>' +
      '</div>' +
      '<div class="cert-meta"><div><span>Certification ID</span><b>' + esc(c.id) + '</b></div><div><span>Period of certification</span><b>' + (c.renewed ? esc(c.fromLabel) + ' to ' + esc(c.expLabel) : esc(certDate(c.issued)) + ' to ' + esc(certDate(c.exp))) + '</b></div>' + (c.renewed && c.prev ? '<div><span>Previous ID</span><b>' + esc(c.prev) + '</b></div>' : "") + '</div>' +
      '</div>' +
      '<div class="cert-foot">' + logo + '<div><b>' + esc(CFG.orgName) + '</b><span>Aligned with the Talent Development Capability Model of the Association for Talent Development. The Academy is independent and not affiliated with or endorsed by ATD. Verify this credential with the Academy using its certification ID.</span></div></div>' +
      '</div>' + (sample ? '<div class="watermark">SAMPLE</div>' : "") + "</div>";
  }
  function makeCert(name, sample) {
    var today = new Date().toISOString().slice(0, 10), exp = (parseInt(today.slice(0, 4), 10) + CFG.certValidYears) + today.slice(4);
    if (RECERT) {
      var st = S.rc ? renewalStatus(rcRead()) : null;
      var start = st && st.ok ? st.start : nowIdx(), sy = Math.floor(start / 12), sm = start % 12 + 1, end = start + 12 * CFG.certValidYears;
      return { name: name, renewed: true, prev: S.rc ? S.rc.id : "", issued: today, from: sy + "-" + ("0" + sm).slice(-2) + "-01", fromLabel: mName(start), expLabel: mName(end),
        id: sample ? CFG.certIdPrefix + "-XXXX-XXXX-XXXX" : CertID.make({ prefix: CFG.certIdPrefix, key: CFG.certKey, pkg: CFG.certPackage, year: sy, month: sm }) };
    }
    return { name: name, id: sample ? CFG.certIdPrefix + "-XXXX-XXXX-XXXX" : certId(today), issued: today, exp: exp };
  }

  function viewCert() {
    renderNav("cert");
    var g = grades();
    var reqs = [
      ["All " + NMOD + " modules complete", allModulesDone()],
      [CAP.title + " complete", capDone()],
      [EXAM.title + " " + CFG.passMark + "% or higher", examPassed()],
      ["Final grade of " + CFG.passMark + "% or higher" + (g.courseGrade != null ? " (currently " + g.courseGrade + "%)" : ""), g.courseGrade != null && g.courseGrade >= CFG.passMark]
    ];
    var ready = !REVIEWER && !SAMPLE && reqs.every(function (r) { return r[1]; });
    var h = '<h1>Certificate</h1><p class="lead">Your certificate is issued with a unique certification ID and is valid for ' + CFG.certValidYears + " years. </p>";
    if (SAMPLE) h += ctaHtml("Earn your certificate in the full program");
    if (REVIEWER) h += '<p class="banner">Reviewer edition: certificates are not issued here. Use the preview below to show the design.</p>';
    if (REVIEWER) h += congratsHtml();
    h += '<ul class="reqs">' + reqs.map(function (r) { return '<li class="' + (r[1] ? "done" : "") + '">' + esc(r[0]) + "</li>"; }).join("") + "</ul>";
    if (WEBSITE && S.certRequest && !S.cert) {
      h += '<div class="panel"><h2>Your certificate is being issued</h2><p>You requested your certificate on ' + esc(certDate(S.certRequest.at)) + ' as <b>' + esc(S.certRequest.name) + '</b>. The Academy checks your results and issues your certification ID, usually within 2 business days. Your certificate will appear on this page, and we will email you when it is ready.</p></div>';
    } else if (S.cert && !REVIEWER && !SAMPLE) {
      h += (RECERT ? '<p class="ok">Congratulations. Your ' + esc(CFG.credentialName) + ' credential is renewed. Your new certification ID replaces your previous one: use it from now on.</p>' : '<p class="ok">Congratulations. You are a ' + esc(CFG.credentialName) + '. Keep your certification ID: you will use it for continuing education and recertification.</p>') + congratsHtml() + certHtml(S.cert, false) + '<div class="lesson-end"><button class="btn" onclick="window.print()">Print or save as PDF</button></div>';
    } else if (ready) {
      h += '<div class="panel"><h2>You have met every requirement</h2><label for="certName">Your name exactly as it should appear on your certificate</label><div class="name-form"><div><input id="certName" value="' + esc(S.name) + '" autocomplete="name"><button class="btn" id="issueBtn">Issue my certificate</button></div></div><p class="muted" id="certMsg" role="status"></p></div>';
    } else {
      h += '<button class="btn btn-2" id="sampleBtn">Preview the certificate design</button><div id="certWrap"></div>';
    }
    $app.innerHTML = h;
    addCaptions($app.querySelector(".video video"), FINAL_VIDEO);
    var sb = document.getElementById("sampleBtn");
    if (sb) sb.onclick = function () { document.getElementById("certWrap").innerHTML = certHtml(makeCert(S.name || "Learner Name", true), true) + '<button class="btn btn-2" onclick="window.print()">Print preview</button>'; };
    var ib = document.getElementById("issueBtn");
    if (ib) ib.onclick = function () {
      var n = document.getElementById("certName").value.trim();
      if (n.split(/\s+/).length < 2) { document.getElementById("certMsg").textContent = "Please enter your first and last name."; return; }
      if (RECERT && !(S.rc && renewalStatus(rcRead()).ok)) { document.getElementById("certMsg").textContent = "Your renewal window has closed, so this course can't issue a renewed certificate. Contact the " + CFG.orgName + "."; return; }
      if (WEBSITE) {
        S.name = n; S.certRequest = { name: n, at: new Date().toISOString().slice(0, 10) };
        if (RECERT) { var rs = renewalStatus(rcRead()); S.certRequest.renews = S.rc.id; S.certRequest.from = mName(rs.start); }   // the Academy issues the new ID for this start month
        save(); SCORM.complete(true); viewCert(); return;
      }
      S.name = n; S.cert = makeCert(n); save(); SCORM.complete(true); viewCert();
    };
  }

  // ---------- capstone ----------
  function words(t) { return (String(t || "").trim().match(/\S+/g) || []).length; }
  function lockedPanel(title, msg) {
    if (SAMPLE) {
      var x = title === CAP.title ? CAP : null;
      return '<p class="crumb"><a href="#/">Dashboard</a></p><h1>' + esc(title) + '</h1>' + (x ? '<p class="lead">' + esc(x.summary) + '</p><div class="panel"><h2>By completing the capstone, you will show that you can:</h2><ul>' + x.objectives.map(function (o) { return "<li>" + esc(o) + "</li>"; }).join("") + '</ul></div>' : '<p class="lead">60 questions drawn from a bank of 176 across all eight core modules. Score ' + CFG.passMark + '% or higher to earn the ' + esc(CFG.credentialName) + ' credential.</p>') + ctaHtml("Included in the full program");
    }
    return '<p class="crumb"><a href="#/">Dashboard</a></p><h1>' + esc(title) + '</h1><p class="banner">' + msg + '</p>';
  }

  function viewCapstone() {
    renderNav("capstone");
    if (!capUnlocked()) { $app.innerHTML = lockedPanel(CAP.title, RECERT ? "The practice portfolio opens when you complete " + allModsText() + "." : "The capstone opens when you complete all nine modules, including every quiz and assignment."); return; }
    var d = S.n.cap || {}, sub = S.c;
    var h = '<p class="crumb"><a href="#/">Dashboard</a> / Capstone</p><h1>' + esc(CAP.title) + ': ' + esc(CAP.subtitle) + '</h1>';
    h += '<div class="meta"><span>about ' + mins(CAP.minutes) + '</span><span>No recording needed</span>' + (sub ? '<span class="ok">Submitted ' + esc(sub.t) + '</span>' : "") + '</div>';
    h += '<div class="prose">' + CAP.overview + '</div>';
    h += '<div class="panel"><h2>By completing the capstone, you will show that you can:</h2><ul>' + CAP.objectives.map(function (o) { return "<li>" + esc(o) + "</li>"; }).join("") + '</ul></div>';
    h += '<h2>Four steps</h2><ol class="cap-steps">' + CAP.steps.map(function (st) { return '<li><h3>' + esc(st.title) + ' <small class="muted">about ' + st.minutes + ' min</small></h3>' + st.html + '</li>'; }).join("") + '</ol>';
    h += '<h2 id="rubric">Capstone rubric</h2><p class="muted">To submit, every criterion must be at 3 (Proficient) or higher.</p><div class="tbl-wrap"><table class="tbl rubric-tbl"><thead><tr><th>Criterion</th>' + CAP.levels.map(function (l) { return "<th>" + esc(l) + "</th>"; }).join("") + '</tr></thead><tbody>';
    CAP.rubric.forEach(function (r) { h += '<tr><th scope="row">' + esc(r.name) + '</th>' + r.d.map(function (x) { return "<td>" + esc(x) + "</td>"; }).join("") + '</tr>'; });
    h += '</tbody></table></div>';

    if (CAP_REVIEW) h += '<div class="panel"><h2>How your capstone is reviewed</h2><p>When you submit, the Academy\u2019s coach reviews your capstone against the rubric within 24 hours. If every criterion is at 3 (Proficient) or higher, it\u2019s approved and the certification exam opens. If not, you\u2019ll get specific notes on what to revise, and you can resubmit.</p></div><div class="coach" id="coachBox"></div>';
    h += '<h2>Your capstone</h2><form id="capForm" class="cap-form" novalidate><p class="muted">Everything you type is saved automatically, so you can work on it over several sittings.</p>';
    function inp(k, label, type, extra) { return '<label class="fld"><span>' + label + '</span><input id="cap-' + k + '" data-k="' + k + '" type="' + (type || "text") + '" value="' + esc(d[k] || "") + '"' + (extra || "") + '></label>'; }
    h += '<div class="grid-2">' + inp("title", "Segment title") + inp("setting", "Delivery setting (in person, virtual or hybrid)") + '</div>';
    CAP.sections.forEach(function (sec) {
      h += '<label class="fld"><span>' + esc(sec.title) + '</span><small class="muted">' + esc(sec.hint) + ' At least ' + sec.min + ' words.</small><textarea data-k="' + sec.k + '" rows="' + (sec.min >= 150 ? 12 : 8) + '" placeholder="' + esc(sec.ph) + '">' + esc(d[sec.k] || "") + '</textarea><small class="muted"><span class="wc" data-for="' + sec.k + '">0</span> words</small></label>';
    });
    h += '<h3>6. Rehearsal</h3><div class="grid-2">' + inp("mins", "Rehearsal time in minutes (target 12 to 18)", "number", ' min="1" max="60"') + inp("date", "Date rehearsed", "date") + '</div>';
    h += '<label class="fld"><span>What changed after your rehearsal?</span><textarea data-k="reh" rows="4">' + esc(d.reh || "") + '</textarea></label>';
    h += '<h3>Score your capstone</h3><p class="muted">For each criterion, choose a score and note where the evidence is, for example "Section 3, key questions".</p><div class="tbl-wrap"><table class="tbl sa cap-score"><thead><tr><th>Criterion</th><th>1</th><th>2</th><th>3</th><th>4</th><th>Evidence</th></tr></thead><tbody>';
    var sc = d.sc || [], ev = d.ev || [];
    CAP.rubric.forEach(function (r, i) {
      h += '<tr><th scope="row">' + esc(r.name) + '</th>';
      for (var v = 1; v <= 4; v++) h += '<td><input type="radio" name="cs' + i + '" value="' + v + '" aria-label="' + esc(r.name) + ' ' + v + '"' + (sc[i] === v ? " checked" : "") + '></td>';
      h += '<td><input type="text" class="cap-ev" data-i="' + i + '" value="' + esc(ev[i] || "") + '" aria-label="Evidence for ' + esc(r.name) + '"></td></tr>';
    });
    h += '</tbody></table></div>';
    var sal = LESSONS.filter(function (l) { return l.type === "selfassess"; })[0];
    if (sal && S.sa) {
      h += '<div class="panel"><h3>Your Module 0 self-assessment (' + esc(S.sa.t || "") + ')</h3><ul class="sa-recall">' + sal.selfassess.map(function (x, i) { return "<li>" + esc(x) + ": <b>" + (S.sa.r[i] || "-") + " of 5</b></li>"; }).join("") + '</ul><p class="muted">Your goals then: ' + S.sa.g.filter(Boolean).map(esc).join("; ") + '</p></div>';
    }
    h += '<label class="fld"><span>Reflection</span><small class="muted">At least 300 words.</small><ul class="muted small">' + CAP.reflection.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + '</ul><textarea data-k="refl" rows="12">' + esc(d.refl || "") + '</textarea><small class="muted"><span class="wc" data-for="refl">0</span> words</small></label>';
    h += '<label class="fld"><span>My next 90 days as a trainer: what I will practice, who will support me and how I will check progress</span><textarea data-k="next" rows="5">' + esc(d.next || "") + '</textarea></label>';
    h += '<ul class="rubric">' + CAP.confirms.map(function (c) { return '<li><label><input type="checkbox" class="cap-ok"' + (sub ? " checked" : "") + '> ' + esc(c) + '</label></li>'; }).join("") + '</ul>';
    h += '<div class="lesson-end"><button class="btn" id="capSubmit">' + (sub ? (capInReview() ? (S.c.rev ? "Resubmit my capstone" : "Update my submission") : "Update my submission") : (CAP_REVIEW ? "Submit my capstone for review" : "Submit my capstone")) + '</button> <button type="button" class="btn btn-2" id="capDl">Download my submission packet</button><p class="muted" id="capMsg" role="status"></p></div></form>';
    $app.innerHTML = h; window.scrollTo(0, 0);

    var f = document.getElementById("capForm");
    function collect() {
      var o = S.n.cap || {};
      Array.prototype.forEach.call(f.querySelectorAll("[data-k]"), function (el) { o[el.dataset.k] = el.value; });
      o.sc = CAP.rubric.map(function (_, i) { var x = f.querySelector('input[name="cs' + i + '"]:checked'); return x ? +x.value : 0; });
      o.ev = Array.prototype.map.call(f.querySelectorAll(".cap-ev"), function (x) { return x.value; });
      S.n.cap = o; return o;
    }
    function counts(o) { Array.prototype.forEach.call(f.querySelectorAll(".wc"), function (w) { w.textContent = words(o[w.dataset.for]); }); }
    counts(d);
    f.oninput = function () { var o = collect(); counts(o); document.getElementById("capMsg").textContent = ""; clearTimeout(f._t); f._t = setTimeout(save, 600); };
    f.onchange = f.oninput;
    var capCoach = { key: "cap", kind: "capstone", title: CAP.title, auto: true, getAnswer: function () {
      var o = collect(), secs = {};
      CAP.sections.forEach(function (sec) { secs[sec.k] = o[sec.k] || ""; });
      return { title: o.title || "", setting: o.setting || "", sections: secs, rehearsalMinutes: o.mins || "", rehearsalDate: o.date || "", rehearsal: o.reh || "", self: o.sc, evidence: o.ev, reflection: o.refl || "", next90: o.next || "" };
    } };
    if (CAP_REVIEW) window.COACH.mount(document.getElementById("coachBox"), capCoach);
    f.onsubmit = function (e) {
      e.preventDefault();
      var o = collect(), msg = document.getElementById("capMsg"), err = [];
      if (!String(o.title || "").trim()) err.push("a segment title");
      CAP.sections.forEach(function (sec) { if (words(o[sec.k]) < sec.min) err.push("at least " + sec.min + " words in “" + sec.title.replace(/^\d+\.\s*/, "") + "”"); });
      var mm = +o.mins; if (!(mm >= 12 && mm <= 18)) err.push("a rehearsal time of 12 to 18 minutes");
      if (o.sc.indexOf(0) > -1) err.push("a score for every criterion");
      else { var low = CAP.rubric.filter(function (_, i) { return o.sc[i] < 3; }).map(function (r) { return r.name; }); if (low.length) err.push("revisions so every criterion is at 3 or higher (now below 3: " + low.join(", ") + ")"); }
      if (words(o.refl) < 300) err.push("a reflection of at least 300 words (now " + words(o.refl) + ")");
      if (words(o.next) < 30) err.push("a 90-day plan of at least 30 words");
      if (!Array.prototype.every.call(f.querySelectorAll(".cap-ok"), function (c) { return c.checked; })) err.push("every confirmation ticked");
      if (err.length) { msg.textContent = "Before you submit, please add " + err.join("; ") + "."; return; }
      S.c = { t: new Date().toISOString().slice(0, 10), title: o.title.trim(), mins: mm, sc: o.sc };   // a resubmission clears any earlier approval or revise note
      save();
      SCORM.comment("Capstone submitted " + S.c.t + ": \"" + S.c.title + "\" (rehearsed in " + mm + " min). Self-scores: " + CAP.rubric.map(function (r, i) { return r.name + " " + o.sc[i]; }).join("; ") + ".");
      if (CAP_REVIEW) {
        msg.textContent = "Submitting\u2026";
        window.COACH.send(capCoach).then(function (t) {
          msg.textContent = /^Submitted/.test(t) ? "Submitted for review. Your coach reviews your capstone within 24 hours. The certification exam opens as soon as it\u2019s approved." : t;
          var cb = document.getElementById("coachBox"); if (cb && cb._redraw) cb._redraw();
        });
        renderNav("capstone");
        document.getElementById("capSubmit").textContent = "Update my submission";
        return;
      }
      msg.textContent = "Submitted. Well done. The certification exam is now open. If your organization reviews capstones, download your submission packet and share it as they ask.";
      renderNav("capstone");
      document.getElementById("capSubmit").textContent = "Update my submission";
    };
    document.getElementById("capDl").onclick = function () {
      var o = collect(); save();
      var rows = CAP.rubric.map(function (r, i) { return "<tr><td>" + esc(r.name) + "</td><td>" + (o.sc[i] || "-") + "</td><td>" + esc(o.ev[i] || "") + "</td><td></td><td></td></tr>"; }).join("");
      var para = function (t) { return String(t || "").split(/\n+/).map(function (p) { return "<p>" + esc(p) + "</p>"; }).join(""); };
      var doc = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Capstone submission</title><style>body{font:15px/1.5 system-ui,sans-serif;max-width:820px;margin:32px auto;padding:0 20px;color:#1b2433}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccd;padding:6px 8px;text-align:left;vertical-align:top}h1{margin-bottom:4px}.m{color:#556}</style></head><body>'
        + '<p class="m">' + esc(CFG.orgName) + '</p><h1>' + esc(CFG.programName) + ': Capstone submission</h1><p class="m">' + esc(S.name || "") + " &middot; " + new Date().toISOString().slice(0, 10) + '</p>'
        + '<table><tr><th>Segment</th><td>' + esc(o.title) + '</td></tr><tr><th>Setting</th><td>' + esc(o.setting) + '</td></tr><tr><th>Rehearsed</th><td>' + esc(o.date) + ' (' + esc(o.mins) + ' min)</td></tr></table>'
        + CAP.sections.map(function (sec) { return '<h2>' + esc(sec.title) + '</h2>' + para(o[sec.k]); }).join("")
        + '<h2>6. Rehearsal: what changed</h2>' + para(o.reh)
        + '<h2>Rubric scores</h2><p class="m">Pass: 3 or higher on every criterion. Reviewer columns are optional.</p><table><tr><th>Criterion</th><th>Self-score</th><th>Evidence</th><th>Reviewer score</th><th>Reviewer comments</th></tr>' + rows + '</table>'
        + '<h2>Reflection</h2>' + para(o.refl) + '<h2>Next 90 days</h2>' + para(o.next) + '</body></html>';
      var blob = new Blob([doc], { type: "text/html" }), u = URL.createObjectURL(blob), link = document.createElement("a");
      link.href = u; link.download = "capstone-submission.html"; document.body.appendChild(link); link.click(); link.remove();
    };
  }

  // ---------- certification exam ----------
  function examWaitLeft() {
    if (REVIEW || !S.x || !S.x.last || examPassed()) return 0;
    return Math.max(0, S.x.last + CFG.examWaitMinutes * 60000 - Date.now());
  }
  // After every attempt in a set is used without passing, the learner retakes module quizzes to unlock a new set.
  function startRemediation() {
    var d = S.x.d || {}, mods = Object.keys(EXAM.draw);
    if (CFG.examRemediation !== "all") { var weak = mods.filter(function (k) { return d[k] && d[k][0] / d[k][1] < CFG.passMark / 100; }); if (weak.length) mods = weak; }
    S.x.rem = { mods: mods, t: Date.now() };
    mods.forEach(function (k) { if (S.q[k]) S.q[k].n = 0; });
  }
  function remDone(k) {
    if (!(S.x && S.x.rem)) return false;
    // The refresher has no module quizzes: the review is answering every knowledge check in the module correctly again.
    if (RECERT) { var m = mod(k); return m.lessons.every(function (l) { return l.check.every(function (_, qi) { return (S.k[l.id + ":" + qi] || 0) > S.x.rem.t; }); }); }
    return !!(S.q[k] && S.q[k].p && S.q[k].p > S.x.rem.t);
  }
  function checkRemediation() {
    if (S.x && S.x.rem && S.x.rem.mods.every(remDone)) { S.x.n = 0; S.x.sets = (S.x.sets || 1) + 1; S.x.last = 0; delete S.x.rem; }
  }

  function viewExam() {
    renderNav("exam");
    if (!examUnlocked()) { $app.innerHTML = lockedPanel(EXAM.title, RECERT ? "The recertification exam opens after you complete " + allModsText() + " and submit your practice portfolio." : (capInReview() ? (S.c.rev ? "The certification exam opens once your capstone is approved. Your coach asked for some revisions: see the notes on the capstone page, then resubmit." : "The certification exam opens as soon as your coach approves your capstone. Reviews are done within 24 hours of submitting.") : "The certification exam opens after you complete all nine modules and submit your capstone" + (CAP_REVIEW ? " and it is approved." : "."))); return; }
    if (S.x && !examPassed() && S.x.n >= CFG.examAttempts && !S.x.rem) { startRemediation(); save(); }
    var rec = S.x || { n: 0, b: 0 }, left = CFG.examAttempts - rec.n, wait = examWaitLeft();
    var h = '<p class="crumb"><a href="#/">Dashboard</a> / ' + esc(EXAM.title) + '</p><h1>' + esc(EXAM.title) + '</h1>';
    h += '<div class="panel"><ul class="facts"><li><b>' + EXAMQ + '</b> questions drawn from ' + examScope() + '</li><li><b>' + CFG.passMark + '%</b> to pass</li><li>About <b>' + EXAM.minutes + ' minutes</b>, no time limit</li><li><b>' + (rec.rem ? 0 : left) + '</b> of ' + CFG.examAttempts + ' attempts remaining, with ' + CFG.examWaitMinutes + ' minutes between attempts</li><li>Best score: <b>' + (rec.n ? rec.b + "%" : "none yet") + '</b></li></ul>';
    h += '<p class="muted">Each attempt draws a new set of questions. Work on your own without notes. Your results show your score for each module area so you know what to review.</p>';
    if (examPassed()) h += '<p class="ok">You passed the ' + esc(EXAM.title.toLowerCase()) + '. <a href="#/certificate">Go to your certificate</a>.</p>';
    h += '</div>';
    if (rec.d) h += domainTable(rec.d, "Your most recent results by area");
    if (examPassed()) { /* done */ }
    else if (rec.rem) {
      h += '<div class="banner"><p><strong>You have used all ' + CFG.examAttempts + ' attempts in this set.</strong> To unlock a new set of ' + CFG.examAttempts + ' attempts, ' + (RECERT ? "answer every knowledge check in " + (rec.rem.mods.length === 1 ? "this module" : "these modules") + " correctly again:" : "review and pass " + (rec.rem.mods.length === 1 ? "this module quiz" : "these module quizzes") + " again:") + '</p><ul class="rem-list">';
      rec.rem.mods.forEach(function (k) { var m = mod(k); h += '<li class="' + (remDone(k) ? "done" : "") + '"><a href="#/' + (RECERT ? "module/" : "quiz/") + k + '">Module ' + m.number + ': ' + esc(m.title) + '</a> ' + (remDone(k) ? (RECERT ? '<span class="ok-inline">Reviewed</span>' : '<span class="ok-inline">Passed</span>') : (RECERT ? '<span class="muted">Not yet reviewed</span>' : '<span class="muted">Not yet passed</span>')) + '</li>'; });
      h += '</ul><p class="muted">' + (RECERT ? "Open each lesson and answer its knowledge check again. Rewatch the video first if you need to." : "Each quiz has " + CFG.quizAttempts + " fresh attempts. Rewatch the lessons first if you need to.") + '</p>' + (REVIEW ? '<button class="btn btn-2" id="resetX">Reset exam (review mode)</button>' : "") + '</div>';
    }
    else if (wait > 0) { var mn = Math.ceil(wait / 60000); h += '<p class="banner">Your next attempt opens in about ' + mn + ' minute' + (mn === 1 ? "" : "s") + ', at ' + new Date(S.x.last + CFG.examWaitMinutes * 60000).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) + '. Take a break, or review the areas below ' + CFG.passMark + '%.</p>'; }
    else h += '<button class="btn" id="startExam">' + (rec.n ? "Start attempt " + (rec.n + 1) : "Start the exam") + '</button>';
    if (REVIEW && rec.n && h.indexOf('id="resetX"') < 0) h += ' <button class="btn btn-2" id="resetX">Reset exam (review mode)</button>';
    if (REVIEWER) {
      var total = Object.keys(EXAM.pool).reduce(function (a, k) { return a + EXAM.pool[k].length; }, 0), n = 1;
      h += '<section class="key-sec"><div class="key-head"><h2>Answer key: certification exam bank</h2><button class="btn btn-2 no-print" id="keyAll">Open all and print</button></div><p class="muted">All ' + total + ' questions in the exam bank, by module area. Each attempt draws ' + EXAMQ + ' of them (the number from each area is shown), and answer choices are shuffled.</p>';
      Object.keys(EXAM.pool).forEach(function (k) { var p = EXAM.pool[k]; h += '<details class="key-dom"><summary>' + esc(EXAM.domains[k]) + ' <span class="muted">(' + p.length + ' questions, ' + EXAM.draw[k] + ' per attempt)</span></summary>' + answerKey(p, n) + '</details>'; n += p.length; });
      h += '</section>';
    }
    $app.innerHTML = h;
    var ka = document.getElementById("keyAll"); if (ka) ka.onclick = function () { Array.prototype.forEach.call($app.querySelectorAll(".key-dom"), function (d) { d.open = true; }); window.print(); };
    var r = document.getElementById("resetX"); if (r) r.onclick = function () { S.x = null; save(); viewExam(); };
    var st = document.getElementById("startExam"); if (st) st.onclick = runExam;
  }

  function domainTable(d, title) {
    var h = '<h2>' + esc(title) + '</h2><table class="tbl"><thead><tr><th>Area</th><th>Correct</th><th>Score</th></tr></thead><tbody>';
    Object.keys(EXAM.draw).forEach(function (k) { var x = d[k]; if (!x) return; var p = Math.round(100 * x[0] / x[1]); h += '<tr><td>' + esc(EXAM.domains[k]) + '</td><td>' + x[0] + ' of ' + x[1] + '</td><td>' + p + '%' + (p < CFG.passMark ? ' <span class="muted">review</span>' : "") + '</td></tr>'; });
    return h + '</tbody></table>';
  }

  function runExam() {
    var qs = [];
    Object.keys(EXAM.draw).forEach(function (k) { shuffle(EXAM.pool[k]).slice(0, EXAM.draw[k]).forEach(function (q) { qs.push({ q: q, k: k }); }); });
    qs = shuffle(qs).map(function (x) { x.order = shuffle(x.q.options.map(function (_, i) { return i; })); return x; });
    var h = '<p class="crumb">' + esc(EXAM.title) + ' in progress</p><h1>' + esc(EXAM.title) + '</h1><p class="muted">Answer all ' + qs.length + ' questions, then submit. Leaving this page ends the attempt without a score.</p><form id="examForm">';
    qs.forEach(function (x, qi) {
      h += '<fieldset class="q"><legend><span class="qn">' + (qi + 1) + ".</span> " + esc(x.q.q) + "</legend>";
      x.order.forEach(function (oi, pos) { h += '<label class="opt"><input type="radio" name="x' + qi + '" value="' + oi + '"> <span>' + letter(pos) + ". " + esc(x.q.options[oi]) + "</span></label>"; });
      h += "</fieldset>";
    });
    h += '<p class="muted" id="xMsg" role="status"></p><button class="btn">Submit my exam</button></form>';
    $app.innerHTML = h; window.scrollTo(0, 0);
    document.getElementById("examForm").onsubmit = function (e) {
      e.preventDefault();
      var ans = qs.map(function (_, qi) { var s = $app.querySelector('input[name="x' + qi + '"]:checked'); return s ? +s.value : -1; });
      var miss = ans.filter(function (a) { return a < 0; }).length;
      if (miss) { document.getElementById("xMsg").textContent = "You have " + miss + " unanswered question" + (miss === 1 ? "" : "s") + ". Please answer every question before submitting."; return; }
      var d = {}, right = 0;
      qs.forEach(function (x, qi) { var ok = ans[qi] === x.q.answer; d[x.k] = d[x.k] || [0, 0]; d[x.k][1]++; if (ok) { d[x.k][0]++; right++; } });
      var pct = Math.round(100 * right / qs.length);
      var rec = S.x || { n: 0, b: 0, h: [] };
      rec.n += 1; rec.b = Math.max(rec.b, pct); rec.last = Date.now(); rec.d = d; rec.h = (rec.h || []).concat([pct]);
      S.x = rec; save();
      var passed = pct >= CFG.passMark;
      var out = '<p class="crumb"><a href="#/exam">' + esc(EXAM.title) + '</a> / Results</p><h1>Your score: ' + pct + '%</h1>';
      out += '<p class="' + (passed ? "ok" : "banner") + '">' + (passed ? "Congratulations, you passed the " + EXAM.title.toLowerCase() + ". " : "You need " + CFG.passMark + "% to pass. ") + right + " of " + qs.length + " correct. Attempts used: " + rec.n + " of " + CFG.examAttempts + "." + (!passed && rec.n < CFG.examAttempts ? " Your next attempt opens in " + CFG.examWaitMinutes + " minutes." : "") + (!passed && rec.n >= CFG.examAttempts ? " You have used every attempt in this set. Go back to the exam overview to see which quizzes to retake." : "") + '</p>';
      out += domainTable(d, "Results by area");
      out += '<div class="lesson-end">' + (passed ? '<a class="btn" href="#/certificate">Go to your certificate</a>' : '<a class="btn btn-2" href="#/exam">Back to the exam overview</a>') + '</div>';
      $app.innerHTML = out; window.scrollTo(0, 0); renderNav("exam");
      Array.prototype.forEach.call($app.querySelectorAll('a[href="#/exam"]'), function (a) { a.onclick = function (ev) { ev.preventDefault(); viewExam(); window.scrollTo(0, 0); }; });
    };
  }

  function viewHelp() {
    renderNav("help");
    $app.innerHTML = '<h1>Help</h1><div class="prose"><h2>Saving your progress</h2><p>' + (WEBSITE ? 'Your progress saves to your Academy account as you go, so you can continue on any device after you log in.</p><p>' : '') + 'When this course runs inside a learning management system, your progress is saved there. When you open it directly in a browser, progress is saved in that browser on this device.</p><h2>Moving through the program</h2><p>Lessons unlock in order. Each module unlocks when the previous module is complete: every lesson, a passing quiz score and a submitted assignment.</p><h2>Accessibility</h2><p>Every video has a full transcript, and every narrated lesson has its script. The course works with a keyboard and screen readers. Use your browser zoom to enlarge text.</p><h2>Certification</h2><p>Certificates are valid for ' + CFG.certValidYears + ' years. Keep your certification ID: you will use it to access continuing education and the recertification exam.</p><p class="note">' + esc(CFG.programName) + ' is offered by the ' + esc(CFG.orgName) + '. The program is aligned with the Talent Development Capability Model of the Association for Talent Development (ATD). The ' + esc(CFG.orgName) + ' is independent and is not affiliated with, certified, accredited or endorsed by the Association for Talent Development.</p><p class="muted">Version ' + esc(CFG.version) + (SCORM.connected ? " &middot; Connected to LMS (SCORM " + SCORM.version + ")" : " &middot; Standalone mode") + '</p><button class="btn btn-2" id="resetAll">Reset my progress on this device</button></div>';
    document.getElementById("resetAll").onclick = function () {
      if (window.confirm("Erase all progress saved on this device?")) { S = { v: 1, p: {}, l: {}, q: {}, s: {}, n: {}, k: {}, sa: null, c: null, x: null, cert: null, name: "" }; save(); go("#/"); }
    };
  }

  // ---------- scenario practice ----------
  function lookupHtml(ids) {
    var out = [];
    (ids || []).forEach(function (lid) {
      GUIDE.filter(function (g) { return (g.lessons || []).indexOf(lid) > -1; }).forEach(function (g) {
        var a = '<a class="chip" href="#/guide/' + g.id + '">' + esc(g.title) + '</a>';
        if (out.indexOf(a) < 0) out.push(a);
      });
    });
    if (!out.length) (ids || []).forEach(function (lid) {
      var l = lesson(lid);
      if (l) out.push('<a class="chip chip-2" href="#/lesson/' + l.id + '">Lesson ' + l.module.number + "." + (l.index + 1) + " " + esc(l.title) + '</a>');
    });
    return out.length ? '<p class="lookup"><span>Look it up:</span> ' + out.join(" ") + "</p>" : "";
  }
  function viewScenarios(id) {
    var m = mod(id);
    if (!m || !m.built || !m.scenarios) return go("#/");
    if (!OPEN && !lessonsDone(m)) return go("#/module/" + m.id);
    renderNav(m.id, "scen");
    var done = scenDone(m), answered = {};
    var h = '<p class="crumb"><a href="#/">Dashboard</a> / <a href="#/module/' + m.id + '">Module ' + m.number + "</a> / Scenario practice</p>";
    h += "<h1>Module " + m.number + ": Scenario practice</h1>";
    h += '<div class="meta"><span>' + m.scenarios.length + " scenarios</span><span>About 10 min</span><span>Not graded</span>" + (done ? '<span class="ok">Completed</span>' : "") + "</div>";
    h += '<p class="lead">Real situations from classrooms and virtual sessions. Choose what you would do, then read the feedback on your choice. Try other options as often as you like: every option explains why it works or falls short.</p>';
    if (GUIDE.length) h += '<p class="muted">Stuck? Use the <a href="#/guide">Field Guide</a> or the "Look it up" links under each scenario.</p>';
    m.scenarios.forEach(function (sc, si) {
      var order = REVIEWER ? sc.options.map(function (_, i) { return i; }) : shuffle(sc.options.map(function (_, i) { return i; }));
      h += '<fieldset class="q scen" data-s="' + si + '"><legend><span class="scen-tag">' + esc(sc.setting) + '</span> <span class="qn">' + (si + 1) + ".</span> " + esc(sc.title) + "</legend>";
      h += '<p class="scen-sit">' + esc(sc.situation) + '</p><p class="scen-q"><strong>' + esc(sc.question) + "</strong></p>";
      order.forEach(function (oi) { var o = sc.options[oi]; h += '<label class="opt' + (REVIEWER && o.best ? " key-opt" : "") + '"><input type="radio" name="sc' + si + '" value="' + oi + '"> <span>' + esc(o.t) + "</span></label>"; });
      h += '<div class="q-actions"><button type="button" class="btn btn-2 sc-check">Check my choice</button></div><div class="fb" role="status" aria-live="polite"></div>';
      h += lookupHtml(sc.lookup) + "</fieldset>";
    });
    var nextHref = m.quiz ? "#/quiz/" + m.id : (m.assignment ? "#/assignment/" + m.id : "#/module/" + m.id);
    h += '<div class="lesson-end"><button class="btn" id="scDone" ' + (done ? "" : "disabled") + ">" + (m.quiz ? "Continue to the module quiz" : "Continue") + '</button><p class="muted" id="scHint">' + (done ? "" : "Check a choice on every scenario to continue.") + "</p></div>";
    $app.innerHTML = h;
    window.scrollTo(0, 0);
    Array.prototype.forEach.call($app.querySelectorAll(".sc-check"), function (btn) {
      btn.onclick = function () {
        var fs = btn.closest(".scen"), si = +fs.dataset.s, sc = m.scenarios[si];
        var sel = fs.querySelector("input:checked"), fb = fs.querySelector(".fb");
        if (!sel) { fb.className = "fb warn"; fb.textContent = "Choose an option first."; return; }
        var o = sc.options[+sel.value], best = sc.options.filter(function (x) { return x.best; })[0];
        answered[si] = true;
        fb.className = "fb " + (o.best ? "good" : "bad");
        var why = function (x) { return esc(x.fb.replace(/^(Best|Strong) choice\.\s*/, "")); };
        fb.innerHTML = "<strong>" + (o.best ? "Best choice." : "Not the best option.") + "</strong> " + why(o) +
          (o.best ? "" : '<details class="best"><summary>Show the best option</summary><p><strong>' + esc(best.t) + "</strong> " + why(best) + "</p></details>");
        if (!done && Object.keys(answered).length === m.scenarios.length) {
          done = true; S.p[m.id] = new Date().toISOString().slice(0, 10); save();
          document.getElementById("scDone").disabled = false; document.getElementById("scHint").textContent = "";
          renderNav(m.id, "scen");
        }
      };
    });
    document.getElementById("scDone").onclick = function () { go(nextHref); };
  }

  // ---------- Trainer's Field Guide ----------
  function guideCard(g, open) {
    var m = g.module, ahead = !OPEN && !moduleUnlocked(m);
    var h = '<details class="g-card" id="g-' + g.id + '" data-mod="' + m.id + '"' + (open ? " open" : "") + '><summary><span class="g-title">' + esc(g.title) + '</span><span class="g-mod">Module ' + m.number + (ahead ? " &middot; coming up" : "") + "</span></summary>";
    h += '<div class="g-body"><p class="g-what">' + g.what + "</p>";
    if (g.when) h += "<h3>When to use it</h3><p>" + g.when + "</p>";
    if (g.parts) h += "<h3>" + esc(g.partsTitle || "How it works") + "</h3>" + g.parts;
    if (g.mistakes && g.mistakes.length) h += "<h3>Common mistakes</h3><ul>" + g.mistakes.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>";
    if (g.example) h += '<div class="g-ex"><strong>Example' + (g.example.setting ? " (" + esc(g.example.setting) + ")" : "") + ":</strong> " + g.example.text + "</div>";
    var ls = (g.lessons || []).map(lesson).filter(Boolean);
    if (ls.length) h += '<p class="g-links">Full lesson: ' + ls.map(function (l) { return '<a href="#/lesson/' + l.id + '">' + l.module.number + "." + (l.index + 1) + " " + esc(l.title) + "</a>"; }).join(" &middot; ") + "</p>";
    return h + "</div></details>";
  }
  function viewGuide(openId) {
    if (!GUIDE.length) return go("#/");
    renderNav("guide");
    var mods = MODULES.filter(function (m) { return m.built && m.guide && m.guide.length; });
    var h = '<p class="crumb"><a href="#/">Dashboard</a> / Field Guide</p><h1>Trainer&#39;s Field Guide</h1>';
    h += '<p class="lead">Quick reference for every model and technique in the program: what it is, when to use it, the steps, common mistakes and an example. Use it during lessons and scenario practice, and keep it handy on the job. It stays open during quizzes and the exam too: knowing where to look things up is part of the job.</p>';
    h += '<div class="g-tools no-print"><label class="sr-only" for="gq">Search the Field Guide</label><input id="gq" type="search" placeholder="Search, for example: feedback, virtual, objectives" autocomplete="off">';
    h += '<label class="sr-only" for="gm">Filter by module</label><select id="gm"><option value="">All modules</option>' + mods.map(function (m) { return '<option value="' + m.id + '">Module ' + m.number + ": " + esc(m.title) + "</option>"; }).join("") + "</select>";
    h += '<button type="button" class="btn btn-2" id="gPrint">Print the guide</button></div><p class="muted" id="gCount" aria-live="polite"></p><div id="gList">';
    mods.forEach(function (m) {
      h += '<section class="g-sec" data-mod="' + m.id + '"><h2>Module ' + m.number + ": " + esc(m.title) + "</h2>" + m.guide.map(function (g) { return guideCard(g, g.id === openId); }).join("") + "</section>";
    });
    h += "</div>";
    $app.innerHTML = h;
    var q = document.getElementById("gq"), sel = document.getElementById("gm"), cnt = document.getElementById("gCount");
    function text(el) { return el.textContent.toLowerCase(); }
    function filter() {
      var words = q.value.toLowerCase().split(/\s+/).filter(Boolean), mv = sel.value, shown = 0;
      Array.prototype.forEach.call($app.querySelectorAll(".g-card"), function (c) {
        var g = GUIDE.filter(function (x) { return "g-" + x.id === c.id; })[0];
        var hay = text(c) + " " + (g.tags || []).join(" ").toLowerCase();
        var ok = (!mv || c.dataset.mod === mv) && words.every(function (w) { return hay.indexOf(w) > -1; });
        c.hidden = !ok; if (ok) shown++;
        if (words.length) c.open = ok;
      });
      Array.prototype.forEach.call($app.querySelectorAll(".g-sec"), function (s) { s.hidden = !s.querySelector(".g-card:not([hidden])"); });
      cnt.textContent = (words.length || mv) ? shown + (shown === 1 ? " entry" : " entries") + " found" : GUIDE.length + " entries";
    }
    q.oninput = filter; sel.onchange = filter; filter();
    document.getElementById("gPrint").onclick = function () { Array.prototype.forEach.call($app.querySelectorAll(".g-card"), function (c) { c.open = true; }); window.print(); };
    var target = openId && document.getElementById("g-" + openId);
    if (target) target.scrollIntoView(); else window.scrollTo(0, 0);
  }

  // ---------- router ----------
  function route() {
    var p = location.hash.replace(/^#\/?/, "").split("/");
    if (RECERT && !REVIEWER && !S.rc && !S.cert && p[0] !== "help") return viewGate();
    switch (p[0]) {
      case "module": return viewModule(p[1]);
      case "scenarios": return viewScenarios(p[1]);
      case "guide": return viewGuide(p[1]);
      case "lesson": return viewLesson(p[1]);
      case "quiz": return viewQuiz(p[1]);
      case "assignment": return viewAssignment(p[1]);
      case "grades": return viewGrades();
      case "certificate": return viewCert();
      case "capstone": return viewCapstone();
      case "exam": return viewExam();
      case "help": return viewHelp();
      default: return viewDashboard();
    }
  }
  // Coach: pick up a capstone decision made since the last visit, and show new feedback on the dashboard.
  function coachSync() {
    if (!COACH_ON) return;
    if (CAP_REVIEW && S.c && !S.c.ok) window.COACH.capStatus().then(function (st) {
      if (!st.row || !S.c || st.row.requestedAt.slice(0, 10) < S.c.t) return;   // decision is for an older submission
      if (st.status === "pass") { S.c.ok = (st.row.reviewedAt || "").slice(0, 10); delete S.c.rev; save(); route(); }
      else if (st.status === "revise" && !S.c.rev) { S.c.rev = (st.row.reviewedAt || "").slice(0, 10); save(); route(); }
    });
  }
  var _dash = viewDashboard;
  viewDashboard = function () { _dash(); if (COACH_ON) window.COACH.news(document.getElementById("coachNews"), function (r) { return r.itemKey === "cap" ? "#/capstone" : /^asg-/.test(r.itemKey) ? "#/assignment/" + r.itemKey.slice(4) : "#/lesson/" + r.itemKey; }); };
  document.getElementById("brandName").textContent = CFG.programName;
  var bo = document.getElementById("brandOrg"); if (bo) bo.textContent = CFG.orgName;
  // Website edition: a way back to the Academy site from the course header.
  if (WEBSITE) {
    var tb = document.querySelector(".topbar");
    if (tb && !tb.querySelector(".site-link")) {
      var home = document.createElement("a");
      home.className = "site-link"; home.href = "/index.html"; home.setAttribute("aria-label", "Academy home");
      home.innerHTML = '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="18" height="18"><path d="M3 11.5 12 4l9 7.5M5.5 9.5V20h5v-5.5h3V20h5V9.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Academy home</span>';
      tb.appendChild(home);
    }
  }
  document.title = CFG.programName + (RECERT ? " (Recertification)" : "") + (REVIEWER ? " (Reviewer Edition)" : SAMPLE ? " (Free Sample)" : "") + " | " + CFG.orgName;
  if (SAMPLE) { var sbn = document.getElementById("brandName"); if (sbn) sbn.insertAdjacentHTML("beforeend", '<span class="rv-tag sample-tag">Free sample</span>'); }
  if (REVIEWER) {
    document.body.classList.add("reviewer");
    var rb = document.createElement("div"); rb.className = "reviewer-bar"; rb.setAttribute("role", "note");
    rb.innerHTML = "<b>Reviewer edition</b> Every module is unlocked and answers are shown. For managers, reviewers and presentations, not for learners.";
    document.querySelector(".topbar").insertAdjacentElement("afterend", rb);
    var bn = document.getElementById("brandName"); if (bn) bn.insertAdjacentHTML("beforeend", '<span class="rv-tag">Reviewer edition</span>');
  }
  var menuBtn = document.getElementById("menuBtn"), mq = window.matchMedia("(max-width: 900px)");
  function navShown() { return mq.matches ? document.body.classList.contains("nav-open") : !document.body.classList.contains("nav-collapsed"); }
  function syncMenuBtn() { var o = navShown(), t = o ? "Hide course menu" : "Show course menu"; menuBtn.setAttribute("aria-expanded", o ? "true" : "false"); menuBtn.setAttribute("aria-label", t); menuBtn.title = t; }
  try { if (localStorage.getItem("ctc-nav-collapsed") === "1") document.body.classList.add("nav-collapsed"); } catch (e) {}
  menuBtn.onclick = function () {
    if (mq.matches) { document.body.classList.toggle("nav-open"); }
    else { var c = document.body.classList.toggle("nav-collapsed"); try { localStorage.setItem("ctc-nav-collapsed", c ? "1" : "0"); } catch (e) {} }
    syncMenuBtn();
  };
  if (mq.addEventListener) mq.addEventListener("change", syncMenuBtn);
  syncMenuBtn();
  window.addEventListener("hashchange", function () { document.body.classList.remove("nav-open"); syncMenuBtn(); route(); document.getElementById("app").focus(); });
  window.addEventListener("beforeunload", function () { save(); SCORM.finish(); });
  window.addEventListener("pagehide", function () { save(); SCORM.finish(); });
  route();
  coachSync();
  report();
})();
