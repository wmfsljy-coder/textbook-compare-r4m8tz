/* 교과서 대조 · 교사용 — data/textbooks.json 을 읽어 과목·단원별 표를 그린다. 출판사 고르기는 이 기기에 기억(localStorage tbc-pub). */
(function () {
  var SITE = "https://wmfsljy-coder.github.io/";
  var SUBJ = [
    ["통합과학1", ["integrated-science-1"]], ["통합과학2", ["integrated-science-2"]],
    ["과학탐구실험1", ["science-inquiry-1"]], ["과학탐구실험2", ["science-inquiry-2"]],
    ["지구과학", ["earth-science-2"]], ["지구시스템과학", ["earth-system-1", "earth-system-2"]],
    ["행성우주과학", ["planet-space-1", "planet-space-2"]], ["기후변화와 환경생태", ["climate-change-ecology"]],
    ["융합과학 탐구", ["convergence-science-inquiry"]], ["과학의 역사와 문화", ["science-history-culture"]]
  ];
  var D = null, pub = get("tbc-pub") || "비상", subj = get("tbc-subj") || SUBJ[0][0], lastFocus = null;
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function $(id) { return document.getElementById(id); }
  function hasBook(repo, p) { return D.books.some(function (b) { return b.repo === repo && b.pub === p; }); }
  function book(repo, p) { return D.books.filter(function (b) { return b.repo === repo && b.pub === p; })[0]; }

  function picks() {
    $("pubs").innerHTML = D.publishers.map(function (p) { return "<button class='pick' data-pub='" + esc(p) + "' aria-pressed='" + (p === pub) + "'>" + esc(p) + "</button>"; }).join(" ");
    $("subjs").innerHTML = SUBJ.map(function (s) { return "<button class='pick' data-subj='" + esc(s[0]) + "' aria-pressed='" + (s[0] === subj) + "'>" + esc(s[0]) + "</button>"; }).join(" ");
  }
  function list(arr, cls, tag, fn) {
    if (!arr || !arr.length) return "";
    return "<div class='tag " + cls + "'>" + tag + "</div><ul class='mini'>" + arr.map(function (x) { return "<li>" + fn(x) + "</li>"; }).join("") + "</ul>";
  }
  function onlyItem(o) { return "<b>[" + esc((o.pubs || []).join("·")) + "]</b> " + esc(o.t) + (o.p ? " <span class='note'>(" + esc(o.p) + ")</span>" : "") + (o.note ? "<div class='note'>" + esc(o.note) + "</div>" : ""); }
  function unitHtml(key, U) {
    var repo = key.split("/")[0], unit = key.split("/")[1], base = SITE + U.pages + "/" + unit + "/";
    var noBook = pub !== D.base && !hasBook(repo, pub), b = book(repo, pub);
    var h = "<section class='unit'><h2>" + esc(U.title) + "</h2>";
    if (pub !== D.base && b && !b.complete) h += "<div class='note'>⚠ " + esc(pub) + " 책은 견본입니다: " + esc(b.range) + "</div>";
    if (U.order && U.order.length) h += "<div class='order'><b>단원 구성·순서 차이</b><ul class='mini'>" + U.order.map(function (o) { return "<li>" + esc(o) + "</li>"; }).join("") + "</ul></div>";
    if (U.only && U.only.length) h += "<div class='order'>" + list(U.only, "t-only", "➕ 단원 전체: 다른 교과서에만 있는 내용", onlyItem) + "</div>";
    h += "<table><thead><tr><th style='width:24%'>허브 소단원</th><th style='width:34%'>" + (pub === D.base ? "출판사별 대응" : esc(pub) + " 대응 소단원 · 쪽") + "</th><th>용어 · 심화 · 다른 교과서에만 · 보충</th></tr></thead><tbody>";
    Object.keys(U.subs).sort().forEach(function (n) {
      var s = U.subs[n], m = s.pubs || {};
      var link = "<div class='lk'><a href='" + base + "?sec=" + n + "&open=1' target='_blank' rel='noopener'>단원 화면</a><a href='" + base + "board-" + n + ".html' target='_blank' rel='noopener'>칠판 강의</a></div>";
      var mid;
      if (pub === D.base) {
        var ks = Object.keys(m);
        mid = "<div class='base' style='margin:0 0 6px;padding:6px 10px;font-size:14px'>비상 = 기준 교과서(허브 순서·용어 그대로)</div>" + (ks.length ? "<ul class='mini'>" + ks.map(function (p) { var v = m[p]; return "<li><b>" + esc(p) + "</b> " + esc(v.t) + " <span class='pg'>" + esc(v.p ? v.p + "쪽" : "") + "</span> <span class='fit f-" + esc(v.fit) + "'>" + esc(v.fit) + "</span></li>"; }).join("") + "</ul>" : "");
      } else if (noBook) {
        mid = "<span class='note'>이 과목은 " + esc(pub) + " 교과서가 없습니다" + (pub === "지학사" ? "(지학사는 고등 통합과학만 발행)" : "") + ".</span>";
      } else {
        var v = m[pub];
        mid = v ? "<b>" + esc(v.t) + "</b> <span class='pg'>" + esc(v.p ? v.p + "쪽" : "") + "</span> <span class='fit f-" + esc(v.fit) + "'>" + esc(v.fit) + "</span>" + (v.note ? "<div class='note'>" + esc(v.note) + "</div>" : "") : "<span class='note'>자료 없음</span>";
      }
      var terms = (s.terms || []).filter(function (t) { return pub === D.base || (t.pubs || []).indexOf(pub) >= 0; });
      var only = (s.only || []).filter(function (o) { return pub === D.base || (o.pubs || []).indexOf(pub) >= 0; });
      var right = list(terms, "t-term", "🔤 용어", function (t) { return "허브 「" + esc(t.hub) + "」 → 교과서 「" + esc(t.book) + "」 <span class='note'>(" + esc((t.pubs || []).join("·")) + ")</span>"; })
        + list(s.deep, "t-deep", "🔺 심화 (다른 교과서에서 다루지 않음 · 선택해서 쓰기)", function (x) { return esc(x); })
        + list(only, "t-only", "➕ 다른 교과서에만 있는 내용", onlyItem)
        + (s.supp || []).map(function (id) { var S = D.supp[id]; return S ? "<button class='supp' data-supp='" + esc(id) + "'>📋 보충 카드 띄우기: " + esc(S.title) + "</button>" : ""; }).join("");
      h += "<tr><td class='sub'><b>" + esc(n) + " " + esc(s.name) + "</b>" + link + "</td><td>" + mid + "</td><td>" + (right || "<span class='note'>—</span>") + "</td></tr>";
    });
    return h + "</tbody></table></section>";
  }
  function paint() {
    picks();
    var repos = (SUBJ.filter(function (s) { return s[0] === subj; })[0] || SUBJ[0])[1];
    var keys = Object.keys(D.units).filter(function (k) { return repos.indexOf(k.split("/")[0]) >= 0; });
    var h = pub === D.base ? "<div class='base'>비상교육은 허브의 기준 교과서입니다. 아래에 다른 출판사 대응을 함께 보여 줍니다. 우리 학교 교과서를 고르면 그 책 기준으로 바뀝니다.</div>" : "";
    $("main").innerHTML = h + keys.map(function (k) { return unitHtml(k, D.units[k]); }).join("");
  }
  function booksTable() {
    $("books").innerHTML = "<table class='books'><thead><tr><th>출판사</th><th>과목</th><th>저자</th><th>범위</th></tr></thead><tbody>" + D.books.filter(function (b, i, a) { return a.findIndex(function (x) { return x.pub === b.pub && x.subject === b.subject; }) === i; }).map(function (b) { return "<tr><td>" + esc(b.pub) + "</td><td>" + esc(b.subject) + "</td><td>" + esc(b.author) + "</td><td>" + (b.complete ? "전권" : "<b>견본</b>") + " · " + esc(b.range) + "</td></tr>"; }).join("") + "</tbody></table>";
    $("ver").textContent = "자료 기준: " + D.version + " · " + D.note;
  }
  /* 보충 카드: 화면 가득 큰 글씨(교실에 띄울 수 있음). 정답은 '정답 보기'를 눌러야, 교사 참고는 접어 둔다. */
  function openSupp(id, from) {
    var S = D.supp[id]; if (!S) return;
    lastFocus = from || document.activeElement;
    var ov = $("ov"), box = ov.querySelector(".box");
    box.innerHTML = "<button class='x' aria-label='닫기'>✕</button><h2 id='ov-t'>" + esc(S.title) + "</h2><p class='goal'>🎯 " + esc(S.goal) + "</p>"
      + "<h3>핵심 정리</h3><ul>" + S.points.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + "</ul>"
      + "<h3>교실 활동</h3><ul>" + S.activity.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + "</ul>"
      + "<h3>확인 문제</h3><ol>" + S.check.map(function (c) { return "<li>" + esc(c.q) + "<details><summary>정답 보기</summary><span class='ans'>" + esc(c.a) + "</span></details></li>"; }).join("") + "</ol>"
      + "<details><summary class='small'>교사 참고 (넣을 자리 · 근거 · 출처)</summary><p class='small'><b>넣을 자리:</b> " + esc(S.where && S.where.label) + "<br><b>근거:</b> " + esc(S.why) + (S.notes ? "<br><b>메모:</b> " + esc(S.notes) : "") + "</p>" + (S.sources && S.sources.length ? "<ul class='small'>" + S.sources.map(function (u) { return "<li>" + esc(u) + "</li>"; }).join("") + "</ul>" : "") + "</details>";
    ov.hidden = false; document.body.style.overflow = "hidden"; box.querySelector(".x").focus();
  }
  function closeSupp() { var ov = $("ov"); if (ov.hidden) return; ov.hidden = true; document.body.style.overflow = ""; if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("button") : null;
    if (e.target.id === "ov" || (t && t.classList.contains("x"))) { closeSupp(); return; }
    if (!t) return;
    if (t.dataset.pub) { pub = t.dataset.pub; put("tbc-pub", pub); paint(); var b = document.querySelector("button[data-pub='" + pub + "']"); if (b) b.focus(); }
    else if (t.dataset.subj) { subj = t.dataset.subj; put("tbc-subj", subj); paint(); var c = document.querySelector("button[data-subj='" + subj + "']"); if (c) c.focus(); }
    else if (t.dataset.supp) openSupp(t.dataset.supp, t);
  });
  document.addEventListener("keydown", function (e) {
    var ov = $("ov"); if (ov.hidden) return;
    if (e.key === "Escape") { e.preventDefault(); closeSupp(); return; }
    if (e.key !== "Tab") return;
    var f = [].slice.call(ov.querySelectorAll("button, summary, a[href]")).filter(function (x) { return x.offsetParent !== null; });
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  });
  fetch("data/textbooks.json", { cache: "no-cache" }).then(function (r) { return r.json(); }).then(function (d) {
    D = d; if (D.publishers.indexOf(pub) < 0) pub = D.base; if (!SUBJ.some(function (s) { return s[0] === subj; })) subj = SUBJ[0][0];
    paint(); booksTable();
  }).catch(function () { $("main").innerHTML = "<p>자료를 읽지 못했습니다. 새로 고침해 주세요.</p>"; });
})();
