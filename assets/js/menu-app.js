/* Tibet Corner — digital menu + WhatsApp ordering.
   Used by index.html (#menuApp) and menu.html (the QR-code menu).
   Mount: TCMenu.mount(document.getElementById("menuApp")) */
(function () {
  const store = window.TCStore;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const inr = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");
  const CART_KEY = "tibetCorner.cart";

  const loadCart = () => { try { return JSON.parse(localStorage.getItem(CART_KEY)) || {}; } catch (e) { return {}; } };
  const saveCart = (c) => { try { localStorage.setItem(CART_KEY, JSON.stringify(c)); } catch (e) {} };

  const ICON = {
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
    minus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="m20 20-4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1.2 12H6.2z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M9 8V6a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
    wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3.9 2.5 1 2.7.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>'
  };

  function mount(root, opts = {}) {
    if (!root) return;
    const data = store.load();
    const menu = data.menu.filter((m) => m.available !== false);
    const cats = ["All", ...data.categories.filter((c) => menu.some((m) => m.category === c)),
      ...[...new Set(menu.map((m) => m.category))].filter((c) => !data.categories.includes(c))];
    const params = new URLSearchParams(location.search);
    const table = params.get("table") || "";
    let cart = loadCart();
    Object.keys(cart).forEach((id) => { if (!menu.find((m) => m.id === id)) delete cart[id]; });
    const state = { cat: "All", q: "", veg: false };

    root.classList.add("menu-app");
    root.innerHTML = `
      <div class="menu-tools">
        <label class="menu-search">${ICON.search}<input type="search" placeholder="Search momos, thukpa, thali…" aria-label="Search the menu"></label>
        <label class="veg-toggle"><input type="checkbox"><span class="sw" aria-hidden="true"></span><span class="vdot veg" aria-hidden="true"></span>Veg only</label>
      </div>
      <div class="menu-cats" role="tablist" aria-label="Menu categories">
        ${cats.map((c, i) => `<button role="tab" class="chip${i ? "" : " active"}" aria-selected="${i ? "false" : "true"}" data-cat="${esc(c)}">${esc(c)}</button>`).join("")}
      </div>
      <div class="menu-grid" aria-live="polite"></div>
      <p class="menu-empty" hidden>No dishes match — try another search.</p>

      <button class="cart-bar" type="button" hidden>
        <span class="cart-count"></span>
        <span class="cart-total"></span>
        <span class="cart-cta">${ICON.bag} View order</span>
      </button>

      <div class="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cartTitle" hidden>
        <div class="cart-backdrop" data-close-cart></div>
        <div class="cart-panel">
          <div class="cart-head"><h3 id="cartTitle">Your order</h3><button class="icon-btn" data-close-cart aria-label="Close">${ICON.close}</button></div>
          <ul class="cart-items"></ul>
          <form class="cart-form" novalidate>
            <fieldset class="seg">
              <legend>Order type</legend>
              <label><input type="radio" name="otype" value="Dine-in" ${table ? "checked" : ""}><span>Dine-in</span></label>
              <label><input type="radio" name="otype" value="Takeaway" ${table ? "" : "checked"}><span>Takeaway</span></label>
              <label><input type="radio" name="otype" value="Delivery"><span>Delivery</span></label>
            </fieldset>
            <label class="fld" data-show="Dine-in">Table number<input name="table" inputmode="numeric" value="${esc(table)}"></label>
            <label class="fld">Your name<input name="name" autocomplete="name" required></label>
            <label class="fld" data-show="Delivery">Delivery address<textarea name="address" rows="2" autocomplete="street-address"></textarea></label>
            <label class="fld">Note for the kitchen<input name="note" placeholder="Less spicy, extra chutney…"></label>
            <div class="cart-sum"><span>Total</span><b class="cart-sum-total"></b></div>
            <button class="btn-wa" type="submit">${ICON.wa} Send order on WhatsApp</button>
            <p class="cart-msg" role="status" aria-live="polite"></p>
          </form>
        </div>
      </div>`;

    const grid = $(".menu-grid", root);
    const empty = $(".menu-empty", root);
    const bar = $(".cart-bar", root);
    const drawer = $(".cart-drawer", root);
    const form = $(".cart-form", root);

    const qtyCtl = (m) => {
      const q = cart[m.id] || 0;
      return q
        ? `<div class="qty" data-id="${m.id}"><button data-dec aria-label="Remove one ${esc(m.name)}">${ICON.minus}</button><span aria-live="polite">${q}</span><button data-inc aria-label="Add one more ${esc(m.name)}">${ICON.plus}</button></div>`
        : `<button class="add-btn" data-id="${m.id}" data-inc aria-label="Add ${esc(m.name)} to order">Add ${ICON.plus}</button>`;
    };

    function renderGrid() {
      const q = state.q.trim().toLowerCase();
      const list = menu.filter((m) =>
        (state.cat === "All" || m.category === state.cat) &&
        (!state.veg || m.veg) &&
        (!q || (m.name + " " + m.desc + " " + m.category).toLowerCase().includes(q)));
      grid.innerHTML = list.map((m, i) => `
        <article class="mcard" style="--i:${i % 12}">
          <div class="mimg">
            <img src="${esc(m.image)}" alt="${esc(m.alt || m.name)}" loading="lazy" width="600" height="450">
            ${m.popular ? '<span class="badge">★ Popular</span>' : ""}
          </div>
          <div class="mbody">
            <h3><span class="vdot ${m.veg ? "veg" : "nonveg"}" title="${m.veg ? "Vegetarian" : "Non-vegetarian"}"></span>${esc(m.name)}</h3>
            <p>${esc(m.desc || "")}</p>
            <div class="mfoot"><span class="mprice">${inr(m.price)}</span><span class="qslot" data-slot="${m.id}">${qtyCtl(m)}</span></div>
          </div>
        </article>`).join("");
      empty.hidden = list.length > 0;
      // restart the entrance animation
      grid.classList.remove("anim"); void grid.offsetWidth; grid.classList.add("anim");
    }

    function totals() {
      let count = 0, total = 0;
      Object.entries(cart).forEach(([id, q]) => { const m = menu.find((x) => x.id === id); if (m) { count += q; total += q * m.price; } });
      return { count, total };
    }

    function renderCart() {
      const { count, total } = totals();
      bar.hidden = count === 0;
      $(".cart-count", bar).textContent = count + (count === 1 ? " item" : " items");
      $(".cart-total", bar).textContent = inr(total);
      $(".cart-sum-total", root).textContent = inr(total);
      $(".cart-items", root).innerHTML = Object.entries(cart).map(([id, q]) => {
        const m = menu.find((x) => x.id === id);
        return m ? `<li><img src="${esc(m.image)}" alt=""><div><b>${esc(m.name)}</b><small>${inr(m.price)} × ${q}</small></div>${qtyCtl(m)}<span class="line">${inr(m.price * q)}</span></li>` : "";
      }).join("") || '<li class="empty">Your order is empty.</li>';
      $$("[data-slot]", grid).forEach((s) => { const m = menu.find((x) => x.id === s.dataset.slot); s.innerHTML = qtyCtl(m); });
      document.dispatchEvent(new CustomEvent("tc:cart", { detail: { count, total } }));
    }

    function change(id, d) {
      cart[id] = Math.max(0, (cart[id] || 0) + d);
      if (!cart[id]) delete cart[id];
      saveCart(cart);
      renderCart();
      if (d > 0) { bar.classList.remove("bump"); void bar.offsetWidth; bar.classList.add("bump"); }
    }

    root.addEventListener("click", (e) => {
      const inc = e.target.closest("[data-inc]"), dec = e.target.closest("[data-dec]");
      if (inc || dec) {
        const id = (inc || dec).dataset.id || (inc || dec).closest("[data-id]").dataset.id;
        change(id, inc ? 1 : -1);
        if (!cart[id] && !Object.keys(cart).length && !drawer.hidden) closeCart();
        return;
      }
      const chip = e.target.closest(".chip");
      if (chip) {
        state.cat = chip.dataset.cat;
        $$(".chip", root).forEach((c) => { c.classList.toggle("active", c === chip); c.setAttribute("aria-selected", String(c === chip)); });
        chip.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
        renderGrid();
      }
      if (e.target.closest("[data-close-cart]")) closeCart();
    });
    $(".menu-search input", root).addEventListener("input", (e) => { state.q = e.target.value; renderGrid(); });
    $(".veg-toggle input", root).addEventListener("change", (e) => { state.veg = e.target.checked; renderGrid(); });

    let lastFocus;
    const openCart = () => { lastFocus = document.activeElement; drawer.hidden = false; document.body.classList.add("cart-open"); $(".cart-head button", root).focus(); };
    const closeCart = () => { drawer.hidden = true; document.body.classList.remove("cart-open"); lastFocus && lastFocus.focus && lastFocus.focus(); };
    bar.addEventListener("click", openCart);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !drawer.hidden) closeCart(); });
    document.addEventListener("tc:open-cart", openCart);

    const syncType = () => {
      const t = form.otype.value;
      $$("[data-show]", form).forEach((el) => (el.hidden = el.dataset.show !== t));
    };
    $$("input[name=otype]", form).forEach((r) => r.addEventListener("change", syncType));
    syncType();

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const msg = $(".cart-msg", form);
      const f = Object.fromEntries(new FormData(form));
      const { total } = totals();
      const need = ["name"].concat(f.otype === "Delivery" ? ["address"] : [], f.otype === "Dine-in" ? ["table"] : []);
      let ok = true;
      need.forEach((k) => { const bad = !String(f[k] || "").trim(); form[k].classList.toggle("invalid", bad); if (bad) ok = false; });
      if (!total) { msg.className = "cart-msg err"; msg.textContent = "Add a dish first."; return; }
      if (!ok) { msg.className = "cart-msg err"; msg.textContent = "Please fill in the highlighted fields."; return; }

      const lines = Object.entries(cart).map(([id, q]) => { const m = menu.find((x) => x.id === id); return `• ${q} × ${m.name} — ${inr(m.price * q)}`; });
      const text = [
        "🙏 Tashi Delek, Tibet Corner!",
        `New *${f.otype}* order${f.otype === "Dine-in" ? ` — Table ${f.table.trim()}` : ""}`,
        "",
        ...lines,
        "",
        `*Total: ${inr(total)}*`,
        `Name: ${f.name.trim()}`,
        f.otype === "Delivery" ? `Address: ${f.address.trim()}` : null,
        f.note.trim() ? `Note: ${f.note.trim()}` : null
      ].filter((l) => l !== null).join("\n");

      // keep a copy for the admin dashboard (same-browser demo storage)
      const d = store.load();
      d.orders = d.orders || [];
      d.orders.unshift({ id: store.uid("o"), type: f.otype, table: f.table || "", name: f.name.trim(), items: Object.entries(cart).map(([id, q]) => ({ name: menu.find((x) => x.id === id).name, q })), total, createdAt: new Date().toISOString() });
      store.log(d, "order", "WhatsApp Order", `${f.otype} • ${inr(total)} • ${f.name.trim()}`);
      store.save(d);

      const number = String(data.settings.whatsapp || "").replace(/\D/g, "");
      window.open(`https://wa.me/${number}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
      msg.className = "cart-msg";
      msg.textContent = "WhatsApp opened with your order — just press send!";
      cart = {}; saveCart(cart); renderCart();
    });

    if (opts.category && cats.includes(opts.category)) state.cat = opts.category;
    renderGrid();
    renderCart();
    return { openCart, add: (id) => change(id, 1), count: () => totals().count };
  }

  window.TCMenu = { mount, ICON };
})();
