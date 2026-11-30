/* Tibet Corner — public website interactions */
(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const inr = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");
  const store = window.TCStore;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const data = store.load();

  $("#year").textContent = new Date().getFullYear();

  /* ---------- Simple page-view counter (shown in the admin overview) ---------- */
  (function trackView() {
    if (window.top !== window) return; // don't count the admin preview frame
    const d = store.load();
    const day = new Date().toISOString().slice(0, 10);
    d.views = d.views || {};
    const rec = d.views[day] || { visitors: 0, views: 0 };
    rec.views += 1;
    try {
      if (sessionStorage.getItem("tc.visited") !== day) { rec.visitors += 1; sessionStorage.setItem("tc.visited", day); }
    } catch (e) { /* ignore */ }
    d.views[day] = rec;
    store.save(d);
  })();

  /* ---------- Hero animation: letters, prayer flags, marquee ---------- */
  const split = $(".hero-title .split");
  if (split) {
    split.innerHTML = [...split.textContent].map((ch, i) =>
      ch === " " ? " " : `<span class="ch" style="--i:${i}">${ch}</span>`).join("");
  }
  const flagColors = ["#2f6fd1", "#f4f1ea", "#d8352a", "#2f9e57", "#f2c230"]; // sky, cloud, fire, water, earth
  const flagRow = $("#flagRow");
  if (flagRow) {
    const n = Math.max(9, Math.round(flagRow.clientWidth / 50));
    flagRow.innerHTML = Array.from({ length: n }, (_, i) => {
      const t = i / (n - 1);
      const sag = Math.sin(t * Math.PI) * (flagRow.clientHeight * 0.38); // follows the string's curve
      return `<span class="flag" style="left:${t * 100}%;top:${sag}px;background:${flagColors[i % 5]};--d:${(i % 7) * -0.37}s;--r:${(t - 0.5) * -14}deg"><svg viewBox="0 0 24 24"><use href="#knot"/></svg></span>`;
    }).join("") + '<svg class="pf-string" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 0 Q50 76 100 0" fill="none" stroke="rgba(255,240,220,.55)" stroke-width=".25" vector-effect="non-scaling-stroke"/></svg>';
  }
  const marquee = $("#marquee");
  if (marquee) {
    const words = ["Momos", "Thukpa", "Thenthuk", "Thali", "Sha Phaley", "Laphing", "Chowmein", "Butter Tea"];
    const one = words.map((w) => `<span>${w}</span><svg class="knot"><use href="#knot"/></svg>`).join("");
    marquee.innerHTML = one + one;
  }
  // gentle parallax on the hero photo
  const heroBg = $(".hero-bg");
  if (heroBg && !reduced) {
    window.addEventListener("scroll", () => {
      const y = window.scrollY;
      if (y < window.innerHeight) heroBg.style.translate = `0 ${y * 0.25}px`;
    }, { passive: true });
  }

  /* ---------- Header: sticky on scroll ---------- */
  const header = $(".site-header");
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 120);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Mobile nav ---------- */
  const toggle = $(".nav-toggle");
  const setNav = (open) => {
    document.body.classList.toggle("nav-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  toggle.addEventListener("click", () => setNav(!document.body.classList.contains("nav-open")));
  $$("#nav a").forEach((a) => a.addEventListener("click", () => setNav(false)));
  document.addEventListener("click", (e) => {
    if (document.body.classList.contains("nav-open") && !e.target.closest("#nav, .nav-toggle")) setNav(false);
  });

  /* ---------- Active link on scroll ---------- */
  const links = $$("#nav a[href^='#']:not([data-open-contact])");
  const sections = ["menu", "story", "gallery", "reviews", "visit"].map((id) => document.getElementById(id));
  const setActive = () => {
    let current = "top", best = -Infinity;
    sections.forEach((s) => {
      const top = s && s.getBoundingClientRect().top;
      if (s && top < window.innerHeight * 0.45 && top > best) { best = top; current = s.id; }
    });
    links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + current));
  };
  setActive();
  window.addEventListener("scroll", setActive, { passive: true });

  /* ---------- Toast ---------- */
  const toastEl = document.createElement("div");
  toastEl.className = "toast"; toastEl.setAttribute("role", "status");
  document.body.appendChild(toastEl);
  let tt;
  const toast = (msg) => { toastEl.textContent = msg; toastEl.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove("show"), 2200); };

  /* ---------- Digital menu + WhatsApp cart ---------- */
  const menuApi = window.TCMenu.mount($("#menuApp"));

  /* ---------- Signature dishes ---------- */
  const signature = data.menu.filter((m) => m.signature && m.available !== false).slice(0, 4);
  $("#sigGrid").innerHTML = signature.map((m, i) => `
    <article class="sig reveal" style="--i:${i}">
      <div class="sig-img"><img src="${esc(m.image)}" alt="${esc(m.alt || m.name)}" loading="lazy" width="600" height="450"><span class="sig-price">${inr(m.price)}</span></div>
      <div class="sig-body">
        <h3>${esc(m.name.replace(/^(Veg|Chicken)\s+/, ""))}</h3>
        <p>${esc(m.desc || "")}</p>
        <button class="sig-add" data-add="${m.id}" type="button">Add to order <span aria-hidden="true">+</span></button>
      </div>
    </article>`).join("");
  $("#sigGrid").addEventListener("click", (e) => {
    const b = e.target.closest("[data-add]");
    if (!b) return;
    menuApi.add(b.dataset.add);
    const m = data.menu.find((x) => x.id === b.dataset.add);
    toast(`${m.name} added to your order`);
    b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop");
  });
  // subtle 3D tilt on signature cards
  if (!reduced && matchMedia("(hover: hover)").matches) {
    $$(".sig").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(800px) rotateX(${y * -6}deg) rotateY(${x * 8}deg) translateY(-4px)`;
      });
      card.addEventListener("pointerleave", () => { card.style.transform = ""; });
    });
  }

  /* ---------- QR code menu ---------- */
  const menuUrl = new URL("menu.html", location.href).href;
  const qrBox = $("#qrBox");
  if (qrBox && window.QRCode) {
    new QRCode(qrBox, { text: menuUrl, width: 220, height: 220, colorDark: "#4e0b0f", colorLight: "#fffaf3", correctLevel: QRCode.CorrectLevel.H });
  } else if (qrBox) {
    qrBox.innerHTML = `<a href="menu.html" class="qr-fallback">Open menu</a>`;
  }
  $("#qrDownload")?.addEventListener("click", () => {
    const c = $("canvas", qrBox);
    if (!c) return;
    // put the QR on a printable card with a caption
    const out = document.createElement("canvas");
    out.width = 600; out.height = 760;
    const g = out.getContext("2d");
    g.fillStyle = "#fbecd8"; g.fillRect(0, 0, 600, 760);
    g.fillStyle = "#4e0b0f"; g.fillRect(0, 0, 600, 110);
    g.fillStyle = "#f1d3a6"; g.textAlign = "center";
    g.font = "44px Marcellus, Georgia, serif"; g.fillText("Tibet Corner", 300, 62);
    g.font = "18px Marcellus, Georgia, serif"; g.fillText("O O T Y", 300, 92);
    g.fillStyle = "#fffaf3"; g.fillRect(100, 150, 400, 400);
    g.imageSmoothingEnabled = false; g.drawImage(c, 120, 170, 360, 360);
    g.fillStyle = "#4e0b0f"; g.font = "bold 28px Georgia, serif"; g.fillText("Scan for our menu", 300, 610);
    g.font = "20px Georgia, serif"; g.fillText("Order on WhatsApp in one tap", 300, 646);
    g.font = "15px Georgia, serif"; g.fillStyle = "#7a4b3a"; g.fillText(menuUrl.replace(/^https?:\/\//, ""), 300, 700);
    const a = document.createElement("a");
    a.href = out.toDataURL("image/png"); a.download = "tibet-corner-menu-qr.png"; a.click();
  });

  /* ---------- Gallery wall + lightbox ---------- */
  const gallery = data.gallery;
  $("#galleryWall").innerHTML = gallery.map((g, i) => `
    <button class="tile reveal" data-idx="${i}" style="--i:${i % 6}" type="button" aria-label="Enlarge photo: ${esc(g.title)}">
      <img src="${esc(g.image)}" alt="${esc(g.title)}" loading="lazy"><span>${esc(g.title)}</span>
    </button>`).join("");
  const lb = $("#lightbox");
  let lbIdx = 0;
  const showLb = (i) => {
    lbIdx = (i + gallery.length) % gallery.length;
    const g = gallery[lbIdx];
    const img = $("#lbImg");
    img.classList.remove("in"); img.src = g.image; img.alt = g.title;
    img.onload = () => img.classList.add("in");
    $("#lbCap").textContent = `${g.title} · ${lbIdx + 1} / ${gallery.length}`;
  };
  $("#galleryWall").addEventListener("click", (e) => { const t = e.target.closest(".tile"); if (t) { showLb(+t.dataset.idx); openModal(lb); } });
  $$("[data-lb]", lb).forEach((b) => b.addEventListener("click", () => showLb(lbIdx + Number(b.dataset.lb))));
  document.addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "ArrowRight") showLb(lbIdx + 1);
    if (e.key === "ArrowLeft") showLb(lbIdx - 1);
  });
  let tx = null;
  lb.addEventListener("touchstart", (e) => { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", (e) => { if (tx == null) return; const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) showLb(lbIdx + (dx < 0 ? 1 : -1)); tx = null; });

  /* ---------- Reviews carousel ---------- */
  const reviews = data.reviews || [];
  const star = (n) => "★★★★★".slice(0, n) + "☆☆☆☆☆".slice(0, 5 - n);
  const avg = reviews.length ? reviews.reduce((a, r) => a + Number(r.rating), 0) / reviews.length : 0;
  $("#revAvg").textContent = avg.toFixed(1);
  $("#revStars").textContent = star(Math.round(avg));
  $("#revStars").setAttribute("aria-label", `${avg.toFixed(1)} out of 5 stars`);
  $("#revCount").textContent = `${reviews.length} reviews`;
  $("#reviewLink").href = data.settings.reviewUrl || "https://www.google.com/maps/search/?api=1&query=Tibet+Corner+Ooty";
  const track = $("#revTrack");
  track.innerHTML = reviews.map((r) => `
    <figure class="rev">
      <span class="rev-q" aria-hidden="true">“</span>
      <div class="stars" aria-label="${r.rating} out of 5 stars">${star(Number(r.rating))}</div>
      <blockquote>${esc(r.text)}</blockquote>
      <figcaption><span class="av" aria-hidden="true">${esc(r.name.trim()[0] || "?")}</span><b>${esc(r.name)}</b><small>${esc(r.source || "")}${r.date ? " · " + new Date(r.date).toLocaleDateString("en-IN", { month: "short", year: "numeric" }) : ""}</small></figcaption>
    </figure>`).join("");
  const dots = $("#revDots");
  dots.innerHTML = reviews.map((_, i) => `<button aria-label="Show review ${i + 1}" data-dot="${i}"></button>`).join("");
  const cards = () => $$(".rev", track);
  const curIdx = () => { const w = cards()[0]?.offsetWidth || 1; return Math.round(track.scrollLeft / (w + 20)); };
  const goRev = (i) => { const c = cards(); if (!c.length) return; i = (i + c.length) % c.length; track.scrollTo({ left: c[i].offsetLeft - c[0].offsetLeft, behavior: reduced ? "auto" : "smooth" }); };
  const syncDots = () => { const i = curIdx(); $$("button", dots).forEach((d, k) => d.classList.toggle("on", k === i)); };
  track.addEventListener("scroll", () => requestAnimationFrame(syncDots), { passive: true });
  dots.addEventListener("click", (e) => { const d = e.target.closest("[data-dot]"); if (d) goRev(+d.dataset.dot); });
  $$(".rev-btn").forEach((b) => b.addEventListener("click", () => goRev(curIdx() + Number(b.dataset.dir))));
  syncDots();
  let auto = null;
  const startAuto = () => { if (reduced) return; stopAuto(); auto = setInterval(() => { const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4; goRev(atEnd ? 0 : curIdx() + 1); }, 5000); };
  const stopAuto = () => clearInterval(auto);
  ["pointerenter", "focusin", "touchstart"].forEach((ev) => track.addEventListener(ev, stopAuto, { passive: true }));
  track.addEventListener("pointerleave", startAuto);
  startAuto();

  /* ---------- Visit Us details from admin ---------- */
  if (data.settings) {
    const [addr, hours] = $$(".vi span");
    if (data.settings.address) addr.innerHTML = esc(data.settings.address).replace(/\n/g, "<br>");
    if (data.settings.hours) hours.innerHTML = "Open Daily<br>" + esc(data.settings.hours);
    const call = $("#callLink");
    if (call && data.settings.phone) { call.textContent = data.settings.phone; call.href = "tel:" + data.settings.phone.replace(/[^\d+]/g, ""); }
  }

  /* ---------- WhatsApp floating button ---------- */
  const wa = String(data.settings.whatsapp || "").replace(/\D/g, "");
  const waFloat = $(".wa-float");
  waFloat.href = `https://wa.me/${wa}?text=${encodeURIComponent("Tashi Delek! I'd like to know more about Tibet Corner.")}`;
  waFloat.target = "_blank"; waFloat.rel = "noopener";
  waFloat.addEventListener("click", (e) => {
    if (menuApi && menuApi.count() > 0) { e.preventDefault(); menuApi.openCart(); }
  });
  document.addEventListener("tc:cart", (e) => {
    waFloat.dataset.count = e.detail.count || "";
    waFloat.setAttribute("aria-label", e.detail.count ? `View your order (${e.detail.count} items)` : "Chat with us on WhatsApp");
  });
  waFloat.dataset.count = menuApi.count() || "";

  /* ---------- Count-up stats ---------- */
  const countUp = (el) => {
    const to = parseFloat(el.dataset.count), dec = Number(el.dataset.dec || 0);
    if (reduced) { el.textContent = to.toFixed(dec); return; }
    const t0 = performance.now(), dur = 1400;
    const step = (t) => { const p = Math.min(1, (t - t0) / dur); el.textContent = (to * (1 - Math.pow(1 - p, 3))).toFixed(dec); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };

  /* ---------- Reveal on scroll ---------- */
  const io = "IntersectionObserver" in window ? new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("in");
      $$("[data-count]", en.target).forEach(countUp);
      io.unobserve(en.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }) : null;
  $$(".reveal").forEach((el) => (io ? io.observe(el) : el.classList.add("in")));

  /* ---------- Modals ---------- */
  let lastFocus = null;
  function openModal(m) {
    lastFocus = document.activeElement;
    m.hidden = false;
    document.body.style.overflow = "hidden";
    const f = m.querySelector("input, button.tab, .modal-close");
    f && f.focus();
  }
  const closeModal = (m) => {
    m.hidden = true;
    document.body.style.overflow = "";
    lastFocus && lastFocus.focus();
  };
  $$(".modal").forEach((m) => m.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeModal(m); }));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { $$(".modal:not([hidden])").forEach(closeModal); setNav(false); }
  });

  const contactModal = $("#contactModal");
  $$("[data-open-contact]").forEach((b) => b.addEventListener("click", (e) => { e.preventDefault(); setNav(false); openModal(contactModal); }));

  /* ---------- Contact / booking form ---------- */
  const form = $("#contactForm");
  const note = $(".form-note", form);
  $$(".tab", contactModal).forEach((t) => t.addEventListener("click", () => {
    $$(".tab", contactModal).forEach((x) => { x.classList.toggle("active", x === t); x.setAttribute("aria-selected", String(x === t)); });
    form.type.value = t.dataset.tab;
    $(".booking-only", form).style.display = t.dataset.tab === "booking" ? "" : "none";
    note.textContent = "";
  }));
  form.date.min = new Date().toISOString().slice(0, 10);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(form));
    const required = ["name", "phone"].concat(f.type === "booking" ? ["date", "time"] : ["message"]);
    let ok = true;
    required.forEach((k) => {
      const bad = !String(f[k] || "").trim() || (k === "phone" && !/^[+\d][\d\s-]{6,}$/.test(f.phone));
      form[k].classList.toggle("invalid", bad);
      if (bad) ok = false;
    });
    if (!ok) { note.className = "form-note err"; note.textContent = "Please fill in the highlighted fields."; return; }

    const d = store.load();
    const entry = { id: store.uid(f.type[0]), name: f.name.trim(), phone: f.phone.trim(), message: f.message.trim(), status: "new", createdAt: new Date().toISOString() };
    if (f.type === "booking") {
      Object.assign(entry, { date: f.date, time: f.time, guests: Number(f.guests) || 1 });
      d.bookings.unshift(entry);
      store.log(d, "booking", "New Booking Received", `Table for ${entry.guests} • ${new Date(entry.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}`);
    } else {
      d.enquiries.unshift(entry);
      store.log(d, "enquiry", "New Enquiry", entry.message.slice(0, 60));
    }
    store.save(d);
    form.reset();
    form.type.value = f.type;
    note.className = "form-note";
    note.textContent = f.type === "booking" ? "Thank you! Your table request has been received. We'll call to confirm." : "Thank you! We've received your message.";
  });
})();
