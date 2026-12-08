/* Course player: navigation, lessons, knowledge checks, quizzes, assignments, grades, certificate. */
(function () {
  "use strict";
  var CFG = window.COURSE_CONFIG;
  var C = window.COURSE;
  var CAP = C.capstone, EXAM = C.exam;
  var params = new URLSearchParams(location.search);
  var REVIEWER = !!CFG.reviewer;   // reviewer / presenter edition: everything unlocked, answers shown, no real certificates
  var SAMPLE = !!CFG.sample;       // free sample edition: first modules open, the rest shown as previews
  var REVIEW = REVIEWER || params.get("review") === "1" || !CFG.lockSequence;
  var OPEN = REVIEW || SAMPLE;     // lessons, quizzes and assignments open in any order

  // ---------- data ----------
  var built = {};
  C.modules.forEach(function (m) { built[m.id] = m; });
  var MODULES = C.outline.map(function (o) { return built[o.id] ? Object.assign({ built: true }, built[o.id]) : Object.assign({ built: false }, o, (C.preview || {})[o.id] ? { preview: true } : {}, (C.preview || {})[o.id]); });
  var LESSONS = [];
  MODULES.forEach(function (m) { if (m.built) m.lessons.forEach(function (l, i) { l.module = m; l.index = i; LESSONS.push(l); }); });
  function mod(id) { return MODULES.filter(function (m) { return m.id === id; })[0]; }
  function lesson(id) { return LESSONS.filter(function (l) { return l.id === id; })[0]; }

  // ---------- state ----------
  SCORM.init();
  var S = SCORM.load(CFG.storageKey) || {};
  S.v = 1; S.l = S.l || {}; S.q = S.q || {}; S.s = S.s || {}; S.n = S.n || {}; S.sa = S.sa || null; S.cert = S.cert || null; S.c = S.c || null; S.x = S.x || null;
  if (!S.name) S.name = SCORM.learnerName() || "";
  function save() { SCORM.save(CFG.storageKey, S); report(); }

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

  function lessonDone(l) { return !!(S.l[l.id] && S.l[l.id].d); }
  function lessonsDone(m) { return m.built && m.lessons.every(lessonDone); }
  function quizPassed(m) { return !m.quiz || (S.q[m.id] && S.q[m.id].b >= CFG.passMark); }
  function asgDone(m) { return !m.assignment || !!S.s[m.id]; }
  function moduleDone(m) { return m.built && lessonsDone(m) && quizPassed(m) && asgDone(m); }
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
  function capDone() { return !!S.c; }
  function examUnlocked() { return REVIEW || (allModulesDone() && capDone()); }
  function examPassed() { return !!(S.x && S.x.b >= CFG.passMark); }
  function moduleProgress(m) {
    if (!m.built) return 0;
    var total = m.lessons.length + (m.quiz ? 1 : 0) + (m.assignment ? 1 : 0);
    var done = m.lessons.filter(lessonDone).length + (m.quiz && quizPassed(m) ? 1 : 0) + (m.assignment && asgDone(m) ? 1 : 0);
    return Math.round(100 * done / total);
  }
  function overallProgress() {
    var total = 0, done = 0;
    MODULES.forEach(function (m) {
      var n = m.built ? m.lessons.length + (m.quiz ? 1 : 0) + (m.assignment ? 1 : 0) : (m.lessons ? m.lessons.length + 2 : 4);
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
    var capPct = S.c ? 100 : null;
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
        if (m.quiz) h += '<li class="' + (activeLesson === "quiz" ? "on " : "") + (quizPassed(m) ? "done " : "") + (lessonsDone(m) || OPEN ? "" : "locked") + '">' + (lessonsDone(m) || OPEN ? '<a href="#/quiz/' + m.id + '">Module quiz</a>' : "<span>Module quiz</span>") + "</li>";
        if (m.assignment) h += '<li class="' + (activeLesson === "asg" ? "on " : "") + (asgDone(m) ? "done " : "") + (lessonsDone(m) || OPEN ? "" : "locked") + '">' + (lessonsDone(m) || OPEN ? '<a href="#/assignment/' + m.id + '">Assignment</a>' : "<span>Assignment</span>") + "</li>";
        h += "</ul>";
      }
      h += "</li>";
    });
    var cu = capUnlocked() || SAMPLE, eu = examUnlocked() || SAMPLE;
    h += '<li class="' + (activeModule === "capstone" ? "on " : "") + (capDone() ? "done " : "") + (cu ? "" : "locked") + '">' + (cu ? '<a href="#/capstone">' : '<span class="nav-dis">') + '<b>&#9733;</b> Capstone Practicum' + (cu ? "</a>" : "</span>") + "</li>";
    h += '<li class="' + (activeModule === "exam" ? "on " : "") + (examPassed() ? "done " : "") + (eu ? "" : "locked") + '">' + (eu ? '<a href="#/exam">' : '<span class="nav-dis">') + '<b>&#9733;</b> Certification Exam' + (eu ? "</a>" : "</span>") + "</li>";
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
    h += '<p>You are ' + overallProgress() + '% of the way to your ' + esc(CFG.credentialName) + ' credential.</p>';
    if (next) h += '<a class="btn" href="#/lesson/' + next.id + '">' + (Object.keys(S.l).length ? "Continue" : "Start") + ": " + next.module.number + "." + (next.index + 1) + " " + esc(next.title) + "</a>";
    else if (!REVIEW && allModulesDone() && !capDone()) h += '<a class="btn" href="#/capstone">Continue: Capstone Practicum</a>';
    else if (!REVIEW && capDone() && !examPassed()) h += '<a class="btn" href="#/exam">Continue: Certification Exam</a>';
    else if (!REVIEW && examPassed()) h += '<a class="btn" href="#/certificate">View your certificate</a>';
    if (!S.name) h += '<form class="name-form" id="nameForm"><label for="nm">Your name as it should appear on your certificate</label><div><input id="nm" required autocomplete="name"><button class="btn btn-2">Save</button></div></form>';
    h += '</section>';
    if (REVIEW) h += '<p class="banner">Review mode is on: every module is unlocked for browsing.</p>';
    if (SAMPLE) h += sampleDone() ? ctaHtml("You've finished the free sample") : '<p class="banner">Free sample: Modules 0 to ' + (CFG.sampleOpen - 1) + ' are fully open, with their videos, knowledge checks, quizzes and assignments. The rest of the program is shown as a preview.</p>';
    h += '<h2>Core Certification Path</h2><ol class="mod-list">';
    MODULES.forEach(function (m) {
      var u = (m.built && moduleUnlocked(m)) || (SAMPLE && m.preview), p = moduleProgress(m), done = moduleDone(m);
      var status = done ? "Complete" : (!m.built ? (m.preview ? "Full course" : "Coming soon") : (u ? (p ? "In progress" : "Not started") : "Locked"));
      h += '<li class="mod-row ' + (u ? "" : "is-locked ") + (done ? "is-done" : "") + '">';
      h += '<span class="mod-badge" aria-hidden="true">' + (done ? "&#10003;" : m.number) + '</span>';
      h += '<div class="mod-main"><h3>' + (u ? '<a href="#/module/' + m.id + '">' : "") + '<span class="sr-only">Module ' + m.number + ': </span>' + esc(m.title) + (u ? "</a>" : "") + '</h3><p>' + esc(m.summary || "") + '</p></div>';
      h += '<div class="mod-meta"><small>' + mins(m.minutes) + (m.lessons && m.lessons.length && (m.built || m.preview) ? " &middot; " + m.lessons.length + " lessons" : "") + '</small>' + (m.built ? '<div class="bar sm"><span style="width:' + p + '%"></span></div>' : "") + '</div>';
      h += '<span class="tag ' + (done ? "tag-done" : "") + '">' + status + '</span></li>';
    });
    [["capstone", CAP.title, CAP.summary, mins(CAP.minutes), capUnlocked(), capDone(), S.c ? "Submitted" : null],
     ["exam", EXAM.title, "60 questions across all eight core modules. Score " + CFG.passMark + "% or higher to earn your credential.", "about " + EXAM.minutes + " min", examUnlocked(), examPassed(), S.x ? "Best: " + S.x.b + "%" : null]].forEach(function (r) {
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
    if (m.quiz) { var qu = lessonsDone(m) || OPEN; h += '<li class="' + (quizPassed(m) && S.q[m.id] ? "done" : "") + (qu ? "" : " locked") + '">' + (qu ? '<a href="#/quiz/' + m.id + '">' : "<span>") + '<span class="ln">Q</span><span class="lt">Module quiz</span><span class="lm">' + (S.q[m.id] ? "Best: " + S.q[m.id].b + "%" : m.quiz.draw + " questions") + "</span>" + (qu ? "</a>" : "</span>") + "</li>"; }
    if (m.assignment) { var au = lessonsDone(m) || OPEN; h += '<li class="' + (asgDone(m) ? "done" : "") + (au ? "" : " locked") + '">' + (au ? '<a href="#/assignment/' + m.id + '">' : "<span>") + '<span class="ln">A</span><span class="lt">Assignment: ' + esc(m.assignment.title) + '</span><span class="lm">' + m.assignment.minutes + " min</span>" + (au ? "</a>" : "</span>") + "</li>"; }
    h += "</ol>";
    $app.innerHTML = h;
  }

  function mediaBlock(l) {
    var md = l.media, h = '<section class="step"><h2><span class="sn">3</span> Watch or listen</h2>';
    if (md.type === "video") {
      h += '<div class="video"><video controls preload="metadata" poster="' + md.src.replace(".mp4", ".jpg") + '" src="' + md.src + '"></video></div>';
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
      h += '<section class="step"><h2><span class="sn">5</span> Apply it</h2><p>' + esc(l.apply.prompt) + '</p><textarea id="applyTxt" rows="5" placeholder="' + esc(l.apply.placeholder) + '">' + esc(S.n[l.id] || "") + '</textarea><small class="muted">Saved automatically. Only you can see this.</small></section>';
    }
    h += checkBlock(l);
    if (l.takeaway) h += '<section class="step takeaway"><h2><span class="sn">7</span> Take it to work: ' + esc(l.takeaway.title) + "</h2>" + l.takeaway.html + '<button type="button" class="btn btn-2" onclick="window.print()">Print this lesson</button></section>';
    var nextL = m.lessons[l.index + 1];
    var nextHref = nextL ? "#/lesson/" + nextL.id : (m.quiz ? "#/quiz/" + m.id : "#/module/" + m.id);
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
    Array.prototype.forEach.call($app.querySelectorAll(".kc-check"), function (btn) {
      btn.onclick = function () {
        var fs = btn.closest(".q"), qi = +fs.dataset.q, c = l.check[qi];
        var sel = fs.querySelector("input:checked"), fb = fs.querySelector(".fb");
        if (!sel) { fb.className = "fb warn"; fb.textContent = "Choose an answer first."; return; }
        var ok = +sel.value === c.answer;
        answered[qi] = true;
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
    if (!m || !m.quiz) return go("#/");
    if (!lessonsDone(m) && !OPEN) return go("#/module/" + id);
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
    h += '<label for="asgTxt"><h2>Your response</h2></label><textarea id="asgTxt" rows="14" placeholder="Write or paste your analysis here.">' + esc(S.n[key] || "") + '</textarea><p class="muted"><span id="wc">0</span> words. Saved automatically.</p>';
    h += '<h2>Check your work against the rubric</h2><p class="muted">Tick each criterion your response meets. All criteria must be met to submit.</p><ul class="rubric">';
    a.rubric.forEach(function (r, i) { h += '<li><label><input type="checkbox" class="rb" ' + (sub ? "checked" : "") + "> " + esc(r) + "</label></li>"; });
    h += '</ul><div class="lesson-end"><button class="btn" id="asgSubmit">' + (sub ? "Update submission" : "Submit assignment") + '</button> <button class="btn btn-2" id="asgDl">Download my response</button><p class="muted" id="asgMsg" role="status"></p></div>';
    $app.innerHTML = h; window.scrollTo(0, 0);
    var ta = document.getElementById("asgTxt"), wc = document.getElementById("wc");
    function count() { wc.textContent = (ta.value.trim().match(/\S+/g) || []).length; }
    count();
    ta.oninput = function () { count(); S.n[key] = ta.value; clearTimeout(ta._t); ta._t = setTimeout(save, 500); };
    document.getElementById("asgSubmit").onclick = function () {
      var words = (ta.value.trim().match(/\S+/g) || []).length;
      var all = Array.prototype.every.call($app.querySelectorAll(".rb"), function (c) { return c.checked; });
      var msg = document.getElementById("asgMsg");
      if (words < 150) { msg.textContent = "Your response has " + words + " words. Aim for at least 300."; return; }
      if (!all) { msg.textContent = "Revise your response until it meets every rubric criterion, then tick each one."; return; }
      S.s[m.id] = { t: new Date().toISOString().slice(0, 10), w: words }; save();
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
    var h = '<h1>Grades</h1><p class="lead">Your certification grade combines four components. Assignments and the capstone count in full once submitted, because you can only submit them when they meet every rubric criterion.</p><table class="tbl"><thead><tr><th>Component</th><th>Weight</th><th>Status</th><th>Score</th></tr></thead><tbody>';
    h += "<tr><td>Module quizzes</td><td>" + w.quiz + "%</td><td>" + g.quizTaken + " of " + g.quizTotal + " taken</td><td>" + (g.quizAvg == null ? "&ndash;" : g.quizAvg + "%") + "</td></tr>";
    h += "<tr><td>Assignments</td><td>" + w.assignment + "%</td><td>" + g.asgDone + " of " + g.asgTotal + " submitted</td><td>" + (g.asgPct == null ? "&ndash;" : g.asgPct + "%") + "</td></tr>";
    h += "<tr><td>Capstone practicum</td><td>" + w.capstone + "%</td><td>" + (S.c ? "Submitted " + esc(S.c.t) : (capUnlocked() ? "Open" : "Opens after Module 8")) + "</td><td>" + (S.c ? "100%" : "&ndash;") + "</td></tr>";
    h += "<tr><td>Certification exam</td><td>" + w.exam + "%</td><td>" + (S.x ? (S.x.rem ? "Quiz review needed" : S.x.n + " of " + CFG.examAttempts + " attempts used") : (examUnlocked() ? "Open" : "Opens after the capstone")) + "</td><td>" + (g.examBest == null ? "&ndash;" : g.examBest + "%" + (g.examBest >= CFG.passMark ? " &#10003;" : "")) + "</td></tr>";
    h += '<tr class="total"><td><strong>Final grade</strong></td><td>100%</td><td>All four components</td><td><strong>' + (g.courseGrade == null ? "&ndash;" : g.courseGrade + "%") + "</strong></td></tr></tbody></table>";
    h += "<h2>By module</h2><table class=\"tbl\"><thead><tr><th>Module</th><th>Lessons</th><th>Quiz (best)</th><th>Attempts</th><th>Assignment</th></tr></thead><tbody>";
    MODULES.forEach(function (m) {
      if (!m.built) { h += "<tr class=\"muted\"><td>" + m.number + ". " + esc(m.title) + '</td><td colspan="4">' + (m.preview ? "In the full course" : "Coming soon") + '</td></tr>'; return; }
      var q = S.q[m.id];
      h += "<tr><td>" + m.number + ". " + esc(m.title) + "</td><td>" + m.lessons.filter(lessonDone).length + " / " + m.lessons.length + "</td><td>" + (m.quiz ? (q ? q.b + "%" + (q.b >= CFG.passMark ? " &#10003;" : "") : "&ndash;") : "n/a") + "</td><td>" + (m.quiz ? (q ? q.n : 0) + " / " + CFG.quizAttempts : "n/a") + "</td><td>" + (m.assignment ? (S.s[m.id] ? "Submitted " + esc(S.s[m.id].t) : "&ndash;") : "n/a") + "</td></tr>";
    });
    h += "</tbody></table>";
    $app.innerHTML = h;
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
  function certHtml(c, sample) {
    var logo = document.querySelector(".brand-mark").outerHTML.replace('class="brand-mark"', 'class="cert-logo"');
    return '<div class="certificate' + (sample ? " sample" : "") + '"><div class="cert-in">' +
      '<div class="cert-band"></div>' +
      '<div class="cert-body">' + certSeal() +
      '<p class="cert-title">' + esc(CFG.credentialName) + '</p>' +
      '<p class="cert-small">is presented by the ' + esc(CFG.orgName) + ' to</p>' +
      '<p class="cert-name">' + esc(c.name) + '</p>' +
      '<p class="cert-desc">for successfully completing every requirement of the ' + esc(CFG.programName) + ' and demonstrating the ability to design, deliver and evaluate effective workplace training.</p>' +
      '<div class="cert-row">' +
        '<div class="cert-stats"><div><b>' + esc(CFG.learningHours || 25) + '</b><span>Learning hours</span></div><div><b>' + esc(CFG.lessonCount || 45) + '</b><span>Lessons</span></div><div><b>' + esc(CFG.certValidYears) + '</b><span>Years valid</span></div></div>' +
        '<div class="cert-line"><b>' + esc(certDate(c.issued)) + '</b><span>Date of issue</span></div>' +
        '<div class="cert-line cert-sign"><b class="sig">' + esc(CFG.signatory || "Milo") + '</b><span>' + esc(CFG.signatoryTitle || "Founder and Program Director") + '</span></div>' +
      '</div>' +
      '<div class="cert-meta"><div><span>Certification ID</span><b>' + esc(c.id) + '</b></div><div><span>Period of certification</span><b>' + esc(certDate(c.issued)) + ' to ' + esc(certDate(c.exp)) + '</b></div></div>' +
      '</div>' +
      '<div class="cert-foot">' + logo + '<div><b>' + esc(CFG.orgName) + '</b><span>Aligned with the Talent Development Capability Model of the Association for Talent Development. The Academy is independent and not affiliated with or endorsed by ATD. Verify this credential with the Academy using its certification ID.</span></div></div>' +
      '</div>' + (sample ? '<div class="watermark">SAMPLE</div>' : "") + "</div>";
  }
  function makeCert(name, sample) {
    var today = new Date().toISOString().slice(0, 10), exp = (parseInt(today.slice(0, 4), 10) + CFG.certValidYears) + today.slice(4);
    return { name: name, id: sample ? CFG.certIdPrefix + "-XXXX-XXXX-XXXX" : certId(today), issued: today, exp: exp };
  }

  function viewCert() {
    renderNav("cert");
    var g = grades();
    var reqs = [
      ["All 9 modules complete", allModulesDone()],
      ["Capstone practicum complete", capDone()],
      ["Certification exam " + CFG.passMark + "% or higher", examPassed()],
      ["Final grade of " + CFG.passMark + "% or higher" + (g.courseGrade != null ? " (currently " + g.courseGrade + "%)" : ""), g.courseGrade != null && g.courseGrade >= CFG.passMark]
    ];
    var ready = !REVIEWER && !SAMPLE && reqs.every(function (r) { return r[1]; });
    var h = '<h1>Certificate</h1><p class="lead">Your certificate is issued with a unique certification ID and is valid for ' + CFG.certValidYears + " years. </p>";
    if (SAMPLE) h += ctaHtml("Earn your certificate in the full program");
    if (REVIEWER) h += '<p class="banner">Reviewer edition: certificates are not issued here. Use the preview below to show the design.</p>';
    h += '<ul class="reqs">' + reqs.map(function (r) { return '<li class="' + (r[1] ? "done" : "") + '">' + esc(r[0]) + "</li>"; }).join("") + "</ul>";
    if (S.cert && !REVIEWER && !SAMPLE) {
      h += '<p class="ok">Congratulations. You are a ' + esc(CFG.credentialName) + '. Keep your certification ID: you will use it for continuing education and recertification.</p>' + certHtml(S.cert, false) + '<div class="lesson-end"><button class="btn" onclick="window.print()">Print or save as PDF</button></div>';
    } else if (ready) {
      h += '<div class="panel"><h2>You have met every requirement</h2><label for="certName">Your name exactly as it should appear on your certificate</label><div class="name-form"><div><input id="certName" value="' + esc(S.name) + '" autocomplete="name"><button class="btn" id="issueBtn">Issue my certificate</button></div></div><p class="muted" id="certMsg" role="status"></p></div>';
    } else {
      h += '<button class="btn btn-2" id="sampleBtn">Preview the certificate design</button><div id="certWrap"></div>';
    }
    $app.innerHTML = h;
    var sb = document.getElementById("sampleBtn");
    if (sb) sb.onclick = function () { document.getElementById("certWrap").innerHTML = certHtml(makeCert(S.name || "Learner Name", true), true) + '<button class="btn btn-2" onclick="window.print()">Print preview</button>'; };
    var ib = document.getElementById("issueBtn");
    if (ib) ib.onclick = function () {
      var n = document.getElementById("certName").value.trim();
      if (n.split(/\s+/).length < 2) { document.getElementById("certMsg").textContent = "Please enter your first and last name."; return; }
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
    if (!capUnlocked()) { $app.innerHTML = lockedPanel(CAP.title, "The capstone opens when you complete all nine modules, including every quiz and assignment."); return; }
    var d = S.n.cap || {}, sub = S.c;
    var h = '<p class="crumb"><a href="#/">Dashboard</a> / Capstone</p><h1>' + esc(CAP.title) + ': ' + esc(CAP.subtitle) + '</h1>';
    h += '<div class="meta"><span>about ' + mins(CAP.minutes) + '</span><span>No recording needed</span>' + (sub ? '<span class="ok">Submitted ' + esc(sub.t) + '</span>' : "") + '</div>';
    h += '<div class="prose">' + CAP.overview + '</div>';
    h += '<div class="panel"><h2>By completing the capstone, you will show that you can:</h2><ul>' + CAP.objectives.map(function (o) { return "<li>" + esc(o) + "</li>"; }).join("") + '</ul></div>';
    h += '<h2>Four steps</h2><ol class="cap-steps">' + CAP.steps.map(function (st) { return '<li><h3>' + esc(st.title) + ' <small class="muted">about ' + st.minutes + ' min</small></h3>' + st.html + '</li>'; }).join("") + '</ol>';
    h += '<h2 id="rubric">Capstone rubric</h2><p class="muted">To submit, every criterion must be at 3 (Proficient) or higher.</p><div class="tbl-wrap"><table class="tbl rubric-tbl"><thead><tr><th>Criterion</th>' + CAP.levels.map(function (l) { return "<th>" + esc(l) + "</th>"; }).join("") + '</tr></thead><tbody>';
    CAP.rubric.forEach(function (r) { h += '<tr><th scope="row">' + esc(r.name) + '</th>' + r.d.map(function (x) { return "<td>" + esc(x) + "</td>"; }).join("") + '</tr>'; });
    h += '</tbody></table></div>';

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
    h += '<div class="lesson-end"><button class="btn" id="capSubmit">' + (sub ? "Update my submission" : "Submit my capstone") + '</button> <button type="button" class="btn btn-2" id="capDl">Download my submission packet</button><p class="muted" id="capMsg" role="status"></p></div></form>';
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
      S.c = { t: new Date().toISOString().slice(0, 10), title: o.title.trim(), mins: mm, sc: o.sc };
      save();
      SCORM.comment("Capstone submitted " + S.c.t + ": \"" + S.c.title + "\" (rehearsed in " + mm + " min). Self-scores: " + CAP.rubric.map(function (r, i) { return r.name + " " + o.sc[i]; }).join("; ") + ".");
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
  function remDone(k) { return !!(S.x && S.x.rem && S.q[k] && S.q[k].p && S.q[k].p > S.x.rem.t); }
  function checkRemediation() {
    if (S.x && S.x.rem && S.x.rem.mods.every(remDone)) { S.x.n = 0; S.x.sets = (S.x.sets || 1) + 1; S.x.last = 0; delete S.x.rem; }
  }

  function viewExam() {
    renderNav("exam");
    if (!examUnlocked()) { $app.innerHTML = lockedPanel(EXAM.title, "The certification exam opens after you complete all nine modules and submit your capstone."); return; }
    if (S.x && !examPassed() && S.x.n >= CFG.examAttempts && !S.x.rem) { startRemediation(); save(); }
    var rec = S.x || { n: 0, b: 0 }, left = CFG.examAttempts - rec.n, wait = examWaitLeft();
    var h = '<p class="crumb"><a href="#/">Dashboard</a> / Certification exam</p><h1>' + esc(EXAM.title) + '</h1>';
    h += '<div class="panel"><ul class="facts"><li><b>60</b> questions drawn from all eight core modules</li><li><b>' + CFG.passMark + '%</b> to pass</li><li>About <b>' + EXAM.minutes + ' minutes</b>, no time limit</li><li><b>' + (rec.rem ? 0 : left) + '</b> of ' + CFG.examAttempts + ' attempts remaining, with ' + CFG.examWaitMinutes + ' minutes between attempts</li><li>Best score: <b>' + (rec.n ? rec.b + "%" : "none yet") + '</b></li></ul>';
    h += '<p class="muted">Each attempt draws a new set of questions. Work on your own without notes. Your results show your score for each module area so you know what to review.</p>';
    if (examPassed()) h += '<p class="ok">You passed the certification exam. <a href="#/certificate">Go to your certificate</a>.</p>';
    h += '</div>';
    if (rec.d) h += domainTable(rec.d, "Your most recent results by area");
    if (examPassed()) { /* done */ }
    else if (rec.rem) {
      h += '<div class="banner"><p><strong>You have used all ' + CFG.examAttempts + ' attempts in this set.</strong> To unlock a new set of ' + CFG.examAttempts + ' attempts, review and pass ' + (rec.rem.mods.length === 1 ? "this module quiz" : "these module quizzes") + ' again:</p><ul class="rem-list">';
      rec.rem.mods.forEach(function (k) { var m = mod(k); h += '<li class="' + (remDone(k) ? "done" : "") + '"><a href="#/quiz/' + k + '">Module ' + m.number + ': ' + esc(m.title) + '</a> ' + (remDone(k) ? '<span class="ok-inline">Passed</span>' : '<span class="muted">Not yet passed</span>') + '</li>'; });
      h += '</ul><p class="muted">Each quiz has ' + CFG.quizAttempts + ' fresh attempts. Rewatch the lessons first if you need to.</p>' + (REVIEW ? '<button class="btn btn-2" id="resetX">Reset exam (review mode)</button>' : "") + '</div>';
    }
    else if (wait > 0) { var mn = Math.ceil(wait / 60000); h += '<p class="banner">Your next attempt opens in about ' + mn + ' minute' + (mn === 1 ? "" : "s") + ', at ' + new Date(S.x.last + CFG.examWaitMinutes * 60000).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) + '. Take a break, or review the areas below ' + CFG.passMark + '%.</p>'; }
    else h += '<button class="btn" id="startExam">' + (rec.n ? "Start attempt " + (rec.n + 1) : "Start the exam") + '</button>';
    if (REVIEW && rec.n && h.indexOf('id="resetX"') < 0) h += ' <button class="btn btn-2" id="resetX">Reset exam (review mode)</button>';
    if (REVIEWER) {
      var total = Object.keys(EXAM.pool).reduce(function (a, k) { return a + EXAM.pool[k].length; }, 0), n = 1;
      h += '<section class="key-sec"><div class="key-head"><h2>Answer key: certification exam bank</h2><button class="btn btn-2 no-print" id="keyAll">Open all and print</button></div><p class="muted">All ' + total + ' questions in the exam bank, by module area. Each attempt draws 60 of them (the number from each area is shown), and answer choices are shuffled.</p>';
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
    var h = '<p class="crumb">Certification exam in progress</p><h1>' + esc(EXAM.title) + '</h1><p class="muted">Answer all ' + qs.length + ' questions, then submit. Leaving this page ends the attempt without a score.</p><form id="examForm">';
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
      var out = '<p class="crumb"><a href="#/exam">Certification exam</a> / Results</p><h1>Your score: ' + pct + '%</h1>';
      out += '<p class="' + (passed ? "ok" : "banner") + '">' + (passed ? "Congratulations, you passed the certification exam. " : "You need " + CFG.passMark + "% to pass. ") + right + " of " + qs.length + " correct. Attempts used: " + rec.n + " of " + CFG.examAttempts + "." + (!passed && rec.n < CFG.examAttempts ? " Your next attempt opens in " + CFG.examWaitMinutes + " minutes." : "") + (!passed && rec.n >= CFG.examAttempts ? " You have used every attempt in this set. Go back to the exam overview to see which quizzes to retake." : "") + '</p>';
      out += domainTable(d, "Results by area");
      out += '<div class="lesson-end">' + (passed ? '<a class="btn" href="#/certificate">Go to your certificate</a>' : '<a class="btn btn-2" href="#/exam">Back to the exam overview</a>') + '</div>';
      $app.innerHTML = out; window.scrollTo(0, 0); renderNav("exam");
      Array.prototype.forEach.call($app.querySelectorAll('a[href="#/exam"]'), function (a) { a.onclick = function (ev) { ev.preventDefault(); viewExam(); window.scrollTo(0, 0); }; });
    };
  }

  function viewHelp() {
    renderNav("help");
    $app.innerHTML = '<h1>Help</h1><div class="prose"><h2>Saving your progress</h2><p>When this course runs inside a learning management system, your progress is saved there. When you open it directly in a browser, progress is saved in that browser on this device.</p><h2>Moving through the program</h2><p>Lessons unlock in order. Each module unlocks when the previous module is complete: every lesson, a passing quiz score and a submitted assignment.</p><h2>Accessibility</h2><p>Every video has a full transcript, and every narrated lesson has its script. The course works with a keyboard and screen readers. Use your browser zoom to enlarge text.</p><h2>Certification</h2><p>Certificates are valid for ' + CFG.certValidYears + ' years. Keep your certification ID: you will use it to access continuing education and the recertification exam.</p><p class="note">' + esc(CFG.programName) + ' is offered by the ' + esc(CFG.orgName) + '. The program is aligned with the Talent Development Capability Model of the Association for Talent Development (ATD). The ' + esc(CFG.orgName) + ' is independent and is not affiliated with, certified, accredited or endorsed by the Association for Talent Development.</p><p class="muted">Version ' + esc(CFG.version) + (SCORM.connected ? " &middot; Connected to LMS (SCORM " + SCORM.version + ")" : " &middot; Standalone mode") + '</p><button class="btn btn-2" id="resetAll">Reset my progress on this device</button></div>';
    document.getElementById("resetAll").onclick = function () {
      if (window.confirm("Erase all progress saved on this device?")) { S = { v: 1, l: {}, q: {}, s: {}, n: {}, sa: null, c: null, x: null, cert: null, name: "" }; save(); go("#/"); }
    };
  }

  // ---------- router ----------
  function route() {
    var p = location.hash.replace(/^#\/?/, "").split("/");
    switch (p[0]) {
      case "module": return viewModule(p[1]);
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
  document.getElementById("brandName").textContent = CFG.programName;
  var bo = document.getElementById("brandOrg"); if (bo) bo.textContent = CFG.orgName;
  document.title = CFG.programName + (REVIEWER ? " (Reviewer Edition)" : SAMPLE ? " (Free Sample)" : "") + " | " + CFG.orgName;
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
  report();
})();
