"use strict";
/* Temporal, illustrated — static SLoD-style player. No deps. */
(function () {
  function box(x, y, w, h, title, sub, cls) {
    return '<g class="' + (cls || "") + '">' +
      '<rect class="nd" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="10"/>' +
      '<text class="nd-title" x="' + (x + 12) + '" y="' + (y + 24) + '">' + title + "</text>" +
      (sub ? '<text class="nd-sub" x="' + (x + 12) + '" y="' + (y + 42) + '">' + sub + "</text>" : "") +
      "</g>";
  }
  function wire(x1, y1, x2, y2, cls) {
    return '<line class="lnk ' + (cls || "") + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" marker-end="url(#ah)"/>';
  }
  function tok(x, y, fill) {
    return '<circle class="tok pulse" cx="' + x + '" cy="' + y + '" r="8" fill="' + (fill || "#ffd43b") + '"/>';
  }
  function note(x, y, text, fill) {
    return '<text class="lbl" x="' + x + '" y="' + y + '"' + (fill ? ' fill="' + fill + '"' : "") + ">" + text + "</text>";
  }
  function defs() {
    return "<defs><marker id=\"ah\" markerWidth=\"8\" markerHeight=\"8\" refX=\"7\" refY=\"4\" orient=\"auto\">" +
      '<path d="M0,0 L8,4 L0,8 z" fill="#333"/></marker></defs>';
  }

  var CHAPTERS = [
    {
      id: "problem", title: "1 · No shared log",
      idea: "Caller → A → B over RPC. One crash and nobody agrees.",
      html: "",
      sources: [{ t: "docs", u: "https://docs.temporal.io/workflows" }],
      steps: ["call A", "A = OK", "B times out", "caller gone"],
      draw: function (s, st) {
        var h = defs();
        h += box(40, 130, 140, 70, "Caller", "", st >= 3 ? "dim" : "");
        h += box(290, 130, 140, 70, "A", "", "");
        h += box(520, 130, 140, 70, "B", "", st >= 2 ? "" : "dim");
        h += wire(180, 165, 290, 165) + wire(430, 165, 520, 165);
        if (st === 0) h += tok(235, 165);
        if (st === 1) h += tok(360, 165, "#69db7c") + note(300, 240, "A = OK ✓", "#2b8a3e");
        if (st === 2) h += tok(475, 165, "#ff8787") + note(510, 240, "timeout — ran?", "#c92a2a");
        if (st >= 3) h += note(60, 250, "A: done · B: ? · caller: ✕", "#c92a2a");
        s.innerHTML = h;
      }
    },
    {
      id: "durable", title: "2 · Code resumes, never restarts",
      idea: "demo-1: one run, tracked by History, run by Workers.",
      html: "",
      sources: [{ t: "docs", u: "https://docs.temporal.io/workflows" }],
      steps: ["start demo-1", "recorded", "worker lost", "resumed"],
      draw: function (s, st) {
        var h = defs();
        h += box(40, 130, 130, 70, "Client", "", "");
        h += box(230, 130, 160, 70, "Frontend", "", "");
        h += box(460, 130, 170, 70, "History", "demo-1", st >= 1 ? "" : "dim");
        h += wire(170, 165, 230, 165) + wire(390, 165, 460, 165);
        h += box(230, 250, 400, 56, "A → B → sleep", "workflow code", st >= 1 ? "" : "dim");
        if (st === 0) h += tok(200, 165);
        if (st === 1) h += tok(545, 165, "#69db7c") + note(460, 230, "Open ✓", "#2b8a3e");
        if (st === 2) h += note(230, 235, "worker ✕ — code gone, execution stays", "#c92a2a");
        if (st >= 3) h += tok(300, 278, "#69db7c") + note(340, 282, "continues ✓", "#2b8a3e");
        s.innerHTML = h;
      }
    },
    {
      id: "history", title: "3 · Replay, don't re-run",
      idea: "History grows; a new Worker replays it to the tip.",
      html: "",
      sources: [{ t: "docs", u: "https://docs.temporal.io/encyclopedia/event-history" }],
      steps: ["1 event", "+ A result", "+ B, signal", "replay to tip"],
      draw: function (s, st) {
        var h = defs();
        var n = [1, 2, 4, 5][st];
        for (var i = 0; i < 5; i++) {
          var x = 50 + i * 125, on = i < n;
          h += '<g class="' + (on ? "" : "dim") + '"><rect class="evt' + (on && i === n - 1 ? " active" : on ? " done" : "") +
            '" x="' + x + '" y="140" width="110" height="60" rx="8"/>' +
            '<text class="lbl" x="' + (x + 10) + '" y="168">e' + (i + 1) + "</text></g>";
        }
        if (st >= 3) h += '<rect x="40" y="120" width="640" height="100" rx="10" fill="none" stroke="#0b7285" stroke-width="2" stroke-dasharray="8 6"/>' +
          note(50, 245, "replay 1..N — results reused, never re-run ✓", "#0b7285");
        else h += tok(50 + (n - 1) * 125 + 110, 170);
        s.innerHTML = h;
      }
    },
    {
      id: "queues", title: "4 · Poll, don't push",
      idea: "Idle Workers ask. Matching hands them the next Task.",
      html: "",
      sources: [{ t: "docs", u: "https://docs.temporal.io/task-queue" }],
      steps: ["idle polls", "task to A-pool", "schedule B", "task to B-pool"],
      draw: function (s, st) {
        var h = defs();
        h += box(40, 60, 150, 66, "A-pool", "queue-a", "");
        h += box(40, 230, 150, 66, "B-pool", "queue-b", "");
        h += box(300, 140, 150, 76, "Matching", "queues", "");
        h += box(540, 140, 150, 76, "History", "tasks", st >= 2 ? "" : "dim");
        h += '<line class="lnk poll" x1="190" y1="85" x2="300" y2="160" marker-end="url(#ah)"/>';
        h += '<line class="lnk poll" x1="190" y1="263" x2="300" y2="195" marker-end="url(#ah)"/>';
        if (st === 1) h += tok(245, 120, "#69db7c");
        if (st === 2) h += tok(495, 178);
        if (st >= 3) h += tok(245, 230, "#69db7c");
        s.innerHTML = h;
      }
    },
    {
      id: "retries", title: "5 · Fail, wait, win",
      idea: "B fails once. Backoff. Wins. Observed exactly once.",
      html: "",
      sources: [{ t: "docs", u: "https://docs.temporal.io/encyclopedia/retry-policies" }],
      steps: ["try 1", "timeout", "try 2", "done"],
      draw: function (s, st) {
        var h = defs();
        h += '<rect x="60" y="140" width="260" height="60" rx="10" fill="' + (st === 1 ? "#ffe3e3" : st >= 3 ? "#d3f9d8" : "#fff") + '" stroke="#333" stroke-width="2"/>' +
          '<text class="nd-title" x="72" y="166">try 1</text>';
        h += '<rect x="400" y="140" width="260" height="60" rx="10" fill="' + (st >= 3 ? "#d3f9d8" : "#fff") + '" stroke="#333" stroke-width="' + (st >= 2 ? 2 : 1) + '" opacity="' + (st >= 2 ? 1 : 0.35) + '"/>' +
          '<text class="nd-title" x="412" y="166">try 2</text>';
        if (st === 0) h += tok(190, 170);
        if (st === 1) h += note(120, 230, "timeout ✕", "#c92a2a") + tok(360, 170, "#ff8787");
        if (st === 2) h += tok(530, 170);
        if (st >= 3) h += note(470, 230, "done ✓", "#2b8a3e");
        s.innerHTML = h;
      }
    },
    {
      id: "messaging", title: "6 · Three verbs",
      idea: "Signal writes · Query reads · Update writes + replies.",
      html: "",
      sources: [{ t: "docs", u: "https://docs.temporal.io/encyclopedia/workflow-message-passing" }],
      steps: ["signal in", "query in", "update in", "in order"],
      draw: function (s, st) {
        var h = defs();
        h += box(40, 140, 150, 70, "demo-1", "running", "");
        var xs = [270, 420, 570], names = ["Signal", "Query", "Update"];
        for (var i = 0; i < 3; i++) {
          var on = st >= i;
          h += '<g class="' + (on ? "" : "dim") + '"><rect x="' + xs[i] + '" y="140" width="110" height="70" rx="10" fill="#fff" stroke="#333" stroke-width="' + (on ? 2 : 1) + '"/>' +
            '<text class="nd-title" x="' + (xs[i] + 12) + '" y="168">' + names[i] + "</text></g>";
          if (on && st === i) h += tok(xs[i] + 55, 110, i === 1 ? "#74c0fc" : "#ffd43b");
          if (on) h += wire(190, 175, xs[i], 175);
        }
        s.innerHTML = h;
      }
    },
    {
      id: "cluster", title: "7 · Three services + a DB",
      idea: "Frontend routes · History owns · Matching dispatches · DB remembers.",
      html: "",
      sources: [{ t: "server", u: "https://github.com/temporalio/temporal/tree/main/docs/architecture" }],
      steps: ["route", "dispatch", "timer fires", "closed"],
      draw: function (s, st) {
        var h = defs();
        h += box(30, 120, 130, 66, "Workers", "poll", "");
        h += box(200, 120, 130, 66, "Frontend", "", "");
        h += box(370, 120, 150, 66, "History", "demo-1", "");
        h += box(370, 250, 150, 60, "DB", "", "");
        h += box(560, 120, 130, 66, "Matching", "", st >= 1 ? "" : "dim");
        h += '<line class="lnk poll" x1="160" y1="153" x2="200" y2="153" marker-end="url(#ah)"/>';
        h += wire(330, 153, 370, 153) + wire(420, 186, 420, 250);
        if (st === 0) h += tok(280, 153);
        if (st >= 1) h += wire(520, 153, 560, 153, "lnk-good") + tok(540, 153, "#69db7c");
        if (st === 2) h += tok(445, 220, "#ffd43b") + note(470, 240, "fires", "#e67700");
        if (st >= 3) h += note(30, 270, "WorkflowClosed ✓", "#2b8a3e");
        s.innerHTML = h;
      }
    }
  ];

  var ci = 0, si = 0, timer = null;
  var svg = document.getElementById("diagram");
  var titleEl = document.getElementById("chapterTitle");
  var ideaEl = document.getElementById("chapterIdea");
  var narEl = document.getElementById("narrative");
  var capEl = document.getElementById("stepCaption");
  var srcEl = document.getElementById("sources");
  var dotsEl = document.getElementById("dots");
  var idxEl = document.getElementById("frameIndex");
  var menu = document.getElementById("menu");
  var menuBtn = document.getElementById("menuBtn");
  var btnPlay = document.getElementById("btnPlay");

  function buildMenu() {
    menu.innerHTML = "";
    CHAPTERS.forEach(function (c, i) {
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.href = "#" + c.id; a.textContent = c.title; a.setAttribute("role", "menuitem");
      if (i === ci) a.className = "active";
      li.appendChild(a); menu.appendChild(li);
    });
  }

  function render() {
    var c = CHAPTERS[ci];
    document.title = "Temporal, illustrated — " + c.title;
    titleEl.textContent = c.title;
    ideaEl.textContent = c.idea;
    narEl.innerHTML = c.html;
    narEl.style.display = c.html ? "" : "none";
    capEl.textContent = (si + 1) + "/" + c.steps.length + " — " + c.steps[si];
    srcEl.innerHTML = "Sources: " + c.sources.map(function (x) {
      return '<a href="' + x.u + '" target="_blank" rel="noreferrer">' + x.t + "</a>";
    }).join(" · ");
    dotsEl.innerHTML = "";
    for (var i = 0; i < c.steps.length; i++) {
      (function (k) {
        var b = document.createElement("button");
        b.className = "dot" + (k === si ? " on" : "");
        b.title = "Step " + (k + 1);
        b.setAttribute("aria-label", "Step " + (k + 1));
        b.addEventListener("click", function () { stop(); si = k; render(); });
        dotsEl.appendChild(b);
      })(i);
    }
    idxEl.textContent = (ci + 1) + " / " + CHAPTERS.length;
    document.getElementById("btnBack").disabled = si === 0;
    document.getElementById("btnFwd").disabled = si === c.steps.length - 1;
    document.getElementById("btnPrevChapter").disabled = ci === 0;
    document.getElementById("btnNextChapter").disabled = ci === CHAPTERS.length - 1;
    c.draw(svg, si);
    buildMenu();
    if (location.hash !== "#" + c.id) history.replaceState(null, "", "#" + c.id);
  }

  function stop() { if (timer) { clearInterval(timer); timer = null; } btnPlay.textContent = "▶"; }
  function play() {
    if (timer) { stop(); return; }
    btnPlay.textContent = "⏸";
    timer = setInterval(function () {
      var c = CHAPTERS[ci];
      if (si < c.steps.length - 1) { si++; render(); }
      else if (ci < CHAPTERS.length - 1) { ci++; si = 0; render(); }
      else stop();
    }, 1600);
  }

  document.getElementById("btnBack").addEventListener("click", function () { stop(); if (si > 0) si--; render(); });
  document.getElementById("btnFwd").addEventListener("click", function () { stop(); var c = CHAPTERS[ci]; if (si < c.steps.length - 1) si++; render(); });
  document.getElementById("btnPrevChapter").addEventListener("click", function () { stop(); if (ci > 0) { ci--; si = 0; render(); } });
  document.getElementById("btnNextChapter").addEventListener("click", function () { stop(); if (ci < CHAPTERS.length - 1) { ci++; si = 0; render(); } });
  btnPlay.addEventListener("click", play);
  menuBtn.addEventListener("click", function () {
    var open = menu.hidden;
    menu.hidden = !open;
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  });
  document.addEventListener("click", function (e) {
    if (!menu.hidden && e.target !== menuBtn && !menu.contains(e.target)) menu.hidden = true;
  });
  document.addEventListener("keydown", function (e) {
    if (e.keyCode === 37) { stop(); if (si > 0) { si--; render(); } }
    else if (e.keyCode === 39) { stop(); var c = CHAPTERS[ci]; if (si < c.steps.length - 1) { si++; render(); } }
  });
  window.addEventListener("hashchange", function () {
    var id = location.hash.replace(/^#/, "");
    for (var i = 0; i < CHAPTERS.length; i++) {
      if (CHAPTERS[i].id === id && i !== ci) { stop(); ci = i; si = 0; render(); break; }
    }
  });

  (function init() {
    var id = (location.hash || "").replace(/^#/, "");
    for (var i = 0; i < CHAPTERS.length; i++) if (CHAPTERS[i].id === id) { ci = i; break; }
    render();
  })();
})();
