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
  // Branching simulations for the module quizzes (js/content/sims.js); SIMW = percent of the quiz score.
  var SIMW = CFG.simWeight == null ? 30 : CFG.simWeight;
  MODULES.forEach(function (m) { var s = m.built && (C.sims || {})[m.id]; if (s && s.length) m.sims = s; });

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
  // Capstones submitted before coach review started (Dec 10, 2026) count as approved.
  function capDone() { return !!S.c && (!CAP_REVIEW || !!S.c.ok || S.c.t < "2026-12-10"); }
  function capInReview() { return CAP_REVIEW && !capDone() && !!S.c; }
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

  // Key takeaways: a one-page notes summary at the end of every printed lesson (data in js/content/takeaways.js).
  function keySheet(l, num) {
    var k = (window.KEY_TAKEAWAYS || {})[l.id] || {}, m = l.module;
    var pts = k.points || l.objectives || [];
    var big = k.big || (l.takeaway ? l.takeaway.title : "");
    var logo = document.querySelector(".brand-mark");
    var h = '<section class="kt-sheet" aria-hidden="true"><header class="kt-head">' + (logo ? logo.outerHTML.replace('class="brand-mark"', 'class="kt-logo"') : "") +
      '<div><span class="kt-kicker">Key takeaways &middot; Module ' + m.number + ', Lesson ' + num + '</span><h2>' + esc(l.title) + '</h2><span class="kt-mod">' + esc(m.title) + '</span></div></header>';
    if (big) h += '<p class="kt-big"><b>The big idea</b>' + esc(big) + '</p>';
    h += '<div class="kt-cols"><div><h3>' + (k.points ? "Key takeaways" : "What you can now do") + '</h3><ol class="kt-pts">' + pts.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + '</ol></div>';
    if (k.terms && k.terms.length) h += '<div class="kt-terms"><h3>Terms and models</h3><dl>' + k.terms.map(function (x) { return "<dt>" + esc(x[0]) + "</dt><dd>" + esc(x[1]) + "</dd>"; }).join("") + '</dl></div>';
    h += '</div>';
    if (l.takeaway) h += '<p class="kt-tool"><b>Your job aid for this lesson:</b> ' + esc(l.takeaway.title) + ' (step 7 of the full lesson printout).</p>';
    var mine = S.n && S.n[l.id];
    if (mine) h += '<div class="kt-mine"><h3>My "Apply it" response</h3><p>' + esc(mine).replace(/\n/g, "<br>") + '</p></div>';
    if (k.reflect) h += '<div class="kt-reflect"><h3>Reflect</h3><p>' + esc(k.reflect) + '</p><div class="kt-lines"><span></span><span></span></div></div>';
    h += '<div class="kt-notes"><h3>My notes</h3><div class="kt-lines"><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div></div>';
    h += '<div class="kt-review"><b>Spaced review</b> (Lesson 2.8): <span>&#9744; Next day</span><span>&#9744; One week</span><span>&#9744; One month</span><span class="kt-date">Date printed: ' + esc(new Date().toLocaleDateString()) + '</span></div>';
    h += '<footer class="kt-foot">' + esc(CFG.programName) + ' &middot; ' + esc(CFG.orgName) + '</footer></section>';
    return h;
  }
  window.addEventListener("afterprint", function () { document.body.classList.remove("print-kt"); });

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
      h += '<section class="step"><h2><span class="sn">5</span> Apply it</h2><p>' + esc(l.apply.prompt) + '</p><textarea id="applyTxt" rows="5" placeholder="' + esc(l.apply.placeholder) + '">' + esc(S.n[l.id] || "") + '</textarea><small class="muted">' + (COACH_ON ? "Saved automatically. Submit it for review, and your coach replies here within 24 hours." : "Saved automatically. Only you can see this.") + '</small>' + sampleBox(l.apply.sample) + (COACH_ON ? '<div class="coach" id="coachBox"></div>' : "") + '</section>';
    }
    h += checkBlock(l);
    if (l.takeaway) h += '<section class="step takeaway"><h2><span class="sn">7</span> Take it to work: ' + esc(l.takeaway.title) + "</h2>" + l.takeaway.html + '<div class="kt-print"><button type="button" class="btn btn-2" onclick="window.print()">Print this lesson</button><button type="button" class="btn btn-2" id="ktPrint">Print key takeaways only</button><p class="muted">Every printout ends with a one-page Key Takeaways summary to keep as notes. Choose Save as PDF in the print window to keep a digital copy.</p></div></section>';
    var nextL = m.lessons[l.index + 1];
    var nextHref = nextL ? "#/lesson/" + nextL.id : m.scenarios ? "#/scenarios/" + m.id : (m.quiz ? "#/quiz/" + m.id : "#/module/" + m.id);
    h += '<div class="lesson-end"><button class="btn" id="doneBtn" ' + (lessonDone(l) ? "" : "disabled") + ">" + (lessonDone(l) ? "Continue" : "Complete lesson and continue") + '</button><p class="muted" id="doneHint">' + (lessonDone(l) ? "" : (l.type === "selfassess" ? "Save your self-assessment to complete this lesson." : "Answer every knowledge check question to complete this lesson.")) + "</p></div>";
    h += keySheet(l, num);
    $app.innerHTML = h;
    window.scrollTo(0, 0);
    var ktp = document.getElementById("ktPrint");
    if (ktp) ktp.onclick = function () { document.body.classList.add("print-kt"); window.print(); };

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
    h += '<div class="panel"><ul class="facts"><li><b>' + m.quiz.draw + "</b> questions drawn at random</li>" + (m.sims ? "<li>Plus <b>1</b> branching simulation, worth <b>" + SIMW + "%</b> of your score</li>" : "") + "<li><b>" + CFG.passMark + "%</b> to pass</li><li><b>" + left + "</b> of " + CFG.quizAttempts + " attempts remaining</li><li>Best score: <b>" + (rec.b ? rec.b + "%" : "none yet") + "</b></li></ul>";
    var inRem = S.x && S.x.rem && S.x.rem.mods.indexOf(m.id) > -1;
    if (inRem) h += remDone(m.id) ? '<p class="ok">Passed again for your exam review. <a href="#/exam">Back to the certification exam</a></p>' : '<p class="banner">Certification exam review: pass this quiz again to help unlock a new set of exam attempts.</p>';
    else if (rec.b >= CFG.passMark) h += '<p class="ok">You passed this quiz. You can retake it to raise your score if attempts remain.</p>';
    h += "</div>";
    if (left > 0) h += '<button class="btn" id="startQuiz">' + (rec.n ? "Start another attempt" : "Start the quiz") + "</button>";
    else if (rec.b < CFG.passMark) h += '<p class="banner">You have used all attempts. Contact your program administrator to request a reset.' + (REVIEW ? ' <button class="btn btn-2" id="resetQ">Reset attempts (review mode)</button>' : "") + "</p>";
    if (REVIEWER) h += '<section class="key-sec"><div class="key-head"><h2>Answer key: Module ' + m.number + ' quiz</h2><button class="btn btn-2 no-print" onclick="window.print()">Print answer key</button></div><p class="muted">All ' + m.quiz.pool.length + ' questions in this quiz\'s pool. Each attempt draws ' + m.quiz.draw + ' of them at random, and answer choices are shuffled, so letters on a learner\'s attempt may differ.</p>' + answerKey(m.quiz.pool) + '</section>' + (m.sims ? simKey(m) : "");
    $app.innerHTML = h;
    var r = document.getElementById("resetQ"); if (r) r.onclick = function () { delete S.q[m.id]; save(); viewQuiz(id); };
    var st = document.getElementById("startQuiz"); if (st) st.onclick = function () { runQuiz(m); };
  }

  function runQuiz(m) {
    var qs = shuffle(m.quiz.pool).slice(0, m.quiz.draw).map(function (q) {
      var order = shuffle(q.options.map(function (_, i) { return i; }));
      return { q: q, order: order };
    });
    var sim = m.sims ? m.sims[Math.floor(Math.random() * m.sims.length)] : null, simRun = null;
    var h = '<p class="crumb">Module ' + m.number + ' Quiz in progress</p><h1>Module ' + m.number + ' Quiz</h1><form id="quizForm">';
    if (sim) h += '<h2 class="quiz-part">Part 1: Questions</h2>';
    qs.forEach(function (x, qi) {
      h += '<fieldset class="q"><legend><span class="qn">' + (qi + 1) + ".</span> " + esc(x.q.q) + "</legend>";
      x.order.forEach(function (oi, pos) { h += '<label class="opt"><input type="radio" name="q' + qi + '" value="' + oi + '"> <span>' + letter(pos) + ". " + esc(x.q.options[oi]) + "</span></label>"; });
      h += "</fieldset>";
    });
    if (sim) h += '<h2 class="quiz-part">Part 2: Simulation</h2><p class="muted">Work through the situation one decision at a time. The simulation counts ' + SIMW + '% of your score.</p><div class="sim" id="simBox"></div>';
    h += '<p class="muted" id="qMsg" role="status"></p><button class="btn">Submit answers</button></form>';
    $app.innerHTML = h; window.scrollTo(0, 0);
    if (sim) simRun = simMount(document.getElementById("simBox"), sim);
    document.getElementById("quizForm").onsubmit = function (e) {
      e.preventDefault();
      var ans = qs.map(function (_, qi) { var s = $app.querySelector('input[name="q' + qi + '"]:checked'); return s ? +s.value : -1; });
      if (ans.indexOf(-1) > -1) { document.getElementById("qMsg").textContent = "Please answer every question before submitting."; return; }
      var right = ans.filter(function (a, qi) { return a === qs[qi].q.answer; }).length;
      if (simRun && !simRun.done()) { document.getElementById("qMsg").textContent = "Finish the simulation in Part 2 before submitting."; return; }
      var sPct = simRun ? simRun.pct() : null;
      var pct = Math.round(sPct == null ? 100 * right / qs.length : (100 * right / qs.length) * (100 - SIMW) / 100 + sPct * SIMW / 100);
      var rec = S.q[m.id] || { n: 0, b: 0 };
      rec.n += 1; rec.b = Math.max(rec.b, pct); rec.t = new Date().toISOString().slice(0, 10); if (pct >= CFG.passMark) rec.p = Date.now();
      S.q[m.id] = rec; checkRemediation(); save();
      var passed = pct >= CFG.passMark;
      var out = '<p class="crumb"><a href="#/module/' + m.id + '">Module ' + m.number + '</a> / Quiz results</p><h1>Your score: ' + pct + "%</h1>";
      out += '<p class="' + (passed ? "ok" : "banner") + '">' + (passed ? "You passed. " : "You need " + CFG.passMark + "% to pass. ") + right + " of " + qs.length + " questions correct" + (simRun ? ", simulation " + Math.round(sPct) + "%" : "") + ". Best score: " + rec.b + "%. Attempts used: " + rec.n + " of " + CFG.quizAttempts + ".</p>";
      out += "<h2>Review</h2>";
      qs.forEach(function (x, qi) {
        var ok = ans[qi] === x.q.answer;
        out += '<div class="review ' + (ok ? "good" : "bad") + '"><p><strong>' + (qi + 1) + ". " + esc(x.q.q) + "</strong></p><p>Your answer: " + esc(x.q.options[ans[qi]]) + (ok ? " &#10003;" : "") + "</p>" + (ok ? "" : "<p>Best answer: " + esc(x.q.options[x.q.answer]) + "</p>") + '<p class="muted">' + esc(x.q.explain) + "</p></div>";
      });
      if (simRun) out += simDebrief(sim, simRun.path());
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
    var h = RECERT ? '<h1>Grades</h1><p class="lead">Your renewal grade combines the practice portfolio and the recertification exam. The portfolio counts in full once submitted, because you can only submit it when it meets every rubric criterion.</p><table class="tbl"><thead><tr><th>Component</th><th>Weight</th><th>Status</th><th>Score</th></tr></thead><tbody>' : '<h1>Grades</h1><p class="lead">Your certification grade combines four components. ' + (CAP_REVIEW ? "Assignments count in full once submitted. The capstone counts in full once your coach approves it, which happens as long as every part is complete and on topic." : "Assignments and the capstone count in full once submitted, because you can only submit them when they meet every rubric criterion.") + '</p><table class="tbl"><thead><tr><th>Component</th><th>Weight</th><th>Status</th><th>Score</th></tr></thead><tbody>';
    if (!RECERT) h += "<tr><td>Module quizzes</td><td>" + w.quiz + "%</td><td>" + g.quizTaken + " of " + g.quizTotal + " taken</td><td>" + (g.quizAvg == null ? "&ndash;" : g.quizAvg + "%") + "</td></tr>";
    if (!RECERT) h += "<tr><td>Assignments</td><td>" + w.assignment + "%</td><td>" + g.asgDone + " of " + g.asgTotal + " submitted</td><td>" + (g.asgPct == null ? "&ndash;" : g.asgPct + "%") + "</td></tr>";
    h += "<tr><td>" + esc(CAP.title) + "</td><td>" + w.capstone + "%</td><td>" + (S.c ? (capInReview() ? (S.c.rev ? "Revise and resubmit" : "Under review (submitted " + esc(S.c.t) + ")") : (CAP_REVIEW ? "Approved " + esc(S.c.ok || S.c.t) : "Submitted " + esc(S.c.t))) : (capUnlocked() ? "Open" : "Opens after Module " + MODULES[MODULES.length - 1].number)) + "</td><td>" + (capDone() ? "100%" : "&ndash;") + "</td></tr>";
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
    // Academy Seal of Approval (seal 1, chosen by Milo Dec 15 2026). Source: brand/certificate/refresh-options/seals.py
    return "<svg class=\"cert-seal\" viewBox=\"0 0 200 200\" aria-hidden=\"true\" focusable=\"false\"><defs><linearGradient id=\"sag\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#f3d77e\"/><stop offset=\".45\" stop-color=\"#d4a640\"/><stop offset=\".7\" stop-color=\"#f0cf6e\"/><stop offset=\"1\" stop-color=\"#a87a22\"/></linearGradient><linearGradient id=\"san\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#14897f\"/><stop offset=\"1\" stop-color=\"#0b4f4c\"/></linearGradient><path id=\"sat\" d=\"M30,100 A70,70 0 0 1 170,100\"/><path id=\"sab\" d=\"M30,100 A70,70 0 0 0 170,100\"/></defs><path d=\"M100.0,1.0 L107.1,9.3 L115.5,2.2 L121.2,11.5 L130.6,5.8 L134.8,15.9 L144.9,11.8 L147.5,22.4 L158.2,19.9 L159.1,30.8 L170.0,30.0 L169.2,40.9 L180.1,41.8 L177.6,52.5 L188.2,55.1 L184.1,65.2 L194.2,69.4 L188.5,78.8 L197.8,84.5 L190.7,92.9 L199.0,100.0 L190.7,107.1 L197.8,115.5 L188.5,121.2 L194.2,130.6 L184.1,134.8 L188.2,144.9 L177.6,147.5 L180.1,158.2 L169.2,159.1 L170.0,170.0 L159.1,169.2 L158.2,180.1 L147.5,177.6 L144.9,188.2 L134.8,184.1 L130.6,194.2 L121.2,188.5 L115.5,197.8 L107.1,190.7 L100.0,199.0 L92.9,190.7 L84.5,197.8 L78.8,188.5 L69.4,194.2 L65.2,184.1 L55.1,188.2 L52.5,177.6 L41.8,180.1 L40.9,169.2 L30.0,170.0 L30.8,159.1 L19.9,158.2 L22.4,147.5 L11.8,144.9 L15.9,134.8 L5.8,130.6 L11.5,121.2 L2.2,115.5 L9.3,107.1 L1.0,100.0 L9.3,92.9 L2.2,84.5 L11.5,78.8 L5.8,69.4 L15.9,65.2 L11.8,55.1 L22.4,52.5 L19.9,41.8 L30.8,40.9 L30.0,30.0 L40.9,30.8 L41.8,19.9 L52.5,22.4 L55.1,11.8 L65.2,15.9 L69.4,5.8 L78.8,11.5 L84.5,2.2 L92.9,9.3Z\" fill=\"url(#sag)\"/><circle cx=\"100\" cy=\"100\" r=\"86\" fill=\"url(#san)\"/><circle cx=\"100\" cy=\"100\" r=\"82\" fill=\"none\" stroke=\"#f0cf6e\" stroke-width=\"1.2\"/><circle cx=\"100\" cy=\"100\" r=\"58\" fill=\"none\" stroke=\"#f0cf6e\" stroke-width=\"1.2\"/><text font-family=\"Arial, Helvetica, sans-serif\" font-size=\"11.5\" font-weight=\"700\" letter-spacing=\"1.6\" fill=\"#fff\" text-anchor=\"middle\"><textPath href=\"#sat\" startOffset=\"50%\">ACADEMY FOR TRAINING</textPath></text><text font-family=\"Arial, Helvetica, sans-serif\" font-size=\"11.5\" font-weight=\"700\" letter-spacing=\"1.6\" fill=\"#fff\" text-anchor=\"middle\" dominant-baseline=\"hanging\"><textPath href=\"#sab\" startOffset=\"50%\">&amp; DEVELOPMENT</textPath></text><path d=\"M30.0,94.8 L31.3,98.2 L34.9,98.4 L32.1,100.7 L33.1,104.2 L30.0,102.2 L26.9,104.2 L27.9,100.7 L25.1,98.4 L28.7,98.2Z\" fill=\"#f0cf6e\"/><path d=\"M170.0,94.8 L171.3,98.2 L174.9,98.4 L172.1,100.7 L173.1,104.2 L170.0,102.2 L166.9,104.2 L167.9,100.7 L165.1,98.4 L168.7,98.2Z\" fill=\"#f0cf6e\"/><circle cx=\"100\" cy=\"100\" r=\"54\" fill=\"url(#sag)\"/><circle cx=\"100\" cy=\"100\" r=\"49\" fill=\"#fffdf6\"/><text x=\"100\" y=\"80\" text-anchor=\"middle\" font-family=\"Arial, Helvetica, sans-serif\" font-size=\"8.5\" font-weight=\"700\" letter-spacing=\"2.2\" fill=\"#a87a22\">SEAL OF</text><text x=\"100\" y=\"107\" text-anchor=\"middle\" font-family=\"Georgia, serif\" font-size=\"25\" font-weight=\"700\" fill=\"#0b4f4c\">CCT</text><text x=\"100\" y=\"124\" text-anchor=\"middle\" font-family=\"Arial, Helvetica, sans-serif\" font-size=\"8.5\" font-weight=\"700\" letter-spacing=\"2.2\" fill=\"#a87a22\">APPROVAL</text><path d=\"M78 87 H122 M78 112 H122\" stroke=\"#d4a640\" stroke-width=\".8\"/></svg>";
  }
  // Signature: "M Gonzalez", traced from the signature image Milo chose on Dec 15 2026 (brand/certificate/signature-m-gonzalez.png) by brand/certificate/refresh-options/trace.py.
  var SIG = { w: 10068, h: 3808, d: "M5018 3805C5057 3800 5105 3785 5159 3761C5294 3701 5459 3575 5633 3398C5660 3371 5692 3338 5703 3324C5714 3311 5728 3296 5734 3290C5746 3279 5781 3239 5803 3212C5810 3203 5833 3175 5852 3151C5921 3066 5981 2983 6043 2886C6051 2875 6061 2858 6067 2850C6079 2831 6121 2758 6139 2723C6166 2674 6218 2567 6218 2562C6218 2560 6225 2543 6233 2526C6234 2523 6237 2516 6239 2510C6241 2503 6245 2492 6248 2484C6253 2471 6261 2448 6266 2428C6267 2423 6270 2414 6272 2410C6274 2405 6277 2395 6278 2387C6279 2380 6281 2373 6282 2372C6283 2371 6287 2353 6291 2332C6298 2297 6298 2290 6298 2251C6298 2227 6297 2202 6297 2193C6297 2180 6298 2177 6305 2167C6317 2151 6333 2138 6386 2102C6443 2064 6536 2004 6573 1981C6590 1970 6609 1958 6614 1955C6626 1947 6652 1931 6684 1912C6697 1905 6716 1894 6727 1887C6817 1833 6831 1826 6827 1836C6826 1837 6817 1851 6806 1866C6741 1958 6720 1996 6720 2028C6719 2041 6720 2045 6725 2051C6747 2080 6806 2065 6880 2012C6908 1993 6930 1973 6974 1930C7028 1877 7031 1877 7017 1931C7010 1958 7003 2009 7004 2023C7008 2066 7016 2089 7032 2109C7055 2137 7106 2143 7156 2124C7179 2115 7242 2084 7249 2077C7252 2075 7259 2070 7266 2066C7276 2060 7286 2053 7340 2014C7384 1984 7463 1923 7518 1878C7588 1822 7601 1812 7604 1812C7606 1812 7608 1813 7608 1815C7608 1817 7593 1845 7585 1857C7584 1859 7581 1866 7578 1872C7575 1878 7567 1894 7560 1907C7530 1960 7462 2093 7436 2148C7409 2207 7405 2216 7397 2232C7386 2258 7355 2341 7344 2377C7324 2440 7320 2463 7319 2506C7318 2539 7318 2543 7324 2560C7336 2594 7358 2608 7396 2608C7427 2608 7463 2592 7535 2548C7577 2522 7672 2449 7735 2393C7743 2386 7760 2372 7773 2361C7867 2280 8009 2146 8188 1966C8256 1898 8313 1842 8314 1842C8317 1842 8315 1848 8308 1864C8297 1887 8291 1905 8284 1936C8277 1969 8276 1988 8283 2013C8291 2043 8303 2058 8332 2073C8367 2090 8440 2087 8510 2064C8536 2056 8603 2030 8607 2027C8608 2026 8614 2023 8620 2021C8632 2017 8706 1980 8730 1967C8785 1936 8869 1887 8888 1874C8900 1866 8927 1848 8949 1833C8970 1819 8995 1802 9004 1795C9013 1788 9022 1782 9023 1782C9027 1782 9031 1792 9029 1800C9024 1823 8984 1896 8939 1962C8926 1982 8910 2005 8905 2013C8899 2022 8887 2039 8877 2052C8835 2108 8793 2172 8779 2200C8767 2225 8765 2236 8773 2244C8784 2256 8803 2251 8876 2215C8901 2203 8925 2192 8928 2191C8931 2190 8935 2188 8937 2187C8944 2182 9024 2152 9061 2141C9103 2129 9187 2124 9229 2133C9269 2141 9312 2160 9333 2181C9351 2197 9342 2215 9302 2244C9293 2250 9283 2257 9279 2260C9275 2263 9245 2286 9213 2310C9181 2334 9146 2360 9135 2368C9125 2377 9104 2393 9089 2404C9074 2416 9052 2434 9039 2444C9027 2454 9007 2470 8994 2480C8982 2490 8966 2503 8959 2510C8952 2516 8935 2530 8922 2541C8897 2561 8887 2569 8854 2598C8845 2607 8821 2627 8803 2643C8714 2722 8618 2812 8528 2903C8434 2998 8418 3015 8302 3150C8270 3187 8231 3235 8199 3277C8185 3297 8169 3317 8166 3322C8155 3335 8113 3400 8096 3429C8074 3465 8040 3533 8028 3564C8009 3615 8007 3626 8007 3671C8007 3711 8007 3711 8015 3728C8020 3737 8028 3750 8033 3756C8049 3773 8085 3794 8108 3800C8128 3805 8162 3809 8170 3807C8175 3806 8183 3805 8188 3805C8198 3804 8245 3793 8274 3783C8321 3768 8400 3728 8452 3694C8517 3650 8543 3631 8616 3572C8685 3516 8810 3396 8868 3330C8880 3316 8894 3301 8899 3296C8912 3283 8955 3234 8973 3212C9062 3102 9077 3083 9124 3017C9161 2967 9186 2929 9237 2848C9282 2777 9364 2622 9388 2562C9391 2554 9396 2543 9398 2536C9401 2529 9405 2519 9407 2513C9409 2508 9414 2493 9419 2481C9424 2468 9430 2450 9433 2440C9436 2429 9440 2417 9441 2413C9443 2406 9445 2399 9454 2362C9464 2319 9466 2306 9468 2280C9469 2263 9469 2240 9468 2221C9465 2188 9466 2180 9475 2167C9485 2152 9506 2135 9576 2090C9589 2081 9608 2068 9617 2062C9633 2051 9680 2020 9703 2006C9708 2003 9726 1991 9743 1981C9760 1970 9779 1958 9784 1954C9790 1951 9809 1939 9827 1929C9845 1918 9864 1907 9870 1903C9877 1899 9890 1891 9899 1886C9909 1880 9932 1866 9951 1855C9970 1844 9993 1831 10001 1826C10059 1794 10070 1786 10070 1776C10070 1763 10061 1761 10042 1772C10035 1777 10005 1794 9976 1811C9913 1846 9873 1869 9824 1898C9805 1910 9783 1923 9776 1927C9764 1934 9751 1942 9710 1968C9706 1971 9687 1983 9669 1994C9622 2024 9579 2052 9525 2088C9472 2124 9465 2127 9450 2127C9438 2127 9426 2120 9413 2106C9390 2081 9334 2054 9291 2047C9229 2038 9222 2038 9167 2047C9151 2050 9113 2061 9098 2068C9093 2070 9077 2077 9063 2083C9025 2099 8948 2139 8904 2165C8851 2196 8830 2204 8829 2194C8828 2192 8845 2171 8866 2147C8887 2123 8909 2096 8916 2088C8943 2056 8980 2011 8990 1999C9000 1988 9018 1965 9025 1954C9027 1951 9035 1940 9043 1929C9057 1910 9065 1898 9077 1880C9089 1860 9108 1829 9108 1828C9108 1828 9112 1819 9117 1809C9141 1756 9142 1711 9118 1698C9103 1690 9067 1697 9049 1711C9039 1718 9029 1735 9027 1747C9023 1770 9018 1774 8919 1834C8900 1846 8880 1858 8874 1862C8856 1874 8827 1891 8800 1905C8791 1910 8776 1919 8766 1923C8734 1941 8669 1974 8652 1981C8636 1988 8620 1995 8590 2007C8584 2010 8570 2015 8558 2018C8546 2022 8534 2026 8531 2027C8517 2033 8451 2044 8434 2045C8404 2045 8372 2033 8351 2016C8347 2012 8340 2003 8335 1995C8327 1982 8327 1979 8327 1957C8327 1940 8328 1929 8331 1920C8352 1860 8385 1810 8421 1783C8438 1770 8449 1765 8467 1761C8475 1759 8485 1756 8488 1755C8491 1753 8503 1750 8513 1747C8539 1739 8563 1731 8587 1722C8598 1718 8611 1713 8616 1711C8635 1705 8686 1677 8705 1662C8730 1643 8742 1630 8750 1612C8767 1574 8755 1542 8717 1529C8710 1526 8701 1524 8697 1524C8687 1524 8648 1534 8639 1538C8635 1540 8630 1542 8628 1542C8626 1542 8622 1544 8619 1546C8616 1548 8607 1553 8599 1557C8563 1576 8511 1616 8459 1664C8438 1683 8422 1700 8356 1777C8332 1804 8158 1977 8083 2048C8051 2078 8012 2114 7998 2128C7984 2142 7959 2164 7943 2178C7927 2192 7908 2210 7899 2217C7884 2232 7856 2256 7816 2291C7803 2302 7786 2316 7779 2322C7763 2336 7690 2394 7653 2422C7644 2429 7634 2436 7630 2439C7623 2444 7574 2477 7543 2498C7531 2505 7515 2515 7506 2519C7462 2541 7446 2547 7419 2549C7397 2550 7385 2545 7374 2529C7368 2520 7367 2516 7366 2497C7365 2484 7366 2469 7369 2458C7371 2449 7374 2433 7376 2424C7381 2403 7400 2348 7413 2316C7419 2302 7425 2287 7427 2282C7429 2277 7431 2271 7433 2268C7434 2265 7443 2246 7452 2224C7461 2203 7472 2178 7476 2170C7499 2121 7581 1959 7598 1930C7603 1921 7611 1907 7615 1900C7619 1892 7625 1881 7628 1876C7631 1870 7637 1860 7641 1852C7645 1844 7655 1829 7662 1817C7669 1805 7676 1792 7678 1788C7708 1737 7756 1654 7760 1647C7764 1642 7793 1592 7796 1586C7798 1583 7803 1574 7809 1567C7814 1559 7818 1552 7818 1551C7818 1550 7883 1441 7890 1430C7894 1423 7926 1371 7930 1364C7940 1348 7962 1312 7972 1296C7978 1286 7985 1274 7988 1270C7991 1265 7995 1258 7997 1254C8000 1250 8009 1235 8018 1220C8027 1206 8036 1191 8038 1187C8040 1184 8054 1160 8069 1136C8084 1111 8098 1089 8099 1087C8101 1085 8105 1078 8109 1072C8112 1066 8126 1042 8140 1020C8154 997 8177 959 8191 936C8205 913 8220 888 8224 882C8228 875 8239 858 8248 843C8265 816 8267 812 8309 744C8323 722 8340 694 8348 682C8356 670 8368 649 8376 636C8415 575 8433 544 8442 531C8447 522 8457 506 8464 494C8501 435 8530 388 8537 375C8540 370 8547 358 8553 348C8560 339 8571 320 8579 307C8587 294 8600 273 8608 260C8708 104 8728 62 8720 27C8718 18 8716 13 8710 9C8699 1 8686 -1 8671 2C8647 7 8623 35 8619 63C8618 70 8616 80 8613 86C8609 96 8576 161 8559 194C8542 226 8460 370 8455 376C8453 379 8408 453 8393 478C8381 498 8350 550 8346 557C8343 561 8334 577 8275 678C8200 806 8183 834 8172 852C8166 862 8155 880 8148 892C8141 904 8125 930 8113 950C8094 981 8026 1092 8019 1104C8018 1107 8007 1125 7996 1144C7952 1217 7943 1232 7919 1272C7881 1337 7872 1352 7868 1359C7867 1363 7861 1371 7857 1378C7847 1393 7751 1560 7749 1567C7748 1569 7743 1577 7738 1586C7732 1594 7728 1601 7728 1603C7728 1604 7726 1607 7724 1609C7722 1611 7718 1620 7714 1627C7709 1635 7702 1649 7696 1658C7691 1668 7683 1681 7679 1688C7642 1756 7640 1760 7619 1778C7608 1788 7590 1803 7579 1811C7568 1819 7537 1844 7510 1865C7483 1886 7454 1908 7445 1914C7437 1921 7418 1934 7404 1944C7362 1976 7340 1990 7279 2029C7248 2048 7208 2069 7170 2085C7143 2097 7098 2100 7080 2091C7069 2086 7059 2070 7057 2053C7054 2033 7063 1982 7076 1934C7083 1912 7108 1841 7114 1828C7116 1824 7121 1812 7126 1801C7130 1790 7136 1775 7139 1768C7150 1746 7156 1729 7155 1723C7155 1719 7153 1710 7149 1704C7144 1694 7144 1691 7146 1681C7150 1663 7147 1625 7141 1613C7129 1589 7099 1581 7069 1593C7038 1605 6991 1647 6927 1718C6903 1745 6883 1765 6875 1770C6867 1775 6836 1793 6806 1810C6740 1848 6694 1874 6674 1887C6666 1892 6650 1901 6640 1907C6630 1912 6616 1921 6609 1925C6593 1935 6551 1961 6540 1968C6536 1971 6517 1983 6499 1994C6452 2024 6417 2046 6359 2085C6302 2124 6296 2127 6280 2127C6268 2127 6263 2124 6240 2103C6211 2077 6162 2054 6122 2047C6059 2038 6050 2038 5997 2047C5981 2050 5942 2062 5928 2068C5923 2070 5907 2077 5893 2083C5856 2099 5777 2140 5734 2165C5681 2196 5660 2204 5659 2194C5658 2192 5675 2171 5696 2147C5717 2123 5739 2096 5746 2087C5753 2079 5770 2059 5783 2043C5837 1979 5842 1972 5857 1952C5860 1947 5867 1937 5873 1930C5882 1917 5897 1895 5912 1872C5948 1816 5965 1773 5965 1740C5966 1701 5946 1687 5906 1698C5880 1705 5863 1722 5857 1748C5855 1755 5852 1764 5851 1768C5847 1777 5847 1780 5852 1780C5858 1780 5862 1790 5858 1803C5852 1829 5817 1892 5770 1961C5729 2022 5721 2034 5702 2060C5642 2139 5598 2212 5598 2230C5598 2242 5607 2250 5619 2249C5631 2249 5651 2242 5708 2214C5732 2202 5755 2192 5758 2191C5761 2190 5765 2188 5767 2187C5771 2184 5839 2157 5859 2151C5894 2140 5905 2137 5924 2135C5935 2133 5952 2131 5960 2129C5994 2124 6058 2130 6096 2142C6126 2152 6165 2177 6171 2190C6177 2204 6165 2220 6132 2244C6123 2250 6113 2257 6109 2260C6105 2263 6075 2286 6042 2311C6009 2335 5969 2366 5953 2378C5937 2390 5917 2406 5908 2413C5899 2420 5882 2434 5869 2444C5857 2454 5837 2470 5824 2480C5812 2490 5796 2503 5789 2510C5782 2516 5765 2530 5752 2541C5726 2562 5724 2563 5664 2616C5560 2707 5503 2760 5424 2837C5320 2939 5250 3014 5160 3117C5054 3240 4980 3339 4925 3431C4908 3459 4878 3516 4878 3520C4878 3521 4876 3525 4873 3529C4871 3533 4866 3545 4862 3556C4858 3567 4854 3578 4852 3580C4851 3583 4847 3595 4844 3608C4838 3628 4837 3635 4837 3671V3711L4846 3730C4866 3770 4910 3797 4968 3806C4980 3807 4991 3808 4993 3808C4995 3808 5006 3806 5018 3805ZM4983 3740C4972 3738 4945 3729 4935 3723C4878 3690 4876 3627 4930 3508C4935 3499 4939 3488 4941 3486C4943 3483 4950 3470 4958 3456C4988 3400 5061 3294 5118 3223C5164 3166 5260 3054 5277 3038C5282 3033 5297 3017 5311 3001C5340 2969 5431 2877 5476 2833C5524 2787 5560 2752 5576 2738C5650 2670 5682 2641 5699 2627C5705 2622 5721 2608 5736 2596C5750 2583 5779 2558 5802 2540C5824 2522 5847 2502 5854 2496C5861 2490 5877 2477 5890 2467C5904 2457 5930 2436 5949 2421C5986 2391 6110 2298 6137 2278C6171 2254 6179 2250 6188 2250C6202 2250 6207 2254 6212 2276C6216 2293 6216 2296 6212 2320C6210 2334 6205 2354 6203 2364C6196 2388 6188 2416 6185 2426C6184 2430 6180 2442 6176 2453C6169 2475 6147 2538 6143 2546C6142 2548 6137 2560 6132 2572C6119 2604 6115 2613 6091 2661C6058 2728 6027 2786 6006 2820C6004 2822 6000 2829 5995 2837C5991 2845 5981 2860 5973 2872C5966 2884 5956 2899 5951 2907C5912 2969 5844 3064 5808 3108C5803 3114 5793 3127 5786 3137C5773 3154 5743 3189 5702 3238C5643 3307 5533 3421 5477 3469C5407 3531 5383 3551 5334 3588C5261 3642 5173 3694 5117 3716C5107 3719 5095 3724 5091 3726C5086 3728 5077 3731 5071 3732C5064 3733 5050 3736 5039 3738C5020 3742 4997 3743 4983 3740ZM8153 3740C8142 3738 8115 3729 8106 3724C8064 3700 8053 3664 8067 3599C8071 3576 8097 3510 8111 3486C8112 3483 8116 3476 8120 3470C8143 3428 8154 3410 8188 3360C8209 3329 8231 3297 8263 3256C8280 3233 8284 3229 8318 3186C8347 3151 8430 3055 8453 3031C8464 3020 8479 3003 8488 2993C8535 2942 8676 2802 8747 2737C8754 2731 8774 2712 8792 2696C8810 2679 8836 2656 8849 2644C8863 2633 8880 2618 8888 2611C8927 2576 9026 2493 9055 2471C9066 2463 9092 2442 9114 2425C9154 2393 9207 2353 9275 2302C9344 2250 9348 2248 9362 2250C9375 2252 9377 2255 9382 2276C9386 2293 9386 2296 9382 2320C9376 2358 9365 2397 9341 2470C9329 2503 9298 2584 9293 2594C9292 2596 9288 2605 9284 2613C9222 2751 9106 2943 9003 3077C8983 3102 8978 3108 8948 3146C8874 3240 8770 3354 8679 3440C8601 3513 8507 3589 8437 3635C8390 3665 8322 3702 8287 3716C8277 3719 8265 3724 8259 3726C8254 3728 8245 3731 8239 3732C8234 3733 8220 3736 8209 3738C8190 3742 8167 3743 8153 3740ZM1262 3145C1274 3138 1277 3130 1275 3106C1272 3042 1275 2956 1283 2918C1284 2911 1287 2898 1288 2888C1289 2878 1291 2868 1293 2864C1294 2861 1298 2848 1300 2836C1305 2813 1310 2796 1317 2772C1319 2764 1322 2755 1323 2751C1331 2723 1333 2716 1345 2682C1357 2651 1361 2639 1363 2630C1364 2626 1369 2614 1374 2604C1379 2593 1383 2583 1383 2581C1383 2579 1386 2571 1389 2563C1403 2530 1413 2503 1413 2500C1413 2498 1420 2483 1428 2466C1436 2449 1443 2433 1443 2431C1443 2428 1450 2413 1458 2396C1466 2379 1473 2363 1473 2361C1473 2358 1482 2338 1493 2316C1504 2293 1513 2273 1513 2270C1513 2268 1515 2263 1518 2261C1521 2258 1523 2254 1523 2251C1523 2248 1534 2223 1548 2196C1562 2168 1573 2143 1573 2140C1573 2138 1575 2133 1578 2131C1581 2128 1583 2124 1583 2121C1583 2118 1585 2113 1588 2111C1591 2108 1593 2104 1593 2101C1593 2098 1595 2093 1598 2091C1601 2088 1603 2084 1603 2081C1603 2078 1605 2073 1608 2071C1611 2068 1613 2064 1613 2061C1613 2058 1615 2053 1618 2051C1621 2048 1623 2044 1623 2041C1623 2038 1625 2033 1628 2031C1631 2028 1633 2024 1633 2021C1633 2018 1635 2013 1638 2011C1641 2008 1643 2004 1643 2001C1643 1997 1656 1969 1679 1925C1682 1919 1686 1913 1689 1910C1691 1908 1693 1903 1693 1901C1693 1898 1695 1894 1697 1891C1700 1889 1704 1882 1707 1877C1710 1871 1721 1848 1733 1826C1764 1765 1764 1766 1768 1761C1772 1756 1775 1750 1797 1708C1805 1691 1814 1676 1816 1672C1822 1666 1823 1664 1847 1616C1856 1599 1865 1583 1868 1581C1871 1578 1879 1563 1887 1547C1895 1531 1904 1516 1906 1512C1912 1507 1914 1502 1932 1468C1937 1457 1945 1444 1950 1439C1954 1434 1958 1428 1958 1426C1958 1424 1962 1417 1968 1411C1974 1404 1978 1398 1978 1396C1978 1394 1982 1387 1988 1381C1993 1376 2000 1366 2003 1361C2006 1355 2013 1346 2018 1340C2024 1334 2028 1328 2028 1326C2028 1324 2035 1315 2043 1306C2051 1297 2058 1288 2058 1286C2058 1283 2064 1275 2071 1267C2079 1260 2087 1250 2089 1246C2091 1242 2100 1229 2110 1218C2120 1207 2128 1197 2128 1195C2128 1193 2135 1185 2143 1176C2151 1168 2160 1156 2163 1151C2166 1145 2174 1135 2181 1127C2188 1120 2195 1110 2197 1106C2199 1102 2206 1093 2212 1086C2218 1079 2225 1070 2227 1066C2229 1062 2236 1053 2242 1046C2248 1039 2255 1030 2257 1026C2259 1022 2266 1013 2272 1006C2278 999 2285 990 2288 985C2290 980 2295 973 2299 970C2303 966 2309 958 2312 952C2316 946 2323 936 2328 930C2334 924 2338 918 2338 916C2338 914 2342 907 2348 901C2353 896 2360 886 2363 881C2366 875 2373 866 2378 860C2384 854 2388 848 2388 846C2388 844 2392 837 2398 831C2404 824 2408 818 2408 816C2408 814 2412 807 2418 801C2424 794 2428 788 2428 787C2428 786 2433 779 2439 771C2444 764 2452 753 2456 747C2460 741 2467 729 2473 721C2479 712 2485 702 2487 697C2489 692 2495 684 2500 679C2504 674 2508 668 2508 666C2508 664 2512 658 2516 653C2521 647 2528 635 2533 626C2538 616 2544 606 2546 602C2552 596 2552 596 2582 536C2594 514 2603 493 2603 491C2603 489 2605 482 2608 476C2616 457 2613 419 2603 408C2589 394 2564 395 2537 412C2520 422 2457 483 2447 499C2444 504 2433 517 2424 527C2415 537 2408 547 2408 549C2408 551 2404 557 2398 563C2393 568 2386 578 2383 583C2380 589 2373 598 2368 604C2362 610 2358 616 2358 618C2358 620 2354 627 2348 633C2342 640 2338 646 2338 648C2338 650 2334 656 2330 661C2325 667 2317 679 2312 690C2307 700 2301 711 2298 713C2295 716 2290 723 2287 728C2277 749 2272 759 2267 764C2262 770 2255 781 2247 800C2244 804 2240 811 2237 814C2232 820 2226 830 2216 851C2213 856 2209 862 2207 864C2205 866 2198 877 2193 888C2188 899 2181 911 2178 913C2175 916 2168 928 2162 939C2145 974 2142 979 2136 985C2134 988 2127 999 2122 1010C2117 1020 2111 1031 2108 1033C2105 1036 2103 1040 2103 1043C2103 1046 2101 1051 2098 1053C2095 1056 2088 1067 2083 1078C2078 1089 2071 1100 2068 1103C2065 1106 2063 1110 2063 1113C2063 1116 2061 1121 2058 1123C2055 1126 2046 1142 2038 1158C2030 1175 2021 1190 2019 1192C2017 1194 2013 1200 2010 1206C2007 1211 2000 1226 1993 1238C1986 1251 1979 1265 1976 1271C1973 1276 1969 1282 1967 1284C1965 1286 1956 1301 1948 1318C1940 1335 1931 1350 1929 1352C1927 1354 1923 1360 1920 1366C1910 1387 1904 1397 1896 1405C1892 1411 1888 1416 1888 1418C1888 1420 1884 1427 1878 1433C1872 1440 1868 1446 1868 1447C1868 1452 1850 1479 1839 1492C1833 1499 1828 1506 1828 1508C1828 1510 1824 1517 1818 1523C1812 1530 1808 1536 1808 1538C1808 1540 1801 1549 1793 1559C1785 1568 1778 1577 1778 1579C1778 1581 1772 1589 1765 1597C1757 1604 1749 1614 1747 1619C1745 1623 1731 1640 1715 1656C1700 1672 1688 1687 1688 1689C1688 1691 1679 1702 1668 1713C1658 1724 1646 1738 1643 1743C1640 1749 1629 1762 1618 1773C1607 1784 1596 1798 1593 1803C1590 1809 1577 1823 1565 1836C1553 1848 1540 1864 1537 1870C1533 1876 1519 1892 1507 1905C1494 1918 1480 1934 1477 1940C1473 1945 1457 1964 1441 1980C1425 1997 1410 2015 1406 2021C1403 2026 1382 2049 1361 2071C1340 2093 1320 2115 1316 2120C1309 2132 1183 2259 1136 2303C1097 2339 1067 2365 1053 2374C1048 2378 1038 2385 1031 2391C1025 2397 1014 2404 1007 2408C1001 2412 990 2419 985 2422C948 2446 916 2453 892 2442C871 2433 863 2407 871 2371C872 2364 874 2352 876 2344C878 2332 884 2312 891 2287C894 2278 899 2264 907 2241C909 2234 912 2225 913 2220C914 2216 919 2204 924 2194C929 2183 933 2173 933 2171C933 2169 938 2157 943 2146C948 2134 953 2123 953 2120C953 2117 955 2113 958 2111C961 2108 963 2104 963 2101C963 2098 981 2060 1004 2015C1057 1910 1054 1916 1059 1910C1061 1908 1063 1903 1063 1900C1063 1898 1065 1893 1068 1891C1071 1888 1080 1872 1088 1856C1096 1839 1105 1823 1108 1821C1111 1818 1120 1802 1128 1786C1136 1769 1145 1753 1148 1751C1151 1748 1158 1737 1163 1726C1168 1714 1175 1704 1177 1702C1179 1700 1183 1694 1186 1688C1189 1683 1194 1673 1198 1666C1202 1659 1207 1649 1210 1643C1213 1638 1217 1632 1219 1630C1221 1628 1228 1617 1233 1606C1238 1595 1245 1583 1248 1581C1251 1578 1258 1567 1263 1556C1268 1545 1275 1533 1278 1531C1281 1528 1288 1517 1293 1506C1298 1495 1305 1483 1308 1481C1311 1478 1318 1467 1323 1456C1328 1445 1335 1433 1338 1431C1341 1428 1348 1417 1353 1406C1358 1395 1365 1383 1368 1381C1371 1378 1378 1367 1383 1356C1388 1345 1395 1333 1398 1331C1401 1328 1408 1317 1413 1306C1418 1295 1425 1283 1428 1281C1431 1278 1438 1267 1443 1256C1448 1244 1455 1234 1457 1232C1459 1230 1463 1224 1466 1218C1469 1213 1474 1203 1478 1196C1482 1189 1487 1179 1490 1173C1493 1168 1497 1162 1499 1160C1501 1158 1507 1148 1512 1137C1517 1127 1524 1116 1526 1112C1532 1106 1535 1102 1552 1066C1558 1055 1565 1044 1568 1041C1571 1038 1573 1034 1573 1031C1573 1028 1575 1023 1578 1021C1584 1016 1693 797 1693 791C1693 789 1697 778 1702 768C1707 757 1712 745 1713 741C1714 737 1717 726 1719 718C1731 674 1733 664 1730 646C1727 631 1726 629 1714 618C1702 608 1699 607 1689 607C1670 606 1649 611 1633 620C1618 628 1582 656 1551 682C1525 704 1405 827 1393 843C1387 851 1371 869 1358 883C1344 898 1330 914 1327 920C1323 925 1312 939 1301 950C1291 961 1280 975 1276 980C1273 986 1263 998 1254 1007C1246 1016 1236 1028 1233 1033C1230 1039 1218 1053 1208 1064C1197 1076 1188 1087 1188 1089C1188 1091 1180 1101 1170 1111C1161 1122 1150 1135 1146 1140C1143 1146 1133 1158 1124 1167C1116 1176 1106 1188 1103 1193C1100 1199 1091 1210 1083 1218C1075 1226 1066 1238 1062 1244C1059 1251 1051 1261 1044 1267C1038 1273 1031 1282 1028 1287C1026 1292 1016 1305 1006 1316C996 1327 988 1337 988 1339C988 1341 982 1349 975 1357C967 1364 959 1374 957 1378C955 1383 948 1392 942 1398C936 1405 929 1414 927 1419C925 1423 918 1432 911 1440C904 1447 896 1458 893 1463C890 1469 880 1481 873 1489C865 1498 858 1507 858 1509C858 1510 851 1519 843 1529C835 1538 828 1547 828 1549C828 1550 821 1559 813 1569C805 1578 798 1587 798 1589C798 1590 791 1599 783 1609C775 1618 768 1627 768 1629C768 1630 761 1639 753 1649C745 1658 738 1667 738 1669C738 1670 731 1679 723 1689C715 1698 708 1707 708 1709C708 1711 704 1717 698 1723C693 1728 686 1738 683 1743C680 1749 673 1758 668 1763C663 1769 656 1778 652 1785C649 1791 643 1799 639 1802C635 1806 630 1812 628 1817C626 1822 618 1832 611 1840C604 1848 598 1856 598 1858C598 1860 591 1869 583 1878C575 1887 568 1896 568 1898C568 1900 564 1907 558 1913C553 1918 546 1928 543 1933C540 1939 533 1948 528 1954C522 1960 518 1966 518 1968C518 1970 511 1979 503 1988C495 1997 488 2006 488 2008C488 2010 484 2017 478 2023C473 2030 468 2036 468 2037C468 2038 461 2047 453 2057C445 2067 438 2077 438 2078C438 2081 428 2094 411 2113C409 2116 406 2120 404 2123C403 2126 400 2128 399 2129C394 2131 395 2123 401 2118C403 2116 406 2112 406 2109C406 2107 408 2102 410 2099C413 2096 419 2085 424 2074C429 2064 435 2053 438 2051C441 2048 448 2037 453 2026C458 2015 465 2004 468 2001C471 1998 473 1994 473 1991C473 1988 475 1983 478 1981C481 1978 487 1967 492 1957C497 1947 504 1936 506 1932C512 1926 515 1922 532 1886C538 1875 545 1864 548 1861C551 1858 559 1843 567 1827C575 1811 584 1796 586 1792C592 1786 595 1782 612 1746C618 1735 625 1724 628 1721C631 1718 633 1714 633 1711C633 1708 635 1703 638 1701C641 1698 648 1686 654 1675C671 1640 674 1635 679 1629C682 1626 693 1606 704 1584C714 1563 725 1543 728 1541C731 1538 733 1534 733 1531C733 1528 735 1523 738 1521C741 1518 754 1494 768 1466C782 1438 795 1413 798 1411C801 1408 803 1404 803 1401C803 1398 805 1393 808 1391C811 1388 813 1384 813 1381C813 1378 815 1373 818 1371C821 1368 823 1364 823 1361C823 1358 825 1353 828 1351C831 1348 833 1344 833 1341C833 1338 835 1333 838 1331C841 1328 843 1324 843 1321C843 1318 845 1313 848 1311C851 1308 853 1304 853 1301C853 1298 855 1293 858 1291C861 1288 863 1284 863 1281C863 1279 872 1258 883 1236C894 1213 903 1193 903 1191C903 1189 907 1178 912 1168C917 1157 922 1145 923 1141C924 1137 927 1126 929 1118C945 1061 948 1034 942 1014C933 988 923 979 899 974C884 970 851 984 817 1007C814 1010 810 1012 809 1012C808 1012 799 1018 790 1025C780 1032 767 1042 760 1047C735 1065 699 1093 690 1101C686 1105 676 1113 670 1117C663 1122 627 1149 589 1178C551 1207 515 1234 509 1237C504 1240 491 1250 480 1258C469 1266 460 1272 459 1272C458 1272 452 1276 444 1282C437 1287 430 1292 429 1292C428 1292 422 1296 415 1302C408 1307 397 1314 390 1317C384 1320 377 1325 374 1327C372 1330 360 1336 349 1342C338 1348 328 1354 326 1356C321 1359 262 1388 253 1391C250 1392 239 1397 229 1402C219 1408 208 1412 205 1412C202 1412 195 1414 190 1417C185 1420 173 1423 164 1424C154 1426 142 1428 136 1430C118 1434 92 1429 80 1418C68 1407 58 1386 58 1372C59 1362 60 1354 68 1321C70 1315 77 1298 84 1283C97 1257 99 1250 98 1233C98 1216 81 1208 56 1212C36 1215 25 1224 16 1243C12 1251 8 1263 7 1268C7 1274 5 1288 3 1301C0 1325 1 1340 7 1370C11 1391 14 1396 36 1419C52 1435 56 1438 73 1443C105 1453 119 1453 170 1443C182 1441 195 1437 198 1436C202 1434 208 1432 211 1432C214 1432 230 1425 247 1417C263 1409 278 1402 279 1402C283 1402 308 1390 313 1385C315 1384 330 1375 347 1367C363 1359 379 1350 382 1347C384 1345 392 1339 399 1335C405 1331 416 1325 421 1322C427 1318 437 1312 443 1309C449 1305 466 1294 480 1283C506 1264 518 1256 542 1241C549 1237 559 1229 565 1223C572 1217 581 1210 587 1207C592 1204 608 1193 621 1182C646 1164 656 1157 682 1141C688 1137 697 1130 702 1127C706 1124 715 1118 721 1114C727 1110 738 1103 746 1098C779 1075 785 1072 789 1072C792 1072 800 1070 806 1068C817 1065 819 1065 826 1069C831 1071 837 1076 841 1080C847 1087 848 1090 848 1106C848 1115 846 1130 844 1138C842 1146 839 1157 838 1162C837 1167 833 1177 829 1185C826 1193 823 1201 823 1203C823 1206 818 1217 813 1228C808 1240 803 1251 803 1253C803 1256 794 1276 783 1298C772 1321 763 1341 763 1344C763 1346 761 1351 758 1353C755 1356 753 1360 753 1363C753 1366 751 1371 748 1373C745 1376 743 1380 743 1383C743 1386 741 1391 738 1393C735 1396 733 1400 733 1403C733 1406 731 1411 728 1413C725 1416 723 1420 723 1423C723 1426 721 1431 718 1433C715 1436 713 1440 713 1443C713 1446 711 1451 708 1453C705 1456 703 1460 703 1463C703 1466 701 1471 698 1473C695 1476 693 1480 693 1483C693 1486 691 1491 688 1493C685 1496 683 1500 683 1503C683 1506 681 1511 678 1513C675 1516 660 1545 643 1578C626 1612 611 1641 608 1643C605 1646 603 1650 603 1653C603 1656 601 1661 598 1663C595 1666 584 1685 574 1707C563 1728 552 1748 549 1752C544 1758 543 1760 519 1808C510 1825 501 1841 498 1843C495 1846 493 1850 493 1853C493 1856 491 1861 488 1863C485 1866 478 1878 472 1889C455 1924 452 1929 447 1935C444 1938 435 1953 428 1968C421 1983 412 1998 409 2002C404 2008 401 2013 385 2046C379 2057 372 2068 370 2072C364 2078 361 2083 345 2116C339 2127 332 2138 330 2142C324 2148 321 2152 304 2188C298 2199 291 2211 288 2213C285 2216 276 2232 268 2248C260 2265 251 2281 248 2283C245 2286 238 2298 232 2309C215 2344 212 2349 206 2355C204 2358 197 2369 192 2380C187 2390 181 2401 178 2403C175 2406 168 2418 162 2429C145 2464 142 2469 137 2475C134 2478 126 2492 120 2505C109 2525 108 2531 107 2546C107 2562 107 2563 117 2571C132 2584 137 2585 146 2574C150 2570 158 2557 163 2546C168 2535 175 2524 178 2521C181 2518 183 2514 183 2511C183 2509 186 2503 190 2498C195 2493 198 2488 198 2486C198 2484 203 2477 208 2471C214 2464 218 2458 218 2456C218 2454 223 2447 228 2441C234 2434 238 2428 238 2426C238 2424 243 2417 248 2411C254 2404 258 2398 258 2396C258 2394 262 2387 268 2381C274 2374 278 2368 278 2366C278 2364 282 2357 288 2351C294 2344 298 2338 298 2336C298 2334 302 2327 308 2321C314 2314 318 2308 318 2306C318 2304 322 2297 328 2291C334 2284 338 2278 338 2276C338 2274 342 2267 348 2261C354 2254 358 2248 358 2246C358 2244 363 2237 368 2231C374 2224 378 2218 378 2216C378 2214 383 2207 388 2201C394 2194 398 2188 398 2187C398 2186 405 2176 413 2166C421 2156 428 2146 428 2145C428 2143 432 2137 438 2131C444 2124 448 2118 448 2116C448 2114 452 2107 458 2101C463 2096 470 2086 473 2081C476 2075 483 2066 488 2060C494 2054 498 2048 498 2046C498 2044 502 2037 508 2031C514 2024 518 2018 518 2017C518 2016 525 2006 533 1996C541 1986 548 1976 548 1975C548 1973 552 1967 558 1961C564 1954 568 1948 568 1946C568 1944 572 1937 578 1931C583 1926 590 1916 593 1911C596 1905 603 1896 608 1890C614 1884 618 1878 618 1876C618 1874 625 1865 633 1856C641 1847 648 1838 648 1836C648 1834 655 1825 663 1816C671 1807 678 1798 678 1796C678 1794 685 1785 693 1775C701 1766 708 1757 708 1755C708 1754 715 1745 723 1735C731 1726 738 1717 738 1715C738 1714 745 1705 753 1695C761 1686 768 1677 768 1675C768 1674 775 1665 783 1655C791 1646 798 1637 798 1635C798 1634 805 1625 813 1615C821 1606 828 1597 828 1595C828 1594 835 1585 843 1575C851 1566 858 1557 858 1555C858 1553 867 1542 878 1530C889 1518 898 1507 898 1505C898 1503 904 1495 911 1487C919 1480 927 1470 929 1465C931 1461 940 1449 949 1440C958 1431 967 1420 969 1416C971 1412 980 1399 990 1388C1000 1377 1008 1367 1008 1365C1008 1363 1015 1355 1023 1346C1031 1338 1040 1326 1044 1320C1047 1313 1055 1303 1062 1297C1068 1291 1076 1281 1078 1276C1081 1271 1091 1259 1100 1249C1109 1239 1120 1226 1123 1221C1126 1215 1137 1203 1146 1193C1155 1183 1166 1170 1169 1164C1173 1159 1184 1145 1195 1134C1205 1123 1216 1109 1220 1104C1223 1098 1237 1082 1249 1069C1262 1056 1276 1040 1279 1034C1283 1028 1297 1012 1309 999C1322 986 1335 971 1339 965C1342 960 1368 932 1396 902C1424 873 1449 846 1451 842C1461 827 1550 747 1575 731C1594 720 1612 717 1622 723C1625 725 1628 729 1628 730C1628 739 1616 770 1605 793C1599 807 1593 821 1593 824C1593 826 1591 831 1588 833C1585 836 1583 840 1583 843C1583 846 1581 851 1578 853C1575 856 1573 860 1573 863C1573 866 1571 871 1568 873C1565 876 1563 880 1563 883C1563 886 1561 891 1558 893C1555 896 1553 900 1553 903C1553 906 1551 910 1549 913C1544 918 1542 921 1519 968C1510 985 1501 1001 1498 1003C1495 1006 1493 1010 1493 1013C1493 1016 1491 1021 1488 1023C1485 1026 1479 1037 1474 1047C1469 1057 1462 1068 1460 1072C1454 1078 1451 1082 1434 1118C1428 1129 1421 1141 1418 1143C1415 1146 1408 1157 1403 1168C1398 1179 1391 1191 1388 1193C1385 1196 1378 1207 1373 1218C1368 1230 1361 1240 1359 1242C1357 1244 1353 1250 1350 1256C1347 1261 1342 1271 1338 1278C1334 1285 1329 1295 1327 1300C1324 1304 1320 1311 1317 1314C1312 1320 1306 1330 1296 1351C1293 1356 1289 1362 1287 1364C1285 1366 1279 1376 1274 1387C1269 1397 1262 1408 1260 1412C1254 1418 1251 1423 1235 1456C1229 1467 1222 1478 1220 1482C1214 1488 1211 1492 1194 1528C1188 1539 1181 1550 1178 1553C1175 1556 1173 1560 1173 1563C1173 1566 1171 1571 1168 1573C1165 1576 1156 1592 1147 1609C1125 1653 1122 1658 1118 1663C1114 1668 1115 1666 1078 1738C1064 1766 1050 1794 1047 1799C1044 1805 1040 1811 1037 1814C1035 1816 1033 1821 1033 1824C1033 1826 1031 1831 1028 1833C1025 1836 1023 1840 1023 1843C1023 1846 1021 1851 1018 1853C1015 1856 1013 1860 1013 1863C1013 1866 1011 1871 1008 1873C1005 1876 1003 1880 1003 1883C1003 1886 1001 1891 998 1893C995 1896 993 1900 993 1903C993 1906 991 1911 988 1913C985 1916 983 1920 983 1923C983 1926 981 1931 978 1933C975 1936 973 1940 973 1943C973 1946 962 1971 948 1998C934 2026 923 2050 923 2052C923 2054 921 2060 918 2066C916 2071 909 2086 903 2097C898 2109 893 2121 893 2123C893 2125 888 2137 883 2148C878 2160 873 2171 873 2173C873 2175 870 2183 867 2190C864 2198 860 2208 859 2212C858 2217 856 2223 854 2227C852 2230 848 2239 847 2246C845 2253 842 2264 839 2272C830 2303 828 2311 823 2336C822 2344 820 2351 819 2352C818 2353 818 2373 818 2396C818 2461 825 2478 861 2496C875 2502 876 2503 899 2501C914 2500 926 2498 929 2496C932 2494 937 2492 940 2492C947 2492 983 2475 991 2468C995 2464 1005 2457 1032 2441C1038 2437 1050 2428 1058 2422C1065 2416 1076 2408 1080 2404C1085 2401 1100 2388 1113 2377C1126 2365 1146 2348 1157 2340C1181 2319 1321 2177 1329 2165C1332 2160 1350 2139 1369 2120C1388 2100 1406 2079 1410 2073C1413 2068 1427 2052 1439 2039C1452 2026 1466 2010 1469 2005C1473 1999 1485 1984 1496 1972C1507 1961 1520 1945 1524 1938C1529 1931 1540 1918 1549 1910C1558 1901 1569 1888 1572 1882C1576 1876 1586 1863 1596 1853C1605 1843 1616 1830 1619 1825C1623 1819 1635 1804 1647 1791C1658 1779 1668 1767 1668 1765C1668 1763 1676 1753 1686 1743C1695 1732 1706 1720 1709 1715C1717 1702 1734 1684 1746 1674L1756 1666L1754 1677C1753 1683 1750 1691 1748 1693C1745 1696 1743 1701 1743 1704C1743 1706 1741 1711 1738 1713C1735 1716 1733 1720 1733 1723C1733 1726 1731 1731 1728 1733C1725 1736 1723 1740 1723 1743C1723 1746 1721 1751 1718 1753C1712 1759 1583 2017 1583 2024C1583 2026 1581 2031 1578 2033C1575 2036 1573 2040 1573 2043C1573 2046 1571 2051 1568 2053C1565 2056 1563 2060 1563 2063C1563 2066 1552 2091 1538 2118C1524 2146 1513 2171 1513 2174C1513 2176 1511 2181 1508 2183C1505 2186 1503 2190 1503 2193C1503 2195 1496 2211 1488 2228C1480 2245 1473 2261 1473 2264C1473 2267 1471 2271 1468 2273C1465 2276 1463 2280 1463 2283C1463 2285 1458 2298 1452 2310C1446 2323 1440 2338 1438 2343C1436 2349 1430 2364 1424 2376C1418 2389 1413 2401 1413 2403C1413 2405 1408 2417 1403 2428C1398 2440 1393 2451 1393 2453C1393 2455 1388 2467 1383 2478C1378 2490 1373 2501 1373 2503C1373 2505 1371 2512 1368 2518C1365 2525 1363 2532 1363 2534C1363 2536 1360 2545 1355 2553C1351 2561 1348 2569 1348 2571C1348 2573 1345 2582 1341 2590C1338 2599 1334 2609 1333 2613C1332 2617 1329 2626 1327 2633C1316 2664 1313 2671 1311 2682C1309 2688 1306 2698 1304 2703C1302 2709 1299 2719 1297 2726C1295 2733 1292 2744 1289 2752C1280 2784 1274 2805 1267 2836C1264 2850 1260 2866 1258 2872C1256 2878 1254 2888 1253 2894C1252 2901 1249 2915 1247 2926C1240 2959 1238 2970 1237 2981C1236 2986 1234 3001 1232 3014C1229 3030 1228 3057 1228 3089L1227 3140L1234 3146C1242 3153 1251 3152 1262 3145ZM2973 2723C3054 2704 3151 2657 3233 2597C3241 2592 3251 2584 3256 2581C3286 2560 3436 2430 3438 2422C3439 2421 3457 2402 3478 2380C3515 2343 3607 2239 3621 2220C3624 2215 3632 2205 3638 2198C3668 2164 3770 2027 3811 1964C3818 1954 3829 1938 3835 1930C3842 1921 3849 1910 3851 1906C3856 1894 3885 1866 3902 1858C3918 1849 3975 1832 4037 1817C4061 1811 4066 1809 4066 1802C4066 1793 4062 1794 3989 1813C3976 1817 3959 1821 3953 1822C3947 1824 3938 1826 3932 1828C3920 1833 3909 1833 3906 1828C3903 1825 3904 1821 3910 1808C3922 1781 3926 1761 3925 1739C3924 1727 3921 1716 3919 1712C3909 1695 3876 1686 3843 1690C3820 1692 3768 1707 3744 1718C3740 1720 3735 1722 3733 1722C3729 1722 3633 1769 3616 1779C3607 1785 3541 1822 3540 1822C3539 1822 3529 1828 3516 1836C3504 1843 3488 1853 3480 1857C3462 1868 3369 1929 3339 1950C3224 2031 3145 2097 3102 2150C3085 2171 3080 2180 3081 2192C3082 2201 3082 2201 3094 2202C3110 2203 3151 2188 3189 2168C3212 2156 3251 2136 3306 2110C3423 2052 3457 2036 3499 2018C3523 2008 3544 1998 3546 1997C3552 1994 3657 1948 3672 1942C3679 1939 3689 1935 3696 1932C3702 1930 3717 1923 3730 1918C3744 1913 3758 1907 3763 1905C3779 1898 3788 1897 3792 1901C3796 1906 3796 1905 3772 1941C3688 2064 3590 2193 3530 2262C3519 2275 3493 2305 3473 2328C3395 2418 3291 2514 3213 2567C3204 2573 3190 2583 3182 2588C3107 2640 3019 2677 2946 2688C2840 2704 2756 2663 2713 2573C2695 2535 2690 2515 2689 2457C2687 2392 2691 2350 2707 2273C2723 2194 2759 2074 2791 1997C2799 1977 2807 1958 2808 1954C2813 1939 2859 1842 2884 1796C2911 1745 2971 1643 2993 1610C2998 1602 3004 1592 3007 1588C3010 1583 3017 1572 3023 1563C3030 1553 3046 1529 3059 1510C3126 1409 3211 1294 3288 1199C3299 1184 3314 1165 3320 1157C3326 1150 3359 1111 3393 1072C3490 960 3625 828 3692 779C3697 776 3708 766 3719 758C3752 731 3856 658 3886 641C3904 631 3982 592 3984 592C3985 592 3990 590 3994 588C4012 580 4023 576 4050 569C4116 552 4171 565 4201 605C4220 630 4226 654 4226 703C4226 750 4221 781 4199 848C4190 877 4185 888 4167 931C4153 963 4149 976 4152 988C4154 1000 4164 1005 4179 1002C4191 999 4192 998 4232 953C4293 884 4354 825 4383 808C4388 805 4397 802 4403 801C4423 798 4439 784 4449 762C4457 741 4454 730 4434 718C4422 711 4402 710 4391 716C4383 720 4354 750 4344 766C4307 820 4237 902 4227 902C4219 902 4220 895 4229 875C4247 839 4255 820 4258 812C4259 807 4264 795 4268 784C4282 752 4293 714 4302 670C4310 626 4310 584 4302 555C4293 526 4285 512 4265 492C4234 461 4201 448 4146 448C4124 448 4085 453 4069 458C4062 460 4046 465 4033 469C4020 472 4007 477 4004 478C4002 480 3996 482 3993 483C3983 486 3927 514 3896 531C3797 586 3681 677 3569 787C3494 861 3364 1002 3333 1043C3328 1050 3316 1065 3306 1076C3297 1087 3283 1105 3275 1115C3267 1125 3247 1150 3231 1170C3215 1189 3198 1212 3193 1220C3188 1227 3176 1243 3166 1255C3151 1274 3138 1293 3086 1367C3044 1426 2994 1502 2957 1563C2946 1581 2935 1600 2931 1606C2928 1611 2919 1626 2911 1640C2904 1653 2897 1665 2895 1667C2874 1704 2820 1808 2798 1856C2789 1874 2779 1895 2775 1904C2771 1912 2765 1927 2762 1936C2758 1945 2754 1954 2753 1956C2748 1965 2740 1986 2737 1997C2735 2003 2731 2014 2729 2021C2702 2087 2676 2178 2662 2252C2647 2330 2647 2337 2647 2411C2647 2477 2647 2483 2654 2513C2657 2531 2663 2554 2666 2563C2695 2649 2747 2702 2820 2723C2850 2731 2851 2732 2900 2731C2938 2730 2949 2729 2973 2723ZM4744 2185C4767 2174 4790 2153 4847 2089C4863 2071 4886 2046 4898 2033C4910 2021 4930 1999 4943 1984C4956 1970 4976 1949 4987 1937C4998 1925 5013 1909 5021 1901C5046 1873 5129 1789 5158 1763C5189 1735 5213 1717 5221 1717C5236 1717 5233 1740 5207 1804C5195 1834 5183 1876 5173 1924C5168 1946 5168 1955 5169 2002C5170 2050 5170 2057 5175 2071C5185 2097 5190 2106 5206 2123C5250 2171 5311 2171 5412 2123C5452 2104 5502 2072 5552 2036C5560 2030 5571 2022 5577 2018C5582 2014 5594 2005 5604 1997C5613 1990 5629 1977 5638 1970C5659 1953 5686 1930 5707 1913C5715 1906 5732 1890 5746 1877C5759 1865 5777 1848 5786 1841C5794 1834 5808 1821 5816 1813C5823 1805 5833 1795 5838 1792C5842 1788 5846 1784 5846 1782C5846 1780 5839 1784 5832 1791C5825 1798 5814 1807 5808 1811C5803 1815 5785 1830 5769 1844C5735 1875 5719 1889 5692 1910C5681 1918 5663 1933 5652 1943C5618 1973 5576 2004 5512 2047C5471 2074 5408 2107 5383 2114C5378 2116 5370 2118 5364 2120C5359 2122 5340 2125 5321 2127C5292 2130 5287 2130 5272 2126C5262 2124 5252 2119 5248 2116C5239 2108 5231 2087 5228 2065C5224 2042 5227 1994 5232 1974C5233 1967 5236 1956 5237 1950C5241 1919 5260 1863 5283 1812C5306 1761 5326 1693 5325 1674C5323 1659 5316 1645 5306 1637C5298 1633 5294 1632 5283 1633C5271 1633 5266 1635 5248 1648C5224 1664 5174 1708 5126 1757C5092 1791 4972 1918 4951 1943C4945 1950 4930 1965 4919 1977C4908 1989 4886 2013 4871 2031C4813 2096 4786 2120 4786 2106C4786 2095 4850 1998 4932 1887C4943 1873 4962 1845 4976 1826C4989 1805 4996 1791 4997 1779C4998 1767 4998 1765 4992 1758C4980 1744 4960 1738 4944 1744C4941 1746 4930 1755 4921 1764C4911 1773 4899 1783 4894 1787C4859 1807 4839 1819 4823 1827C4813 1833 4803 1838 4800 1839C4798 1841 4787 1846 4774 1852C4700 1886 4639 1906 4572 1916C4538 1921 4473 1924 4466 1920C4458 1916 4459 1911 4472 1886C4478 1873 4486 1859 4488 1854C4510 1811 4538 1736 4538 1720C4538 1717 4540 1705 4542 1694C4546 1675 4546 1673 4542 1655C4532 1613 4512 1597 4470 1597C4425 1597 4372 1626 4324 1675C4278 1723 4253 1773 4253 1820C4253 1833 4258 1855 4264 1867C4270 1879 4269 1884 4255 1900C4227 1929 4188 1987 4167 2028C4139 2083 4132 2122 4147 2149C4156 2166 4159 2169 4177 2175L4191 2180L4209 2175C4228 2169 4258 2155 4267 2147C4270 2145 4274 2142 4276 2140C4287 2135 4326 2098 4345 2076C4371 2046 4405 2000 4426 1966C4438 1947 4441 1945 4494 1944C4524 1943 4547 1941 4563 1937C4576 1934 4589 1932 4592 1932C4594 1932 4605 1930 4614 1927C4624 1924 4641 1919 4653 1915C4665 1912 4678 1908 4683 1906C4748 1880 4862 1823 4884 1805C4888 1802 4892 1800 4893 1800C4900 1800 4896 1810 4873 1850C4845 1900 4841 1908 4817 1953C4807 1971 4795 1994 4789 2004C4777 2026 4723 2135 4716 2153C4709 2169 4709 2183 4716 2188C4724 2193 4727 2193 4744 2185ZM4196 2140C4189 2137 4185 2122 4187 2109C4192 2075 4232 2024 4296 1971C4306 1962 4318 1950 4322 1944C4326 1939 4331 1933 4333 1932C4335 1931 4346 1931 4358 1933C4390 1938 4395 1940 4400 1945C4404 1949 4404 1950 4400 1958C4380 1995 4330 2063 4298 2094C4281 2111 4258 2128 4243 2135C4230 2141 4205 2143 4196 2140ZM3167 2138C3164 2134 3166 2126 3171 2119C3188 2100 3263 2044 3313 2013C3322 2008 3331 2002 3333 2001C3335 1999 3341 1996 3345 1993C3350 1990 3359 1985 3366 1980C3373 1975 3392 1964 3409 1954C3453 1928 3456 1927 3466 1922C3470 1919 3476 1916 3478 1914C3500 1900 3642 1828 3692 1806C3700 1802 3710 1798 3714 1796C3718 1794 3738 1786 3758 1778C3794 1764 3795 1764 3825 1763C3862 1761 3866 1763 3865 1783C3865 1793 3863 1799 3856 1813C3840 1841 3825 1856 3803 1866C3793 1871 3779 1878 3772 1881C3765 1884 3754 1888 3748 1890C3742 1892 3728 1898 3718 1902C3708 1906 3696 1911 3692 1912C3688 1913 3680 1917 3674 1919C3669 1922 3663 1924 3661 1924C3660 1924 3655 1926 3651 1928C3647 1930 3639 1934 3633 1937C3627 1939 3613 1945 3602 1950C3592 1955 3582 1960 3582 1960C3581 1960 3524 1985 3480 2005C3472 2009 3459 2015 3453 2018C3447 2020 3430 2028 3417 2035C3395 2045 3359 2062 3308 2085C3299 2089 3287 2095 3282 2097C3276 2100 3271 2102 3270 2102C3268 2102 3262 2105 3226 2121C3191 2137 3172 2143 3167 2138ZM6772 2024C6767 2021 6767 2007 6772 1996C6785 1972 6841 1897 6872 1865C6953 1778 7004 1732 7037 1717C7061 1705 7064 1722 7047 1763C7040 1778 7034 1792 7033 1793C7032 1795 7029 1806 7026 1818C7018 1847 7011 1861 6990 1883C6967 1908 6902 1966 6887 1976C6882 1978 6872 1985 6865 1990C6844 2004 6812 2020 6796 2023C6779 2028 6778 2028 6772 2024ZM4401 1912C4382 1908 4349 1890 4338 1878C4328 1866 4320 1848 4320 1833C4320 1819 4330 1787 4340 1770C4358 1736 4401 1691 4426 1679C4442 1670 4459 1670 4469 1677C4478 1685 4486 1707 4486 1728C4486 1756 4475 1806 4463 1833C4462 1836 4455 1851 4449 1866C4434 1900 4429 1909 4420 1912C4416 1913 4412 1914 4412 1914C4412 1914 4407 1913 4401 1912ZM8464 1740C8462 1736 8463 1734 8504 1704C8535 1680 8568 1659 8587 1650C8600 1644 8630 1634 8638 1634C8645 1634 8656 1644 8656 1651C8656 1668 8611 1696 8543 1721C8530 1726 8516 1731 8512 1732C8508 1733 8498 1736 8490 1739C8472 1746 8466 1746 8464 1740ZM2100 1187C2098 1184 2121 1138 2129 1130C2132 1126 2138 1115 2143 1106C2148 1096 2154 1086 2156 1082C2162 1077 2167 1067 2177 1046C2180 1040 2185 1034 2188 1031C2191 1028 2193 1024 2193 1021C2193 1018 2195 1013 2198 1011C2201 1008 2206 1001 2209 996C2219 974 2224 965 2230 959C2232 956 2239 945 2244 934C2249 924 2255 913 2258 911C2261 908 2266 901 2269 896C2279 875 2284 865 2289 859C2294 854 2300 843 2309 824C2312 820 2317 812 2321 808C2325 803 2328 798 2328 796C2328 794 2331 789 2335 784C2342 776 2347 766 2357 746C2360 740 2365 734 2368 731C2371 728 2376 721 2378 716C2381 710 2388 699 2393 691C2399 682 2405 672 2407 667C2409 662 2415 654 2420 649C2424 644 2428 638 2428 636C2428 634 2435 625 2443 615C2451 606 2458 597 2458 595C2458 591 2503 542 2509 541C2517 538 2521 544 2518 560C2514 584 2511 591 2486 641C2452 709 2453 708 2445 717C2441 721 2438 726 2438 728C2438 730 2435 735 2432 740C2428 744 2426 750 2426 752C2426 754 2422 760 2417 765C2412 770 2408 776 2408 778C2408 780 2404 787 2398 793C2392 800 2388 806 2388 808C2388 810 2384 817 2378 823C2372 830 2368 836 2368 838C2368 840 2364 847 2358 853C2352 860 2348 866 2348 868C2348 870 2344 877 2338 883C2333 888 2326 898 2323 903C2320 909 2313 918 2308 924C2302 930 2298 936 2298 938C2298 940 2292 948 2285 956C2278 964 2270 975 2268 980C2266 984 2261 991 2257 994C2253 998 2247 1006 2244 1012C2240 1018 2232 1029 2225 1037C2218 1044 2211 1054 2209 1058C2207 1062 2199 1072 2191 1081C2184 1089 2178 1097 2178 1099C2178 1101 2171 1109 2163 1118C2155 1126 2146 1138 2143 1143C2138 1152 2107 1187 2103 1189C2102 1189 2100 1189 2100 1187Z" };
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
        '<div class="cert-stats"><div><b>' + esc(CFG.learningHours || 27) + '</b><span>Learning hours</span></div><div><b>' + esc(CFG.lessonCount || 46) + '</b><span>Lessons</span></div><div><b>' + esc(CFG.certValidYears) + '</b><span>Years valid</span></div></div>' +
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

  function sampleBox(txt, label) {
    if (!txt) return "";
    return '<details class="sample-ans"><summary>' + esc(label || "See a sample answer") + '</summary><div class="sample-body">' + esc(txt).replace(/\n/g, "<br>") + '<p class="muted small">This is one example to show the level of detail. Write your own answer from your own work.</p></div></details>';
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
    h += '<h2 id="rubric">Capstone rubric</h2><p class="muted">' + (CAP_REVIEW ? "Score yourself honestly. The rubric guides your coach\u2019s feedback; you don\u2019t need a 3 on everything to submit." : "To submit, every criterion must be at 3 (Proficient) or higher.") + '</p><div class="tbl-wrap"><table class="tbl rubric-tbl"><thead><tr><th>Criterion</th>' + CAP.levels.map(function (l) { return "<th>" + esc(l) + "</th>"; }).join("") + '</tr></thead><tbody>';
    CAP.rubric.forEach(function (r) { h += '<tr><th scope="row">' + esc(r.name) + '</th>' + r.d.map(function (x) { return "<td>" + esc(x) + "</td>"; }).join("") + '</tr>'; });
    h += '</tbody></table></div>';

    if (CAP_REVIEW) h += '<div class="panel"><h2>How your capstone is reviewed</h2><p>When you submit, the Academy\u2019s coach reads your capstone within 24 hours and gives you feedback on each part, using the rubric as a guide. As long as every part is complete and on topic, it\u2019s approved and the certification exam opens. If something is missing, you\u2019ll get a short note on what to add, and once you resubmit with that addressed, you pass.</p></div><div class="coach" id="coachBox"></div>';
    h += '<h2>Your capstone</h2><form id="capForm" class="cap-form" novalidate><p class="muted">Everything you type is saved automatically, so you can work on it over several sittings.</p>';
    function inp(k, label, type, extra) { return '<label class="fld"><span>' + label + '</span><input id="cap-' + k + '" data-k="' + k + '" type="' + (type || "text") + '" value="' + esc(d[k] || "") + '"' + (extra || "") + '></label>'; }
    var SX = CAP.sample || {};
    if (SX.ideas) h += '<details class="sample-ans" open><summary>Need help choosing a topic?</summary><div class="sample-body"><p>' + esc(SX.ideasTip) + '</p><ul>' + SX.ideas.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + '</ul><p class="muted small">The samples under each section below follow one worked example: <strong>' + esc(SX.title) + '</strong> (' + esc(SX.setting) + ').</p></div></details>';
    h += '<div class="grid-2">' + inp("title", "Segment title") + inp("setting", "Delivery setting (in person, virtual or hybrid)") + '</div>';
    CAP.sections.forEach(function (sec) {
      h += '<label class="fld"><span>' + esc(sec.title) + '</span><small class="muted">' + esc(sec.hint) + ' At least ' + sec.min + ' words.</small><textarea data-k="' + sec.k + '" rows="' + (sec.min >= 150 ? 12 : 8) + '" placeholder="' + esc(sec.ph) + '">' + esc(d[sec.k] || "") + '</textarea><small class="muted"><span class="wc" data-for="' + sec.k + '">0</span> words</small></label>' + sampleBox(SX[sec.k], "See a sample for this section");
    });
    h += '<h3>6. Rehearsal</h3><div class="grid-2">' + inp("mins", "Rehearsal time in minutes (target 12 to 18)", "number", ' min="1" max="60"') + inp("date", "Date rehearsed", "date") + '</div>';
    h += '<label class="fld"><span>What changed after your rehearsal?</span><textarea data-k="reh" rows="4">' + esc(d.reh || "") + '</textarea></label>' + sampleBox(SX.reh ? "Rehearsal time: " + SX.mins + " minutes\n" + SX.reh : "", "See a sample");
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
    h += '<label class="fld"><span>Reflection</span><small class="muted">At least 300 words.</small><ul class="muted small">' + CAP.reflection.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + '</ul><textarea data-k="refl" rows="12">' + esc(d.refl || "") + '</textarea><small class="muted"><span class="wc" data-for="refl">0</span> words</small></label>' + sampleBox(SX.refl, "See a sample reflection");
    h += '<label class="fld"><span>My next 90 days as a trainer: what I will practice, who will support me and how I will check progress</span><textarea data-k="next" rows="5">' + esc(d.next || "") + '</textarea></label>' + sampleBox(SX.next, "See a sample");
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
      else if (!CAP_REVIEW) { var low = CAP.rubric.filter(function (_, i) { return o.sc[i] < 3; }).map(function (r) { return r.name; }); if (low.length) err.push("revisions so every criterion is at 3 or higher (now below 3: " + low.join(", ") + ")"); }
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

  // ---------- branching simulations (module quizzes) ----------
  // One simulation from m.sims is drawn per quiz attempt. Choices score 2 (best), 1 (partial) or 0; the simulation counts SIMW percent of the quiz score.
  var SIM_METERS = ["Engagement", "Trust", "Results"];
  // Sketch illustrations beside scenario and simulation questions (js/content/sketches.js lists the ids that have one in media/sketch/).
  var SKETCHES = {};
  (C.sketches || []).forEach(function (id) { SKETCHES[id] = true; });
  function sketchHtml(id) {
    return SKETCHES[id] ? '<figure class="sk"><img src="media/sketch/' + id + '.jpg" alt="" width="960" height="540" loading="lazy" decoding="async"></figure>' : "";
  }
  function simMount(box, sim) {
    var node = sim.start, path = [], mt = [50, 50, 50], finished = false;
    function pct() { return path.length ? 100 * path.reduce(function (a, p) { return a + p.c.pts; }, 0) / (2 * path.length) : 0; }
    function meters() {
      return '<div class="sim-meters" role="group" aria-label="How the situation is going">' + SIM_METERS.map(function (name, i) {
        var v = mt[i];
        return '<div class="sim-meter ' + (v >= 65 ? "hi" : v <= 35 ? "lo" : "mid") + '"><span class="sm-l">' + name + '</span><span class="sm-bar" aria-hidden="true"><span style="width:' + v + '%"></span></span><span class="sm-v">' + v + "</span></div>";
      }).join("") + "</div>";
    }
    function draw(after) {
      var h = '<div class="sim-head"><span class="scen-tag">' + esc(sim.setting) + "</span> <strong>" + esc(sim.title) + "</strong></div>";
      h += '<p class="sim-role">' + esc(sim.role) + "</p><p>" + esc(sim.brief) + "</p>" + meters();
      path.forEach(function (p, i) {
        h += '<div class="sim-step past"><p class="sim-n">Decision ' + (i + 1) + "</p><p>" + esc(p.n.text) + " " + esc(p.n.q) + '</p><p class="sim-you"><span>You:</span> ' + esc(p.c.t) + '</p><p class="sim-res"' + (i === path.length - 1 ? ' id="simLast" tabindex="-1"' : "") + "><span>What happens:</span> " + esc(p.c.res) + "</p></div>";
      });
      if (!finished) {
        var n = sim.nodes[node], idx = n.choices.map(function (_, i) { return i; }), order = REVIEWER ? idx : shuffle(idx);
        var sk = sketchHtml(sim.id + "-" + node);
        h += '<fieldset class="sim-step now"><legend class="sim-n">Decision ' + (path.length + 1) + "</legend>" + (sk ? '<div class="sk-grid"><div class="sk-top">' : "") + "<p>" + esc(n.text) + '</p><p class="scen-q"><strong>' + esc(n.q) + "</strong></p>" + (sk ? "</div>" + sk + '<div class="sk-rest">' : "");
        order.forEach(function (ci) { var c = n.choices[ci]; h += '<label class="opt' + (REVIEWER && c.pts === 2 ? " key-opt" : "") + '"><input type="radio" name="simc" value="' + ci + '"> <span>' + esc(c.t) + (REVIEWER ? ' <b class="ak-mark">' + c.pts + " pts</b>" : "") + "</span></label>"; });
        h += '<div class="q-actions"><button type="button" class="btn btn-2" id="simGo">Make this decision</button> <span class="muted" id="simMsg" role="status"></span></div><p class="muted sim-note">Decisions are final. You see what happens after each one, and the full debrief after you submit the quiz.</p>' + (sk ? "</div></div>" : "") + "</fieldset>";
      } else {
        var e = pct() >= 80 ? "good" : pct() >= 50 ? "mixed" : "poor";
        h += '<div class="sim-end ' + e + '"><p class="sim-n">Outcome</p><p>' + esc(sim.end[e]) + '</p><p class="muted">Simulation complete. Submit the quiz to see your score and the debrief.</p></div>';
      }
      box.innerHTML = h;
      var btn = box.querySelector("#simGo");
      if (btn) btn.onclick = function () {
        var sel = box.querySelector('input[name="simc"]:checked');
        if (!sel) { box.querySelector("#simMsg").textContent = "Choose an option first."; return; }
        var n = sim.nodes[node], c = n.choices[+sel.value];
        path.push({ n: n, c: c });
        (c.fx || []).forEach(function (d, i) { mt[i] = Math.max(0, Math.min(100, mt[i] + 10 * d)); });
        if (c.next && sim.nodes[c.next]) node = c.next; else finished = true;
        draw(true);
      };
      if (after) { var last = box.querySelector("#simLast"); if (last) last.focus(); }
    }
    draw(false);
    return { done: function () { return finished; }, pct: pct, path: function () { return path; } };
  }
  function simDebrief(sim, path) {
    var h = '<h2>Simulation debrief: ' + esc(sim.title) + "</h2>";
    path.forEach(function (p, i) {
      var best = p.n.choices.filter(function (c) { return c.pts === 2; })[0], cls = p.c.pts === 2 ? "good" : p.c.pts === 1 ? "part" : "bad";
      h += '<div class="review ' + cls + '"><p><strong>Decision ' + (i + 1) + ". " + esc(p.n.q) + "</strong></p><p>Your choice: " + esc(p.c.t) + ' <b class="sim-pts">' + (p.c.pts === 2 ? "Best choice" : p.c.pts === 1 ? "Partly effective" : "Not effective") + " (" + p.c.pts + " of 2)</b></p>";
      h += '<p class="muted">' + esc(p.c.why) + "</p>" + (p.c.pts === 2 || !best ? "" : "<p>Best choice: " + esc(best.t) + '</p><p class="muted">' + esc(best.why) + "</p>") + "</div>";
    });
    return h + lookupHtml(sim.lookup);
  }
  function simKey(m) {
    var label = { a: "Decision 1", b1: "Decision 2, after the best first choice", b2: "Decision 2, recovery branch (after any other first choice)", c: "Decision 3" };
    return '<section class="key-sec"><div class="key-head"><h2>Answer key: Module ' + m.number + " simulations</h2></div><p class=\"muted\">Each quiz attempt draws one of these " + m.sims.length + " simulations. It counts " + SIMW + "% of the quiz score. Points per decision: best 2, partial 1, weak 0.</p>" + m.sims.map(function (s) {
      return '<div class="sim-key"><h3>' + esc(s.title) + ' <span class="scen-tag">' + esc(s.setting) + '</span></h3><p class="muted">' + esc(s.role) + " " + esc(s.brief) + "</p>" + Object.keys(s.nodes).map(function (k) {
        var n = s.nodes[k];
        return "<h4>" + esc(label[k] || k) + "</h4><p>" + esc(n.text) + " <strong>" + esc(n.q) + '</strong></p><ul class="sim-key-opts">' + n.choices.map(function (c) {
          return "<li" + (c.pts === 2 ? ' class="key-opt"' : "") + ">" + esc(c.t) + ' <b class="ak-mark">' + c.pts + ' pts</b><br><span class="muted">' + esc(c.why) + "</span></li>";
        }).join("") + "</ul>";
      }).join("") + "</div>";
    }).join("") + "</section>";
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
      var sk = sketchHtml(sc.id);
      h += (sk ? '<div class="sk-grid"><div class="sk-top">' : "") + '<p class="scen-sit">' + esc(sc.situation) + '</p><p class="scen-q"><strong>' + esc(sc.question) + "</strong></p>" + (sk ? "</div>" + sk + '<div class="sk-rest">' : "");
      order.forEach(function (oi) { var o = sc.options[oi]; h += '<label class="opt' + (REVIEWER && o.best ? " key-opt" : "") + '"><input type="radio" name="sc' + si + '" value="' + oi + '"> <span>' + esc(o.t) + "</span></label>"; });
      h += '<div class="q-actions"><button type="button" class="btn btn-2 sc-check">Check my choice</button></div><div class="fb" role="status" aria-live="polite"></div>';
      h += lookupHtml(sc.lookup) + (sk ? "</div></div>" : "") + "</fieldset>";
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
