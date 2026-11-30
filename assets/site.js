/* PREDMORN site: renders pages from /data/*.json. No build step needed. */
(function () {
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const $ = (sel) => document.querySelector(sel);
  const getJSON = (path) => fetch(path, { cache: "no-cache" }).then((r) => {
    if (!r.ok) throw new Error(path + " " + r.status);
    return r.json();
  });

  // Mobile menu and active link
  const btn = $(".menu-btn");
  if (btn) btn.addEventListener("click", () => $("nav ul").classList.toggle("open"));
  const here = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll("nav a").forEach((a) => {
    if (a.getAttribute("href") === here) a.setAttribute("aria-current", "page");
  });
  const yr = $("#year-now");
  if (yr) yr.textContent = new Date().getFullYear();

  const fail = (el, err) => {
    el.innerHTML = '<p class="notice">Content could not be loaded (' + esc(err.message) + ").</p>";
  };

  /* ---------- Publications ---------- */
  function citation(p) {
    let c = p.authors + ". " + p.title + ". " + p.journal + ". " + p.year;
    if (p.volume) c += ";" + p.volume;
    if (p.pages) c += ":" + p.pages;
    return c + ". doi:" + p.doi;
  }

  function renderPubs(items, filter, q) {
    const list = $("#pub-list");
    q = q.trim().toLowerCase();
    const shown = items
      .filter((p) => filter === "all" || p.category === filter)
      .filter((p) => !q || [p.title, p.authors, p.journal, p.note].join(" ").toLowerCase().includes(q))
      .sort((a, b) => b.year - a.year);
    if (!shown.length) { list.innerHTML = '<p class="notice">No matching publications.</p>'; return; }
    let html = "", lastYear = null;
    shown.forEach((p, i) => {
      if (p.year !== lastYear) { html += '<h3 class="year">' + esc(p.year) + "</h3>"; lastYear = p.year; }
      const links = ['<a class="lnk" href="https://doi.org/' + esc(p.doi) + '" target="_blank" rel="noopener">DOI</a>'];
      if (p.pmid) links.push('<a class="lnk" href="https://pubmed.ncbi.nlm.nih.gov/' + esc(p.pmid) + '/" target="_blank" rel="noopener">PubMed</a>');
      if (p.pmcid) links.push('<a class="lnk" href="https://pmc.ncbi.nlm.nih.gov/articles/' + esc(p.pmcid) + '/" target="_blank" rel="noopener">PMC</a>');
      if (p.preprint_doi) links.push('<a class="lnk" href="https://doi.org/' + esc(p.preprint_doi) + '" target="_blank" rel="noopener">Preprint</a>');
      links.push('<button class="cite-btn" data-i="' + i + '">Copy citation</button>');
      html += '<article class="pub">' +
        '<div class="links" style="margin:0 0 6px">' +
          '<span class="tag ' + (p.category === "related" ? "related" : "") + '">' + (p.category === "related" ? "Related" : "PREDMORN") + "</span>" +
          (p.type ? '<span class="tag related">' + esc(p.type) + "</span>" : "") +
          (p.open_access ? '<span class="tag oa">Open access</span>' : "") +
        "</div>" +
        '<div class="title">' + esc(p.title) + "</div>" +
        '<div class="authors">' + esc(p.authors) + "</div>" +
        '<div class="venue">' + esc(p.journal) + (p.volume ? " " + esc(p.volume) : "") + (p.pages ? ": " + esc(p.pages) : "") + "</div>" +
        (p.note ? '<div class="note">' + esc(p.note) + "</div>" : "") +
        '<div class="links">' + links.join("") + "</div></article>";
    });
    list.innerHTML = html;
    list.querySelectorAll(".cite-btn").forEach((b) => b.addEventListener("click", () => {
      const txt = citation(shown[+b.dataset.i]);
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(
        () => { b.textContent = "Copied"; setTimeout(() => (b.textContent = "Copy citation"), 1500); },
        () => { window.prompt("Copy citation:", txt); }
      );
    }));
  }

  if ($("#pub-list")) {
    getJSON("data/publications.json").then((d) => {
      let filter = "all";
      const search = $("#pub-search");
      document.querySelectorAll(".chip").forEach((c) => c.addEventListener("click", () => {
        document.querySelectorAll(".chip").forEach((x) => x.setAttribute("aria-pressed", "false"));
        c.setAttribute("aria-pressed", "true");
        filter = c.dataset.filter;
        renderPubs(d.items, filter, search.value);
      }));
      search.addEventListener("input", () => renderPubs(d.items, filter, search.value));
      renderPubs(d.items, filter, "");
    }).catch((e) => fail($("#pub-list"), e));
  }

  /* ---------- Datasets ---------- */
  const statusLabel = { "available-on-request": "Available on request", federated: "Federated access", "in-preparation": "In preparation" };
  if ($("#ds-list")) {
    getJSON("data/datasets.json").then((d) => {
      $("#ds-list").innerHTML = d.items.map((ds) =>
        '<article class="ds" id="' + esc(ds.id) + '"><header><h3>' + esc(ds.name) + "</h3>" +
        '<span class="status ' + esc(ds.status) + '">' + esc(statusLabel[ds.status] || ds.status) + "</span></header>" +
        '<div class="body"><p>' + esc(ds.summary) + "</p>" +
        '<table class="kv">' + ds.facts.map((f) => "<tr><th>" + esc(f[0]) + "</th><td>" + esc(f[1]) + "</td></tr>").join("") + "</table>" +
        '<div class="access"><strong>Access.</strong> ' + esc(ds.access) + "</div>" +
        (ds.references.length ? '<p class="meta" style="margin-top:12px">Described in: ' +
          ds.references.map((r) => '<a href="https://doi.org/' + esc(r) + '" target="_blank" rel="noopener">' + esc(r) + "</a>").join(" · ") + "</p>" : "") +
        "</div></article>"
      ).join("");
    }).catch((e) => fail($("#ds-list"), e));
  }

  /* ---------- Consortium ---------- */
  if ($("#inst-list") || $("#proj-list") || $("#lead")) {
    getJSON("data/consortium.json").then((d) => {
      if ($("#inst-list")) $("#inst-list").innerHTML = d.institutions.map((i) =>
        '<div class="card"><h3>' + esc(i.short) + "</h3><p>" + esc(i.name) + '</p><p class="meta">' + esc(i.city) + ", " + esc(i.country) + "</p></div>").join("");
      if ($("#proj-list")) $("#proj-list").innerHTML =
        "<table class=\"list\"><thead><tr><th>Project</th><th>Lead centre(s)</th><th>Status</th></tr></thead><tbody>" +
        d.projects.map((p) => "<tr><td>" + esc(p.title) + "</td><td>" + esc(p.leads) + "</td><td>" + esc(p.status) + "</td></tr>").join("") +
        "</tbody></table>";
      if ($("#lead")) $("#lead").innerHTML =
        "<strong>" + esc(d.lead.name) + "</strong>, " + esc(d.lead.role) + "<br>" + esc(d.lead.affiliation) +
        '<br><a href="mailto:' + esc(d.lead.email) + '">' + esc(d.lead.email) + "</a>";
    }).catch((e) => fail($("#inst-list") || $("#proj-list"), e));
  }
})();
