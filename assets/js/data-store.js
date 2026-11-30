/* Tibet Corner — tiny data store shared by the website, the QR menu and the admin dashboard.
   Data lives in the browser's localStorage. Swap these functions for API calls
   (e.g. Supabase / Firebase / your own backend) to make it multi-device. */
(function () {
  const KEY = "tibetCorner.v2";
  const I = "assets/img/menu/";

  const item = (id, name, category, price, veg, image, desc, extra = {}) =>
    Object.assign({ id, name, category, price, veg, image: I + image, alt: name, desc, signature: false, popular: false, available: true }, extra);

  const defaults = {
    categories: ["Momos", "Thukpa & Soups", "Thenthuk", "Thali", "Noodles", "Breads & Snacks", "Beverages"],
    menu: [
      item("m1", "Veg Steamed Momos", "Momos", 100, true, "veg-momos.webp", "Eight hand-folded dumplings of cabbage, carrot, onion and ginger, with our fiery tomato-sesame chutney.", { popular: true }),
      item("m2", "Chicken Steamed Momos", "Momos", 130, false, "momos.webp", "Juicy minced chicken with spring onion and ginger, steamed in bamboo baskets.", { signature: true, popular: true }),
      item("m16", "Spinach Momos", "Momos", 120, true, "spinach-momos.webp", "Emerald spinach dough wrapped around paneer and vegetables."),
      item("m3", "Fried Momos", "Momos", 140, false, "fried-momos.webp", "Golden, crisp-fried momos — veg or chicken — served with chilli chutney."),
      item("m4", "Kothey Momos", "Momos", 150, false, "kothey-momos.webp", "Pan-fried on one side for a crunchy base and soft, juicy top."),
      item("m5", "Jhol Momos", "Momos", 150, false, "jhol-momos.webp", "Momos swimming in a tangy, spiced sesame-tomato broth."),
      item("m6", "Chilli Momos", "Momos", 160, false, "chilli-momos.webp", "Fried momos tossed with peppers, onion and a sticky chilli-garlic sauce."),

      item("m7", "Veg Thukpa", "Thukpa & Soups", 120, true, "veg-thukpa.webp", "Hand-pulled noodles in a light, warming vegetable broth with greens.", { popular: true }),
      item("m8", "Chicken Thukpa", "Thukpa & Soups", 150, false, "thukpa.webp", "The classic Tibetan noodle soup — slow-simmered chicken broth, noodles and fresh vegetables.", { signature: true, popular: true }),

      item("m9", "Veg Thenthuk", "Thenthuk", 130, true, "thenthuk.webp", "Hand-pulled flat noodle pieces in a hearty vegetable soup — a Lhasa winter favourite.", { signature: true, popular: true }),
      item("m10", "Chicken Thenthuk", "Thenthuk", 160, false, "thenthuk.webp", "Torn flat noodles with tender chicken, radish and spinach in a rich broth."),

      item("m11", "Veg Thali", "Thali", 220, true, "thali.webp", "Rice, dal, seasonal vegetable curry, greens, pickle, papad and a sweet — a complete meal.", { signature: true, popular: true }),
      item("m12", "Non-Veg Thali", "Thali", 280, false, "thali-2.webp", "Rice, dal, chicken curry, vegetables, greens, pickle and papad."),

      item("m13", "Veg Chowmein", "Noodles", 120, true, "chowmein.webp", "Wok-tossed noodles with cabbage, carrot, capsicum and spring onion."),
      item("m14", "Chicken Chowmein", "Noodles", 150, false, "chowmein-2.webp", "Smoky stir-fried noodles with chicken and vegetables."),

      item("m15", "Sha Phaley", "Breads & Snacks", 150, false, "sha-phaley.webp", "Crisp half-moon bread stuffed with spiced minced meat and cabbage."),
      item("m17", "Laphing", "Breads & Snacks", 90, true, "laphing.webp", "Cold, slippery mung-bean noodles in a spicy, garlicky chilli dressing."),

      item("m18", "Tibetan Butter Tea", "Beverages", 60, true, "butter-tea.webp", "Po cha — salted tea churned with butter. Warming on a cool Ooty evening."),
      item("m19", "Tsampa & Butter Tea", "Beverages", 120, true, "tsampa.webp", "Roasted barley flour cakes served with a pot of butter tea.")
    ],
    gallery: [
      { id: "g1", title: "Restaurant Interior", image: "assets/img/atmosphere.webp" },
      { id: "g2", title: "Steamed Momos", image: I + "momos.webp" },
      { id: "g3", title: "Thenthuk", image: I + "thenthuk.webp" },
      { id: "g4", title: "Thukpa", image: I + "thukpa.webp" },
      { id: "g5", title: "Thali", image: I + "thali.webp" },
      { id: "g6", title: "Our Story", image: "assets/img/story.webp" },
      { id: "g7", title: "Kothey Momos", image: I + "kothey-momos.webp" },
      { id: "g8", title: "Butter Tea", image: I + "butter-tea.webp" },
      { id: "g9", title: "Sha Phaley", image: I + "sha-phaley.webp" }
    ],
    // SAMPLE reviews for the demo — replace with real Google reviews before going live.
    reviews: [
      { id: "r1", name: "Priya R.", rating: 5, text: "The best momos I've had outside the Himalayas. The chutney is addictive and the thukpa is perfect after a cold walk around the lake.", source: "Google", date: "2026-10-12" },
      { id: "r2", name: "Arjun M.", rating: 5, text: "Tried the thenthuk on a rainy evening — hearty, warming and full of flavour. Lovely staff and cosy interiors.", source: "Google", date: "2026-09-28" },
      { id: "r3", name: "Sneha K.", rating: 4, text: "Generous veg thali at a fair price. Butter tea is an acquired taste but worth trying once!", source: "Google", date: "2026-09-02" },
      { id: "r4", name: "Daniel T.", rating: 5, text: "Ordered on WhatsApp for pickup — food was ready in 15 minutes and piping hot. Kothey momos are a must.", source: "Google", date: "2026-08-19" },
      { id: "r5", name: "Fathima S.", rating: 5, text: "Feels like a little corner of Tibet in Ooty. Prayer flags, warm lights and great food. Will come back.", source: "Google", date: "2026-08-03" }
    ],
    offers: [],
    bookings: [],
    enquiries: [],
    orders: [],
    activity: [],
    settings: {
      address: "Tibet Corner,\nOoty, Tamil Nadu – 643001",
      hours: "8:00 AM – 10:00 PM",
      phone: "+91 98942 95877",
      whatsapp: "919894295877", // WhatsApp orders go here (country code + number, digits only)
      reviewUrl: "https://www.google.com/maps/search/?api=1&query=Tibet+Corner+Ooty",
      live: true
    },
    lastLogin: null
  };

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return structuredClone(defaults);
      const d = Object.assign(structuredClone(defaults), JSON.parse(raw));
      d.settings = Object.assign(structuredClone(defaults.settings), d.settings);
      // upgrade browsers that saved the old demo placeholders
      if (!d.settings.whatsapp || d.settings.whatsapp === "919876543210") d.settings.whatsapp = defaults.settings.whatsapp;
      if (!d.settings.phone) d.settings.phone = defaults.settings.phone;
      return d;
    } catch (e) {
      return structuredClone(defaults);
    }
  }

  function save(data) {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* storage full / blocked */ }
  }

  function uid(prefix) { return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  function log(data, type, title, detail) {
    data.activity.unshift({ id: uid("a"), type, title, detail, at: new Date().toISOString() });
    data.activity = data.activity.slice(0, 50);
  }

  window.TCStore = { KEY, defaults, load, save, uid, log };
})();
