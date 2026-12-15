/* Academy coach: written answers (lesson "Apply it", assignments, capstone) are reviewed by the
   Academy's AI coach once a day, and the feedback shows up here within 24 hours.
   Website edition only. It switches on when the site loader provides window.COACH_API
   (website/learn-src/boot.js), which saves requests to the private CoachRequests collection.
   The daily review job (tools/coach/README.md) writes the feedback back to the same item. */
(function () {
  "use strict";
  var API = null, cache = null, loading = null, inflight = {}, inflightP = {};
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function on() { API = window.COACH_API || null; return !!API; }
  function day(iso) { try { return new Date(iso).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }); } catch (e) { return ""; } }
  function time(iso) { try { return new Date(iso).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }); } catch (e) { return ""; } }

  // All of this member's requests, newest first (cached for the session).
  function list(force) {
    if (cache && !force) return Promise.resolve(cache);
    if (loading && !force) return loading;
    loading = API.list().then(function (rows) { cache = rows.sort(function (a, b) { return String(b.requestedAt).localeCompare(String(a.requestedAt)); }); loading = null; return cache; })
      .catch(function (e) { loading = null; console.warn("Coach feedback not loaded", e); cache = cache || []; return cache; });
    return loading;
  }
  function latest(rows, key) { return rows.filter(function (r) { return r.itemKey === key; })[0] || null; }
  function lastDone(rows, key) { return rows.filter(function (r) { return r.itemKey === key && r.status === "done"; })[0] || null; }
  function seenKey(r) { return "ctc-coach-seen:" + r.id; }
  function markSeen(r) { try { localStorage.setItem(seenKey(r), "1"); } catch (e) {} }
  function isSeen(r) { try { return !!localStorage.getItem(seenKey(r)); } catch (e) { return true; } }

  function render(r) {
    var f = r.feedback || {}, kind = r.kind;
    var h = '<div class="coach-fb" tabindex="-1"><p class="coach-h"><span class="coach-badge">Coach feedback</span> ' + esc(day(r.reviewedAt)) + '</p>';
    if (kind === "capstone" && f.decision) h += '<p class="coach-decision ' + (f.decision === "pass" ? "ok" : "todo") + '">' + (f.decision === "pass" ? "Capstone approved. The certification exam is open." : "Almost there: a part of your capstone is missing or needs a little more. See the notes below, add it and submit again. Once that\u2019s addressed, you pass.") + "</p>";
    if (f.summary) h += "<p>" + esc(f.summary) + "</p>";
    if (f.strengths && f.strengths.length) h += '<h4>What’s working</h4><ul>' + f.strengths.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>";
    if (f.improve && f.improve.length) h += '<h4>Try this</h4><ul>' + f.improve.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>";
    if (f.criteria && f.criteria.length) {
      h += '<h4>Rubric</h4><div class="tbl-wrap"><table class="tbl coach-crit"><tbody>' + f.criteria.map(function (c) {
        var cap = kind === "capstone", good = cap ? c.level >= 3 : !!c.level;
        return '<tr><th scope="row">' + esc(c.name) + '</th><td class="' + (good ? "ok" : "todo") + '">' + esc(cap ? c.level + " of 4" : (c.level ? "Met" : "Not yet")) + "</td><td>" + esc(c.note) + "</td></tr>";
      }).join("") + "</tbody></table></div>";
    }
    if (f.question) h += '<h4>Think about</h4><p>' + esc(f.question) + "</p>";
    h += '<p class="muted small">Reviewed by the Academy’s AI coach, with the Academy’s oversight. Questions about this feedback? <a href="/feedback.html?course=certification&amp;from=' + encodeURIComponent(location.pathname + location.hash) + '">Ask for a human review.</a></p></div>';
    return h;
  }

  function pendingNote(r, kind) {
    return '<p class="coach-pending"><span class="coach-badge">Under review</span> ' + (kind === "capstone" ? "Capstone submitted " : "Sent to your coach ") + esc(day(r.requestedAt)) + " at " + esc(time(r.requestedAt)) + ". Your coach reviews " + (kind === "capstone" ? "it" : "your answer") + " within 24 hours, and the feedback appears here.</p>";
  }

  /* Lessons and assignments: a "Submit for review" button under the answer.
     opts: { key, kind, title, getAnswer(), minWords, auto } (auto = no button; the page's own Submit calls COACH.send) */
  function mount(el, opts) {
    if (!el || !on()) return;
    function draw(rows, msg) {
      var r = latest(rows, opts.key), done = lastDone(rows, opts.key), pend = r && r.status === "pending";
      var h = "";
      if (pend) h += pendingNote(r, opts.kind);
      if (!opts.auto) h += '<div class="coach-bar"><button type="button" class="btn btn-2 coach-btn">' + (pend ? "Send my updated answer instead" : (done ? "Submit my revision for review" : "Submit for review")) + '</button> <span class="muted coach-msg" role="status" aria-live="polite">' + esc(msg || (r ? "" : "Your coach reviews your answer within 24 hours and replies here.")) + "</span></div>";
      else if (msg) h += '<p class="muted coach-msg" role="status">' + esc(msg) + "</p>";
      if (done) { h += render(done); markSeen(done); }
      el.innerHTML = h;
      var b = el.querySelector(".coach-btn");
      if (b) b.onclick = function () { b.disabled = true; send(opts).then(function (m) { draw(cache, m); }); };
    }
    el.innerHTML = '<p class="muted">Loading coach feedback…</p>';
    list().then(function (rows) { draw(rows); });
    el._redraw = function (msg) { list().then(function (rows) { draw(rows, msg); }); };
  }

  // Saves a review request. Resolves with a message for the learner.
  function send(opts) {
    if (!on()) return Promise.resolve("");
    var answer = opts.getAnswer(), words = (JSON.stringify(answer).match(/[A-Za-z]+/g) || []).length;
    if (opts.minWords && words < opts.minWords) return Promise.resolve("Write a little more first (a few sentences), then submit it for review.");
    // One request per answer: ignore repeat clicks and resubmits of an unchanged answer that is still waiting.
    var same = JSON.stringify(answer), prev = latest(cache || [], opts.key);
    if (inflight[opts.key] === same) return inflightP[opts.key];
    if (prev && prev.status === "pending" && prev.answer && JSON.stringify(prev.answer) === same) return Promise.resolve("Submitted. Your coach will reply here within 24 hours.");
    var row = { itemKey: opts.key, kind: opts.kind, itemTitle: opts.title, answer: answer, status: "pending", requestedAt: new Date().toISOString() };
    inflight[opts.key] = same;
    inflightP[opts.key] = API.send(row).then(function (saved) {
      cache = [Object.assign({}, row, saved || {})].concat(cache || []);
      delete inflight[opts.key];
      return "Submitted. Your coach will reply here within 24 hours.";
    }).catch(function () { delete inflight[opts.key]; return "That didn’t go through. Check your connection and try again. Your answer is saved."; });
    return inflightP[opts.key];
  }

  /* Capstone review status: "none", "pending", "pass", "revise" (for the latest submission). */
  function capStatus() {
    return list().then(function (rows) {
      var r = latest(rows, "cap");
      if (!r) return { status: "none" };
      if (r.status !== "done") return { status: "pending", row: r };
      return { status: (r.feedback && r.feedback.decision) === "pass" ? "pass" : "revise", row: r };
    });
  }

  // Dashboard notice for feedback the learner hasn't opened yet.
  function news(el, href) {
    if (!el || !on()) return;
    list().then(function (rows) {
      var seen = {}, fresh = rows.filter(function (r) { if (r.status !== "done" || seen[r.itemKey] || isSeen(r)) return false; seen[r.itemKey] = 1; return true; });
      if (!fresh.length) return;
      el.innerHTML = '<div class="panel coach-news"><h2><span class="coach-badge">New</span> Your coach replied</h2><ul>' + fresh.map(function (r) { return '<li><a href="' + href(r) + '">' + esc(r.itemTitle || r.itemKey) + "</a> <span class=\"muted\">" + esc(day(r.reviewedAt)) + "</span></li>"; }).join("") + "</ul></div>";
    });
  }

  window.COACH = { on: on, mount: mount, send: send, render: render, pendingNote: pendingNote, capStatus: capStatus, news: news, list: list, markSeen: markSeen };
})();
