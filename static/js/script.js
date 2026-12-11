(() => {
  const $ = (id) => document.getElementById(id);
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const topic = $("topic"),
    btn = $("researchBtn");
  let timers = [],
    lastReport = "";

  /* ---------- spring physics (stiffness / damping, like a real spring) ---------- */
  class Spring {
    constructor(cb, k = 170, c = 16) {
      Object.assign(this, {
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        tx: 0,
        ty: 0,
        cb,
        k,
        c,
        on: false,
        t: 0,
      });
    }
    to(x, y) {
      this.tx = x;
      this.ty = y;
      if (!this.on) {
        this.on = true;
        this.t = performance.now();
        requestAnimationFrame((n) => this.step(n));
      }
    }
    step(n) {
      const dt = Math.max(0, Math.min((n - this.t) / 1000, 0.032));
      this.t = n;
      this.vx += (-this.k * (this.x - this.tx) - this.c * this.vx) * dt;
      this.vy += (-this.k * (this.y - this.ty) - this.c * this.vy) * dt;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.cb(this.x, this.y);
      const rest =
        Math.abs(this.vx) +
          Math.abs(this.vy) +
          Math.abs(this.x - this.tx) +
          Math.abs(this.y - this.ty) <
        0.02;
      if (rest) {
        this.x = this.tx;
        this.y = this.ty;
        this.cb(this.x, this.y);
        this.on = false;
      } else requestAnimationFrame((m) => this.step(m));
    }
  }

  /* cursor-following glow */
  const glow = $("glow");
  const gs = new Spring(
    (x, y) => (glow.style.transform = `translate3d(${x}px,${y}px,0)`),
    55,
    13,
  );
  gs.to(innerWidth / 2 - 300, 120);
  addEventListener("pointermove", (e) => {
    if (!RM) gs.to(e.clientX - 300, e.clientY - 300);
  });

  /* magnetic buttons */
  document.querySelectorAll("[data-magnetic]").forEach((el) => {
    const s = new Spring(
      (x, y) => (el.style.transform = `translate(${x}px,${y}px)`),
      220,
      14,
    );
    el.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch" || RM) return;
      const r = el.getBoundingClientRect();
      s.to(
        (e.clientX - r.left - r.width / 2) * 0.3,
        (e.clientY - r.top - r.height / 2) * 0.45,
      );
    });
    el.addEventListener("pointerleave", () => s.to(0, 0));
  });

  /* scroll progress bar */
  const pg = $("progress");
  const upd = () => {
    const m = document.documentElement.scrollHeight - innerHeight;
    pg.style.transform = `scaleX(${m > 0 ? scrollY / m : 0})`;
  };
  addEventListener("scroll", upd, { passive: true });
  addEventListener("resize", upd);
  upd();

  /* split headline: words rise from a mask */
  const h1 = $("h1");
  h1.innerHTML = h1.dataset.t
    .split("|")
    .map(
      (line, li) =>
        `<span class="ln${li ? " mut" : ""}">` +
        line
          .trim()
          .split(" ")
          .map(
            (w, i) =>
              `<span class="w"><span style="animation-delay:${(li * 4 + i) * 70 + 120}ms">${w}</span></span>`,
          )
          .join(" ") +
        "</span>",
    )
    .join("");

  /* reveal on scroll */
  const io = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      }),
    { threshold: 0.1 },
  );
  const reveal = () =>
    document.querySelectorAll(".rev:not(.in)").forEach((el, i) => {
      el.style.transitionDelay = (i % 6) * 70 + "ms";
      io.observe(el);
    });
  reveal();

  /* count-up number */
  function count(el, to) {
    if (to == null || RM) {
      el.textContent = to ?? "–";
      return;
    }
    const t0 = performance.now();
    (function f(n) {
      const p = Math.min((n - t0) / 1200, 1),
        e = 1 - Math.pow(2, -10 * p);
      el.textContent = (to * e).toFixed(Number.isInteger(to) ? 0 : 1);
      if (p < 1) requestAnimationFrame(f);
      else el.textContent = to;
    })(t0);
  }

  /* ---------- helpers ---------- */
  const text = (v) =>
    Array.isArray(v)
      ? v.map((b) => (typeof b === "string" ? b : b.text || "")).join("\n")
      : v == null
        ? ""
        : String(v);
  const esc = (s) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  function toast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.classList.add("show");
    setTimeout(() => t.classList.remove("show"), 2200);
  }
  const inline = (s) =>
    esc(s)
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/(?<![\w*])\*(?!\s)(.+?)\*(?!\w)/g, "<em>$1</em>")
      .replace(
        /(https?:\/\/[^\s<)\]]+)/g,
        '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>',
      );
  function md(src) {
    const out = [];
    let list = null;
    const close = () => {
      if (list) {
        out.push(`</${list}>`);
        list = null;
      }
    };
    for (const raw of src.split("\n")) {
      const l = raw.trim();
      if (!l) {
        close();
        continue;
      }
      let m;
      if ((m = l.match(/^(#{1,4})\s+(.*)/))) {
        close();
        const n = Math.min(m[1].length, 3);
        out.push(`<h${n}>${inline(m[2])}</h${n}>`);
      } else if ((m = l.match(/^[-*•]\s+(.*)/))) {
        if (list !== "ul") {
          close();
          out.push("<ul>");
          list = "ul";
        }
        out.push(`<li>${inline(m[1])}</li>`);
      } else if ((m = l.match(/^\d+[.)]\s+(.*)/))) {
        if (list !== "ol") {
          close();
          out.push("<ol>");
          list = "ol";
        }
        out.push(`<li>${inline(m[1])}</li>`);
      } else if ((m = l.match(/^\*\*([^*]+?)\*\*:?$/))) {
        close();
        out.push(`<h2>${esc(m[1])}</h2>`);
      } else {
        close();
        out.push(`<p>${inline(l)}</p>`);
      }
    }
    close();
    return out.join("");
  }
  const bullets = (s) =>
    (s || "")
      .split("\n")
      .map((l) => l.replace(/^\s*[-*•]\s*/, "").trim())
      .filter(Boolean);
  function parseCritic(f) {
    const score = (f.match(/Score\s*:?\s*(\d+(?:\.\d+)?)\s*\/\s*10/i) || [])[1];
    const sec = (a, b) => {
      const r = new RegExp(a + "\\s*:?\\s*([\\s\\S]*?)(?=" + b + "|$)", "i");
      return (f.match(r) || [])[1] || "";
    };
    return {
      score: score ? parseFloat(score) : null,
      strengths: bullets(sec("Strengths", "Areas to Improve|One line verdict")),
      improve: bullets(sec("Areas to Improve", "One line verdict")),
      verdict: sec("One line verdict", "$(?![\\s\\S])").trim(),
    };
  }

  /* ---------- pipeline progress (visual; backend is one request) ---------- */
  const steps = [...document.querySelectorAll(".pipe li")];
  const titles = [
    "Search agent is finding sources…",
    "Reader agent is reading the best page…",
    "Writer is drafting your report…",
    "Critic is reviewing the report…",
  ];
  function setStep(n) {
    steps.forEach((s, i) => {
      s.classList.toggle("done", i < n);
      s.classList.toggle("active", i === n);
    });
    $("loadTitle").textContent = titles[Math.min(n, 3)];
  }
  function startProgress() {
    setStep(0);
    [7000, 14000, 30000].forEach((t, i) =>
      timers.push(setTimeout(() => setStep(i + 1), t)),
    );
  }
  const stopProgress = () => {
    timers.forEach(clearTimeout);
    timers = [];
  };

  /* ---------- main ---------- */
  async function startResearch() {
    const q = topic.value.trim();
    if (!q) {
      topic.focus();
      return toast("Enter a research topic first");
    }
    $("home").classList.add("hidden");
    $("results").classList.add("hidden");
    $("loading").classList.remove("hidden");
    scrollTo({ top: 0 });
    btn.disabled = true;
    startProgress();
    try {
      const res = await fetch("/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: q }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Research failed");
      stopProgress();
      setStep(4);
      await new Promise((r) => setTimeout(r, 700));
      render(q, data);
    } catch (e) {
      stopProgress();
      $("loading").classList.add("hidden");
      $("home").classList.remove("hidden");
      toast(e.message);
    } finally {
      btn.disabled = false;
    }
  }
  function render(q, d) {
    const report = text(d.report),
      search = text(d.search_results),
      scraped = text(d.scraped_content),
      fb = text(d.feedback);
    lastReport = report;
    $("rTitle").textContent = q;
    $("report").innerHTML = md(report);
    document
      .querySelectorAll("#report > *")
      .forEach((el) => el.classList.add("rev"));
    $("searchResults").textContent = search;
    $("scrapedContent").textContent = scraped;
    $("feedback").textContent = fb;
    const c = parseCritic(fb);
    const fill = (id, arr) => {
      $(id).innerHTML = arr.length
        ? arr.map((i) => `<li>${inline(i)}</li>`).join("")
        : "<li>—</li>";
    };
    fill("strengths", c.strengths);
    fill("improve", c.improve);
    $("verdict").textContent = c.verdict;
    $("fbRawWrap").classList.toggle("hidden", c.score !== null);
    const urls = [
      ...new Set(
        (report + " " + search).match(/https?:\/\/[^\s<)\]>"',]+/g) || [],
      ),
    ].map((u) => u.replace(/[.;]+$/, ""));
    $("sources").innerHTML = urls.length
      ? urls
          .slice(0, 8)
          .map((u) => {
            let h = u;
            try {
              h = new URL(u).hostname.replace(/^www\./, "");
            } catch {}
            return `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer" title="${esc(u)}">${esc(h)}</a>`;
          })
          .join("")
      : "<em>No URLs found</em>";
    $("loading").classList.add("hidden");
    $("results").classList.remove("hidden");
    scrollTo({ top: 0 });
    reveal();
    upd();
    const n = c.score ?? 0;
    setTimeout(() => {
      $("ringVal").style.strokeDashoffset = 327 * (1 - n / 10);
      count($("scoreNum"), c.score);
    }, 250);
  }

  btn.addEventListener("click", startResearch);
  topic.addEventListener("keydown", (e) => {
    if (e.key === "Enter") startResearch();
  });
  $("examples").addEventListener("click", (e) => {
    if (e.target.tagName === "BUTTON") {
      topic.value = e.target.textContent;
      startResearch();
    }
  });
  $("newBtn").addEventListener("click", () => {
    stopProgress();
    $("results").classList.add("hidden");
    $("loading").classList.add("hidden");
    $("home").classList.remove("hidden");
    $("ringVal").style.strokeDashoffset = 327;
    topic.value = "";
    topic.focus();
    scrollTo({ top: 0, behavior: "smooth" });
  });
  $("copyBtn").addEventListener("click", () =>
    navigator.clipboard.writeText(lastReport).then(
      () => toast("Report copied"),
      () => toast("Copy failed"),
    ),
  );
  $("printBtn").addEventListener("click", () => print());
  $("howLink").addEventListener("click", (e) => {
    if ($("home").classList.contains("hidden")) {
      e.preventDefault();
      $("newBtn").click();
    }
  });
})();
