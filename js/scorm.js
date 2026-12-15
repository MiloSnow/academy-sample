/* SCORM 1.2 / 2004 bridge with a localStorage fallback.
   The same package runs inside an LMS (progress saved to the LMS)
   or opened directly from disk or a website (progress saved in the browser). */
(function () {
  var api = null, version = null, finished = false;

  function findAPI(win) {
    var tries = 0;
    while (win && tries < 12) {
      if (win.API_1484_11) { version = "2004"; return win.API_1484_11; }
      if (win.API) { version = "1.2"; return win.API; }
      if (win.parent && win.parent !== win) { win = win.parent; } else { break; }
      tries++;
    }
    return null;
  }

  function locate() {
    try { api = findAPI(window); } catch (e) { api = null; }
    if (!api) { try { if (window.opener) api = findAPI(window.opener); } catch (e) { api = null; } }
  }

  var K = {
    "1.2": { suspend: "cmi.suspend_data", location: "cmi.core.lesson_location", name: "cmi.core.student_name",
             raw: "cmi.core.score.raw", min: "cmi.core.score.min", max: "cmi.core.score.max" },
    "2004": { suspend: "cmi.suspend_data", location: "cmi.location", name: "cmi.learner_name",
              raw: "cmi.score.raw", min: "cmi.score.min", max: "cmi.score.max", scaled: "cmi.score.scaled" }
  };

  function call(fn12, fn04, a, b) {
    if (!api) return "";
    try { return version === "2004" ? api[fn04](a, b) : api[fn12](a, b); } catch (e) { return ""; }
  }
  function get(k) { return call("LMSGetValue", "GetValue", k); }
  function set(k, v) { return call("LMSSetValue", "SetValue", k, String(v)); }
  function commit() { return call("LMSCommit", "Commit", ""); }

  var SCORM = {
    connected: false,
    version: null,
    init: function () {
      locate();
      if (api) {
        var ok = version === "2004" ? api.Initialize("") : api.LMSInitialize("");
        SCORM.connected = String(ok) === "true";
        SCORM.version = version;
        if (SCORM.connected && version === "1.2") {
          var st = get("cmi.core.lesson_status");
          if (st === "not attempted" || st === "") set("cmi.core.lesson_status", "incomplete");
        }
        if (SCORM.connected && version === "2004") {
          if (get("cmi.completion_status") === "unknown" || get("cmi.completion_status") === "not attempted") set("cmi.completion_status", "incomplete");
        }
      }
      return SCORM.connected;
    },
    load: function (storageKey) {
      var raw = "";
      if (SCORM.connected) raw = get(K[version].suspend);
      if (!raw) { try { raw = localStorage.getItem(storageKey) || ""; } catch (e) { raw = ""; } }
      try { return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
    },
    save: function (storageKey, data) {
      var raw = JSON.stringify(data);
      try { localStorage.setItem(storageKey, raw); } catch (e) {}
      if (SCORM.connected) {
        if (version === "1.2" && raw.length > 4000) {
          // SCORM 1.2 limits suspend_data to 4096 characters: keep the compact core only.
          raw = JSON.stringify({ v: data.v, name: data.name, p: data.p, l: data.l, q: data.q, s: data.s, sa: data.sa, c: data.c, x: data.x, cert: data.cert, rc: data.rc, k: data.k });
        }
        set(K[version].suspend, raw);
        commit();
      }
    },
    learnerName: function () {
      if (!SCORM.connected) return "";
      var n = get(K[version].name) || "";
      if (n.indexOf(",") > -1) { var p = n.split(","); n = (p[1] || "").trim() + " " + (p[0] || "").trim(); }
      return n.trim();
    },
    setLocation: function (loc) { if (SCORM.connected) { set(K[version].location, loc); } },
    setScore: function (pct) {
      if (!SCORM.connected) return;
      var k = K[version];
      set(k.min, 0); set(k.max, 100); set(k.raw, Math.round(pct));
      if (version === "2004") set(k.scaled, (Math.round(pct) / 100).toFixed(2));
      commit();
    },
    setProgress: function (fraction) {
      if (SCORM.connected && version === "2004") { set("cmi.progress_measure", fraction.toFixed(2)); }
    },
    comment: function (text) {
      // Leaves a note the LMS can show to graders (capstone link and self-scores).
      if (!SCORM.connected) return;
      try {
        if (version === "2004") {
          var n = parseInt(get("cmi.comments_from_learner._count"), 10) || 0;
          set("cmi.comments_from_learner." + n + ".comment", String(text).slice(0, 4000));
          set("cmi.comments_from_learner." + n + ".timestamp", new Date().toISOString().slice(0, 19));
        } else {
          set("cmi.comments", String(text).slice(0, 4000));
        }
        commit();
      } catch (e) {}
    },
    complete: function (passed) {
      if (!SCORM.connected) return;
      if (version === "1.2") { set("cmi.core.lesson_status", passed ? "passed" : "completed"); }
      else { set("cmi.completion_status", "completed"); set("cmi.success_status", passed ? "passed" : "unknown"); }
      commit();
    },
    finish: function () {
      if (!SCORM.connected || finished) return;
      finished = true;
      if (version === "1.2") { set("cmi.core.exit", "suspend"); api.LMSFinish(""); }
      else { set("cmi.exit", "suspend"); api.Terminate(""); }
    }
  };
  window.SCORM = SCORM;
})();
