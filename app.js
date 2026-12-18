(function () {
  "use strict";

  var TERMS = window.TERMS || [];
  var RESEARCH = window.RESEARCH || [];
  var FAWAID = window.FAWAID || [];
  var SITE = window.SITE || { title: "الثقافة الإسلامية", subtitle: "موسوعة ثقافية وأبحاث", tagline: "", bio: "", email: "" };
  var app = document.getElementById("app");

  var ALPHABET = "ا ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن ه و ي".split(" ");

  // ---------- أدوات ----------
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  // توحيد الكتابة العربية للبحث: حذف التشكيل والتطويل، وتوحيد الهمزات والتاء المربوطة والألف المقصورة
  function norm(s) {
    return String(s || "")
      .replace(/[ً-ٰٟـ]/g, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ة/g, "ه")
      .replace(/ى/g, "ي")
      .replace(/ؤ/g, "و")
      .replace(/ئ/g, "ي")
      .toLowerCase()
      .trim();
  }

  // الكلمة بعد حذف «ال» التعريف — للترتيب الأبجدي على طريقة المعاجم
  function sortKey(term) {
    var n = norm(term);
    if (n.indexOf("ال") === 0 && n.length > 3) n = n.slice(2);
    return n;
  }
  function firstLetter(term) { return sortKey(term).charAt(0); }

  function byId(list, id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function sortedTerms() {
    return TERMS.slice().sort(function (a, b) {
      return sortKey(a.term).localeCompare(sortKey(b.term), "ar");
    });
  }

  function paragraphs(text) {
    return String(text || "").split(/\n\s*\n/).map(function (p) {
      return "<p>" + esc(p.trim()) + "</p>";
    }).join("");
  }

  function termCard(t) {
    return '<a class="card" href="#term-' + esc(t.id) + '">' +
      '<div class="term-title">' + esc(t.term) + "</div>" +
      (t.foreign ? '<div class="term-foreign">' + esc(t.foreign) + "</div>" : "") +
      "<p>" + esc(t.summary) + "</p>" +
      '<div class="chips"><span class="tag">' + esc(t.field) + "</span></div>" +
      "</a>";
  }

  function termChip(id) {
    var t = byId(TERMS, id);
    if (!t) return "";
    return '<a class="tag warm" href="#term-' + esc(t.id) + '">' + esc(t.term) + "</a>";
  }

  function paperItem(p) {
    return '<article class="paper">' +
      '<div class="paper-year">' + esc(p.year) + "</div>" +
      "<div>" +
      '<h3><a href="#' + esc(p.id) + '">' + esc(p.title) + "</a></h3>" +
      '<div class="venue">' + esc(p.venue) + "</div>" +
      '<p class="abstract">' + esc(p.abstract) + "</p>" +
      '<div class="chips">' + (p.terms || []).map(termChip).join("") + "</div>" +
      "</div></article>";
  }

  function faidaCard(f) {
    return '<a class="card faida-card" href="#faida-' + esc(f.id) + '">' +
      '<div class="faida-num">' + esc(f.id) + "</div>" +
      '<div class="term-title">' + esc(f.title) + "</div>" +
      "<p>" + esc(String(f.text).split(/\n\s*\n/)[0]) + "</p>" +
      "</a>";
  }

  function listBlock(title, items) {
    if (!items || !items.length) return "";
    return "<h2>" + esc(title) + "</h2><ul class=\"paper-points\">" +
      items.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul>";
  }

  function setTitle(t) {
    document.title = (t ? t + " — " : "") + SITE.title;
  }

  // ---------- الصفحات ----------
  function shortVenue(v) {
    return String(v || "").split("،")[0].replace(/\s*\([^)]*\)\s*/g, " ").trim();
  }

  function paperCard(p) {
    return '<a class="pcard" href="#' + esc(p.id) + '">' +
      '<div class="pcard-cover"><span class="pcard-year">' + esc(p.year) + '</span><span>' + esc(shortVenue(p.venue)) + "</span></div>" +
      '<div class="pcard-body"><h3>' + esc(p.title) + "</h3>" +
      '<p>' + esc(p.abstract) + "</p></div></a>";
  }

  function viewHome() {
    setTitle("");
    var day = new Date().getDate();
    var featured = TERMS.length ? TERMS[day % TERMS.length] : null;
    var faida = FAWAID.length ? FAWAID[day % FAWAID.length] : null;
    var faidaPaper = faida ? byId(RESEARCH, faida.paper) : null;
    var latest = RESEARCH.slice().sort(function (a, b) { return b.year - a.year; }).slice(0, 3);
    var suggest = sortedTerms().slice(0, 4);

    function tile(href, sym, title, n, label) {
      return '<a class="tile" href="' + href + '"><span class="tile-ic" aria-hidden="true">' + sym + "</span>" +
        "<h3>" + title + '</h3><b class="tile-n">' + n + "</b><span>" + label + "</span></a>";
    }

    app.innerHTML =
      '<section class="portal pattern">' +
        '<div class="portal-inner">' +
          '<h1 class="portal-title">' + esc(SITE.title) + "</h1>" +
          '<p class="portal-sub">' + esc(SITE.tagline || SITE.subtitle) + "</p>" +
          '<form class="portal-search" id="home-search" role="search">' +
            '<input type="search" id="home-q" placeholder="ابحث عن مصطلح أو بحث أو فائدة…" aria-label="البحث في الموقع">' +
            '<button type="submit">بحث</button>' +
          "</form>" +
          '<div class="portal-hints"><span>مقترحات:</span>' +
            suggest.map(function (t) { return '<a href="#term-' + esc(t.id) + '">' + esc(t.term) + "</a>"; }).join("") +
          "</div>" +
        "</div>" +
      "</section>" +

      '<div class="tiles">' +
        tile("#research", "۞", "الأبحاث", RESEARCH.length, "بحثًا محكّمًا بخلاصاتها") +
        tile("#encyclopedia", "۩", "الموسوعة", TERMS.length, "مدخلًا موسوعيًّا") +
        tile("#fawaid", "✦", "الفوائد", FAWAID.length, "فائدة موثّقة بمصدرها") +
      "</div>" +

      '<div class="section-head"><h2>أحدث الأبحاث</h2><a href="#research">كل الأبحاث ←</a></div>' +
      '<div class="pcards">' + latest.map(paperCard).join("") + "</div>" +

      ((faida || featured) ?
      '<section class="daily">' +
        (faida ?
        '<div class="daily-faida"><div class="daily-label">فائدة اليوم</div>' +
          '<a class="daily-title" href="#faida-' + esc(faida.id) + '">' + esc(faida.title) + "</a>" +
          '<blockquote>' + esc(String(faida.text).split(/\n\s*\n/)[0]) + "</blockquote>" +
          '<div class="daily-src">' + esc(faida.source) + "</div></div>" : "") +
        (featured ?
        '<aside class="daily-term"><div class="daily-label">مصطلح اليوم</div>' +
          "<h3>" + esc(featured.term) + "</h3>" +
          (featured.foreign ? '<div class="foreign">' + esc(featured.foreign) + "</div>" : "") +
          "<p>" + esc(featured.summary) + "</p>" +
          '<a href="#term-' + esc(featured.id) + '">اقرأ المدخل كاملًا ←</a></aside>' : "") +
      "</section>" : "") +

      '<div class="section-head"><h2>من الموسوعة</h2><a href="#encyclopedia">تصفّح الموسوعة ←</a></div>' +
      '<div class="grid">' + sortedTerms().slice(0, 6).map(termCard).join("") + "</div>";

    document.getElementById("home-search").addEventListener("submit", function (e) {
      e.preventDefault();
      var q = document.getElementById("home-q").value.trim();
      location.hash = q ? "search=" + encodeURIComponent(q) : "encyclopedia";
    });
  }

  // ---------- البحث الشامل في الأقسام الثلاثة ----------
  function viewSearch(raw) {
    setTitle("نتائج البحث");
    var q = norm(raw);
    function hit(parts) { return q && norm(parts.join(" ")).indexOf(q) >= 0; }
    var ts = sortedTerms().filter(function (t) { return hit([t.term, t.foreign, t.summary, t.body, t.field, t.root]); });
    var ps = RESEARCH.filter(function (p) { return hit([p.title, p.venue, p.abstract, p.problem, (p.keywords || []).join(" "), (p.ideas || []).join(" ")]); });
    var fs = FAWAID.filter(function (f) { return hit([f.title, f.text, f.group]); });
    var total = ts.length + ps.length + fs.length;
    app.innerHTML =
      '<div class="crumbs"><a href="#">الرئيسية</a> / البحث</div>' +
      "<h1>نتائج البحث</h1>" +
      '<form class="search" id="s-form" role="search"><input type="search" id="s-q" aria-label="البحث في الموقع" value="' + esc(raw) + '"></form>' +
      '<p class="muted">' + (total ? total + " نتيجة عن «" + esc(raw) + "»" : "") + "</p>" +
      (total ? "" : '<div class="empty">لا توجد نتائج عن «' + esc(raw) + '». جرّب كلمة أخرى.</div>') +
      (ts.length ? '<section class="block"><h2>في الموسوعة (' + ts.length + ')</h2><div class="grid">' + ts.map(termCard).join("") + "</div></section>" : "") +
      (ps.length ? '<section class="block"><h2>في الأبحاث (' + ps.length + ")</h2>" + ps.map(paperItem).join("") + "</section>" : "") +
      (fs.length ? '<section class="block"><h2>في الفوائد (' + fs.length + ')</h2><div class="grid">' + fs.map(faidaCard).join("") + "</div></section>" : "");
    document.getElementById("s-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var v = document.getElementById("s-q").value.trim();
      if (v) location.hash = "search=" + encodeURIComponent(v);
    });
  }

  var encState = { q: "", letter: "", field: "" };

  function viewEncyclopedia() {
    setTitle("الموسوعة");
    var fields = [];
    TERMS.forEach(function (t) { if (fields.indexOf(t.field) < 0) fields.push(t.field); });
    var present = {};
    TERMS.forEach(function (t) { present[firstLetter(t.term)] = 1; });

    app.innerHTML =
      '<div class="crumbs"><a href="#">الرئيسية</a> / الموسوعة</div>' +
      "<h1>الموسوعة الثقافية</h1>" +
      '<p class="muted">مداخل مرتبة ترتيباً أبجدياً بحسب أصل الكلمة دون «ال» التعريف. البحث يتجاهل التشكيل واختلاف الهمزات.</p>' +
      '<div class="search"><input type="search" id="enc-q" placeholder="ابحث بالعربية أو بالمقابل الأجنبي…" aria-label="البحث"></div>' +
      '<div class="toolbar">' +
        '<select id="enc-field" aria-label="الحقل المعرفي"><option value="">كل الحقول المعرفية</option>' +
          fields.map(function (f) { return '<option value="' + esc(f) + '">' + esc(f) + "</option>"; }).join("") +
        "</select>" +
        '<span class="muted" id="enc-count"></span>' +
      "</div>" +
      '<div class="alphabet" id="enc-alpha">' +
        '<button class="all" data-l="">الكل</button>' +
        ALPHABET.map(function (l) {
          return '<button data-l="' + l + '"' + (present[l] ? "" : " disabled") + ">" + l + "</button>";
        }).join("") +
      "</div>" +
      '<div id="enc-results"></div>';

    var qEl = document.getElementById("enc-q");
    var fEl = document.getElementById("enc-field");
    qEl.value = encState.q;
    fEl.value = encState.field;

    qEl.addEventListener("input", function () { encState.q = qEl.value; renderList(); });
    fEl.addEventListener("change", function () { encState.field = fEl.value; renderList(); });
    document.getElementById("enc-alpha").addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b || b.disabled) return;
      encState.letter = b.getAttribute("data-l");
      renderList();
    });
    renderList();
    if (encState.q) qEl.focus();
  }

  function renderList() {
    var q = norm(encState.q);
    var list = sortedTerms().filter(function (t) {
      if (encState.field && t.field !== encState.field) return false;
      if (encState.letter && firstLetter(t.term) !== encState.letter) return false;
      if (q) {
        var hay = norm([t.term, t.foreign, t.summary, t.body, t.field, t.root].join(" "));
        return hay.indexOf(q) >= 0;
      }
      return true;
    });

    // ترتيب النتائج: ما يطابق المصطلح نفسه أولاً
    if (q) {
      list.sort(function (a, b) {
        var ah = norm(a.term + " " + a.foreign).indexOf(q) >= 0 ? 0 : 1;
        var bh = norm(b.term + " " + b.foreign).indexOf(q) >= 0 ? 0 : 1;
        return ah - bh;
      });
    }

    Array.prototype.forEach.call(document.querySelectorAll("#enc-alpha button"), function (b) {
      b.classList.toggle("active", b.getAttribute("data-l") === encState.letter);
    });
    document.getElementById("enc-count").textContent = list.length + " مدخل";

    var out = document.getElementById("enc-results");
    if (!list.length) {
      out.innerHTML = '<div class="empty">لا توجد مداخل مطابقة. جرّب كلمة أخرى أو أزل التصفية.</div>';
      return;
    }
    if (q) {
      out.innerHTML = '<div class="grid">' + list.map(termCard).join("") + "</div>";
      return;
    }
    var groups = {};
    list.forEach(function (t) { var l = firstLetter(t.term); (groups[l] = groups[l] || []).push(t); });
    out.innerHTML = ALPHABET.filter(function (l) { return groups[l]; }).map(function (l) {
      return '<section class="letter-group"><div class="letter-head">' + l + "</div>" +
        '<div class="grid">' + groups[l].map(termCard).join("") + "</div></section>";
    }).join("");
  }

  function viewTerm(id) {
    var t = byId(TERMS, id);
    if (!t) return viewNotFound();
    setTitle(t.term);
    var papers = RESEARCH.filter(function (p) { return (p.terms || []).indexOf(t.id) >= 0; });
    var related = (t.related || []).map(function (rid) { return byId(TERMS, rid); }).filter(Boolean);

    app.innerHTML =
      '<div class="crumbs"><a href="#">الرئيسية</a> / <a href="#encyclopedia">الموسوعة</a> / ' + esc(t.term) + "</div>" +
      '<div class="entry">' +
        "<article>" +
          '<header class="entry-head"><h1>' + esc(t.term) + "</h1>" + (t.foreign ? '<div class="foreign">' + esc(t.foreign) + "</div>" : "") + "</header>" +
          '<p class="summary">' + esc(t.summary) + "</p>" +
          '<div class="body">' + paragraphs(t.body) + "</div>" +
          (related.length ?
            '<section class="block"><h2>مصطلحات ذات صلة</h2><div class="grid">' + related.map(termCard).join("") + "</div></section>" : "") +
          (papers.length ?
            '<section class="block"><h2>أبحاث تتناول هذا المصطلح</h2>' + papers.map(paperItem).join("") + "</section>" : "") +
          ((t.sources || []).length ?
            '<section class="block"><h2>المصدر</h2><ol class="sources">' +
              t.sources.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ol></section>" : "") +
        "</article>" +
        '<aside class="side">' +
          "<dl>" +
            (t.foreign ? "<dt>المقابل الأجنبي</dt><dd dir=\"ltr\" style=\"text-align:right\">" + esc(t.foreign) + "</dd>" : "") +
            (t.root ? '<dt>الجذر</dt><dd class="root">' + esc(t.root) + "</dd>" : "") +
            '<dt>الحقل المعرفي</dt><dd><span class="tag">' + esc(t.field) + "</span></dd>" +
          "</dl>" +
          '<button class="btn" id="cite-btn">نسخ صيغة الاستشهاد</button>' +
          '<div class="cite-box" id="cite-box" hidden></div>' +
        "</aside>" +
      "</div>";

    document.getElementById("cite-btn").addEventListener("click", function () {
      var today = new Date().toLocaleDateString("ar", { year: "numeric", month: "long", day: "numeric" });
      var url = location.href;
      var text = "«" + t.term + "»، " + SITE.title + (SITE.subtitle ? ": " + SITE.subtitle : "") + "، " + url + "، تاريخ الاطلاع: " + today + ".";
      var box = document.getElementById("cite-box");
      box.hidden = false;
      box.textContent = text;
      var btn = this;
      try {
        navigator.clipboard.writeText(text).then(function () {
          btn.textContent = "تم النسخ ✓";
        }, function () { btn.textContent = "انسخ النص أدناه"; });
      } catch (e) { btn.textContent = "انسخ النص أدناه"; }
    });
  }

  var resState = { year: "" };

  function viewResearch() {
    setTitle("الأبحاث");
    var years = [];
    RESEARCH.forEach(function (p) { if (years.indexOf(p.year) < 0) years.push(p.year); });
    years.sort(function (a, b) { return b - a; });

    app.innerHTML =
      '<div class="crumbs"><a href="#">الرئيسية</a> / الأبحاث</div>' +
      "<h1>الأبحاث والدراسات</h1>" +
      '<div class="toolbar"><select id="res-year" aria-label="السنة"><option value="">كل السنوات</option>' +
        years.map(function (y) { return '<option value="' + y + '">' + y + "</option>"; }).join("") +
      "</select></div>" +
      '<div id="res-list"></div>';

    var sel = document.getElementById("res-year");
    sel.value = resState.year;
    function render() {
      var list = RESEARCH.slice().sort(function (a, b) { return b.year - a.year; })
        .filter(function (p) { return !resState.year || String(p.year) === resState.year; });
      document.getElementById("res-list").innerHTML = list.length ? list.map(paperItem).join("") :
        '<div class="empty">لا توجد أبحاث.</div>';
    }
    sel.addEventListener("change", function () { resState.year = sel.value; render(); });
    render();
  }

  function viewPaper(id) {
    var p = byId(RESEARCH, id);
    if (!p) return viewNotFound();
    setTitle(p.title);
    var fs = FAWAID.filter(function (f) { return f.paper === p.id; });
    app.innerHTML =
      '<div class="crumbs"><a href="#">الرئيسية</a> / <a href="#research">الأبحاث</a></div>' +
      '<article class="paper-page">' +
        '<header class="entry-head"><h1 style="font-size:2.1rem">' + esc(p.title) + "</h1>" +
          '<div class="muted">' + esc(p.venue) + (p.pages ? "، ص" + esc(p.pages) : "") + "</div></header>" +
        '<p class="muted small">' + esc(p.pagesNote || "أرقام الصفحات بين القوسين هي صفحات البحث في المجلة التي نُشر فيها.") + "</p>" +
        (p.problem ? "<h2>الإشكالية</h2><p>" + esc(p.problem) + "</p>" : "<h2>الملخص</h2><p>" + esc(p.abstract) + "</p>") +
        (p.method ? "<h2>المنهج</h2><p>" + esc(p.method) + "</p>" : "") +
        listBlock("أبرز الأفكار", p.ideas) +
        (p.results ? "<h2>النتائج والتوصيات</h2><p>" + esc(p.results) + "</p>" : "") +
        ((p.keywords || []).length ? '<h2 style="font-size:1.2rem">الكلمات المفتاحية</h2><div class="chips">' +
          p.keywords.map(function (k) { return '<span class="tag">' + esc(k) + "</span>"; }).join("") + "</div>" : "") +
        (p.citation ? '<section class="block"><h2>التوثيق</h2><div class="cite-box">' + esc(p.citation) + "</div></section>" : "") +
        ((p.terms || []).length ? '<section class="block"><h2>مداخل موسوعية من هذا البحث</h2><div class="grid">' +
          p.terms.map(function (tid) { var t = byId(TERMS, tid); return t ? termCard(t) : ""; }).join("") + "</div></section>" : "") +
        (fs.length ? '<section class="block"><h2>فوائد من هذا البحث</h2><div class="grid">' + fs.map(faidaCard).join("") + "</div></section>" : "") +
        (p.pdf ? '<div class="block"><a class="btn primary" href="' + esc(p.pdf) + '">تحميل البحث (PDF)</a></div>' : "") +
      "</article>";
  }

  function viewFawaid() {
    setTitle("فوائد علمية");
    var groups = [];
    FAWAID.forEach(function (f) { if (groups.indexOf(f.group) < 0) groups.push(f.group); });
    app.innerHTML =
      '<div class="crumbs"><a href="#">الرئيسية</a> / فوائد</div>' +
      "<h1>فوائد علمية</h1>" +
      '<p class="muted">الفائدة نتيجة أو تعريف أو قاعدة في فقرة واحدة، مستخرجة من خاتمة البحث أو متنه بلفظ قريب من لفظ الباحث، ومعها إحالتها إلى البحث والمجلة والصفحة.</p>' +
      groups.map(function (g) {
        return '<section class="letter-group"><h2 class="group-head">' + esc(g) + "</h2>" +
          '<div class="grid">' + FAWAID.filter(function (f) { return f.group === g; }).map(faidaCard).join("") + "</div></section>";
      }).join("");
  }

  function viewFaida(id) {
    var f = null;
    FAWAID.forEach(function (x) { if (String(x.id) === String(id)) f = x; });
    if (!f) return viewNotFound();
    setTitle(f.title);
    var p = byId(RESEARCH, f.paper);
    var i = FAWAID.indexOf(f), prev = FAWAID[i - 1], next = FAWAID[i + 1];
    app.innerHTML =
      '<div class="crumbs"><a href="#">الرئيسية</a> / <a href="#fawaid">فوائد</a> / ' + esc(f.title) + "</div>" +
      '<article class="faida-page">' +
        '<header class="entry-head"><div class="muted">' + esc(f.group) + "</div><h1>" + esc(f.title) + "</h1></header>" +
        '<div class="body">' + paragraphs(f.text) + "</div>" +
        '<section class="block"><h2>المصدر</h2><p class="sources">' + esc(f.source) + "</p>" +
          (p ? '<p><a href="#' + esc(p.id) + '">صفحة البحث: ' + esc(p.title) + "</a></p>" : "") + "</section>" +
        '<nav class="pager">' +
          (prev ? '<a href="#faida-' + esc(prev.id) + '">→ ' + esc(prev.title) + "</a>" : "<span></span>") +
          (next ? '<a href="#faida-' + esc(next.id) + '">' + esc(next.title) + " ←</a>" : "<span></span>") +
        "</nav>" +
      "</article>";
  }

  function viewAbout() {
    setTitle("عن الموقع");
    app.innerHTML =
      '<div class="crumbs"><a href="#">الرئيسية</a> / عن الموقع</div>' +
      '<section class="about">' +
        "<h1>عن الموقع</h1>" +
        '<p class="bio">' + esc(SITE.bio) + "</p>" +
        (SITE.mission ? "<h2>رسالة الموقع</h2><p>" + esc(SITE.mission) + "</p>" : "") +
        ((SITE.goals || []).length ? '<h2>أهدافه</h2><ul class="paper-points">' +
          SITE.goals.map(function (g) { return "<li>" + esc(g) + "</li>"; }).join("") + "</ul>" : "") +
        (SITE.method ? "<h2>منهجه</h2><p>" + esc(SITE.method) + "</p>" : "") +
      "</section>";
  }

  // ---------- صفحة التواصل (عبر خدمة Web3Forms) ----------
  function viewContact() {
    setTitle("تواصل معنا");
    var key = (SITE.contactKey || "").trim();
    app.innerHTML =
      '<div class="crumbs"><a href="#">الرئيسية</a> / تواصل معنا</div>' +
      '<section class="contact">' +
        "<h1>تواصل معنا</h1>" +
        '<p class="muted">يسعدنا تلقي استفساراتكم واقتراحاتكم، ومقترحات المصطلحات والملاحظات العلمية على المداخل.</p>' +
        (key ? "" : '<div class="form-alert warn">نموذج التواصل غير مفعّل بعد: يلزم إضافة مفتاح الخدمة (contactKey) في ملف data/research.js.</div>') +
        '<form id="contact-form" class="contact-form" novalidate>' +
          '<div class="field-row">' +
            '<label>الاسم<input type="text" name="name" required autocomplete="name"></label>' +
            '<label>البريد الإلكتروني<input type="email" name="email" required autocomplete="email" dir="ltr"></label>' +
          "</div>" +
          '<label>نوع الرسالة<select name="topic">' +
            "<option>استفسار عام</option><option>اقتراح مصطلح للموسوعة</option>" +
            "<option>ملاحظة علمية على مدخل أو بحث</option><option>أخرى</option>" +
          "</select></label>" +
          '<label>الرسالة<textarea name="message" rows="7" required></textarea></label>' +
          '<input type="checkbox" name="botcheck" class="hp" tabindex="-1" autocomplete="off">' +
          '<button type="submit" class="btn primary"' + (key ? "" : " disabled") + ">إرسال الرسالة</button>" +
          '<div id="form-status" class="form-alert" hidden></div>' +
        "</form>" +
      "</section>";

    var form = document.getElementById("contact-form");
    var status = document.getElementById("form-status");
    function show(kind, msg) { status.hidden = false; status.className = "form-alert " + kind; status.textContent = msg; }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!key) return;
      if (!form.checkValidity()) { show("err", "يرجى تعبئة الاسم والبريد الإلكتروني والرسالة بشكل صحيح."); return; }
      var data = {
        access_key: key,
        subject: "رسالة جديدة من موقع " + SITE.title + ": " + form.topic.value,
        from_name: SITE.title,
        name: form.name.value,
        email: form.email.value,
        topic: form.topic.value,
        message: form.message.value,
        botcheck: form.botcheck.checked
      };
      var btn = form.querySelector("button");
      btn.disabled = true; btn.textContent = "جارٍ الإرسال…";
      fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(data)
      }).then(function (r) { return r.json(); }).then(function (res) {
        if (res.success) { form.reset(); show("ok", "شكراً لك، وصلت رسالتك وسنرد عليك قريباً بإذن الله."); }
        else { show("err", "تعذّر الإرسال، يرجى المحاولة لاحقاً."); }
      }).catch(function () {
        show("err", "تعذّر الاتصال بالخادم، تحقق من الإنترنت وحاول مرة أخرى.");
      }).then(function () { btn.disabled = false; btn.textContent = "إرسال الرسالة"; });
    });
  }

  function viewNotFound() {
    setTitle("غير موجود");
    app.innerHTML = '<div class="empty"><h2>الصفحة غير موجودة</h2><p><a href="#">العودة إلى الرئيسية</a></p></div>';
  }

  // ---------- التوجيه ----------
  function route() {
    var h = decodeURIComponent(location.hash.replace(/^#/, ""));
    var section = "home";
    if (!h) viewHome();
    else if (h.indexOf("search=") === 0) { section = "search"; viewSearch(h.slice(7)); }
    else if (h === "encyclopedia") { section = "encyclopedia"; viewEncyclopedia(); }
    else if (h === "research") { section = "research"; viewResearch(); }
    else if (h === "fawaid") { section = "fawaid"; viewFawaid(); }
    else if (h.indexOf("faida-") === 0) { section = "fawaid"; viewFaida(h.slice(6)); }
    else if (h === "about") { section = "about"; viewAbout(); }
    else if (h === "contact") { section = "contact"; viewContact(); }
    else if (h.indexOf("term-") === 0) { section = "encyclopedia"; viewTerm(h.slice(5)); }
    else if (byId(RESEARCH, h)) { section = "research"; viewPaper(h); }
    else viewNotFound();

    document.body.classList.toggle("is-home", !h);
    if (h) {
      // شريط زخرفي أعلى الصفحات الداخلية، ينتقل إليه مسار التنقل
      var band = document.createElement("div");
      band.className = "page-band pattern";
      var cr = app.querySelector(".crumbs");
      if (cr) band.appendChild(cr);
      app.insertBefore(band, app.firstChild);
    }

    Array.prototype.forEach.call(document.querySelectorAll(".nav a"), function (a) {
      a.classList.toggle("active", a.getAttribute("data-route") === section);
    });
    document.querySelector(".nav").classList.remove("open");
    window.scrollTo(0, 0);
  }

  // ---------- التهيئة ----------
  Array.prototype.forEach.call(document.querySelectorAll('[data-site="title"]'), function (el) {
    el.textContent = SITE.title;
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-site="subtitle"]'), function (el) {
    el.textContent = SITE.subtitle || "";
  });
  document.getElementById("year").textContent = new Date().getFullYear();
  var toggle = document.querySelector(".menu-toggle");
  toggle.addEventListener("click", function () {
    var nav = document.querySelector(".nav");
    nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", nav.classList.contains("open"));
  });

  window.addEventListener("hashchange", route);
  route();
})();
