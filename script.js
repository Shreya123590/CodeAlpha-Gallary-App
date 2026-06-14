/* =========================================
   Lumen — Liquid Glass Gallery (vanilla JS)
   ========================================= */
(() => {
  // ----- Sample data (Unsplash) -----
  const CATEGORIES = ["All", "Nature", "Architecture", "Portraits", "Abstract", "Travel", "Minimal"];

  const SEED = [
    { id: "1", title: "Aurora Drift",      cat: "Nature",       src: "https://images.unsplash.com/photo-1483728642387-6c3bdd6c93e5?w=900" },
    { id: "2", title: "Glass Tower",       cat: "Architecture", src: "https://images.unsplash.com/photo-1486325212027-8081e485255e?w=900" },
    { id: "3", title: "Silent Gaze",       cat: "Portraits",    src: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=900" },
    { id: "4", title: "Liquid Form",       cat: "Abstract",     src: "https://images.unsplash.com/photo-1557672172-298e090bd0f1?w=900" },
    { id: "5", title: "Kyoto Lanterns",    cat: "Travel",       src: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=900" },
    { id: "6", title: "White Space",       cat: "Minimal",      src: "https://images.unsplash.com/photo-1493612276216-ee3925520721?w=900" },
    { id: "7", title: "Misty Pines",       cat: "Nature",       src: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=900" },
    { id: "8", title: "Concrete Curve",    cat: "Architecture", src: "https://images.unsplash.com/photo-1511818966892-d7d671e672a2?w=900" },
    { id: "9", title: "Golden Hour",       cat: "Portraits",    src: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=900" },
    { id: "10", title: "Color Field",      cat: "Abstract",     src: "https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=900" },
    { id: "11", title: "Coastline",        cat: "Travel",       src: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900" },
    { id: "12", title: "Soft Shadow",      cat: "Minimal",      src: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=900" },
    { id: "13", title: "Frozen Lake",      cat: "Nature",       src: "https://images.unsplash.com/photo-1418065460487-3e41a6c84dc5?w=900" },
    { id: "14", title: "Brutalist",        cat: "Architecture", src: "https://images.unsplash.com/photo-1487958449943-2429e8be8625?w=900" },
    { id: "15", title: "Studio Light",     cat: "Portraits",    src: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=900" },
    { id: "16", title: "Neon Bloom",       cat: "Abstract",     src: "https://images.unsplash.com/photo-1604079628040-94301bb21b91?w=900" },
    { id: "17", title: "Desert Road",      cat: "Travel",       src: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=900" },
    { id: "18", title: "Linen",            cat: "Minimal",      src: "https://images.unsplash.com/photo-1504198266287-1659872e6590?w=900" },
    { id: "19", title: "Canyon",           cat: "Nature",       src: "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=900" },
    { id: "20", title: "Atrium",           cat: "Architecture", src: "https://images.unsplash.com/photo-1496564203457-11bb12075d90?w=900" },
    { id: "21", title: "Quiet Frame",      cat: "Portraits",    src: "https://images.unsplash.com/photo-1502685104226-ee32379fefbe?w=900" },
    { id: "22", title: "Liquid Pour",      cat: "Abstract",     src: "https://images.unsplash.com/photo-1550859492-d5da9d8e45f3?w=900" },
    { id: "23", title: "Old Town",         cat: "Travel",       src: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=900" },
    { id: "24", title: "Negative Space",   cat: "Minimal",      src: "https://images.unsplash.com/photo-1490578474895-699cd4e2cf59?w=900" },
  ];

  // ----- State -----
  const state = {
    filter: "All",
    query: "",
    page: 1,
    perPage: 12,
    favorites: new Set(JSON.parse(localStorage.getItem("lumen:favs") || "[]")),
    all: [],
    activeId: null,
    isSearchMode: false,
    searchResults: [],
  };

  // generate a larger pool by recycling for infinite scroll
  state.all = Array.from({ length: 6 }, (_, k) =>
    SEED.map(s => ({ ...s, id: `${s.id}-${k}` }))
  ).flat();

  // ----- Helpers -----
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];

  const saveFavs = () => localStorage.setItem("lumen:favs", JSON.stringify([...state.favorites]));

  const filteredItems = () => {
    const q = state.query.trim().toLowerCase();
    const source = state.isSearchMode ? state.searchResults : state.all;
    return source.filter(it => {
      const okCat = state.filter === "All" || it.cat === state.filter;
      const okQ = !q || it.title.toLowerCase().includes(q) || it.cat.toLowerCase().includes(q);
      return okCat && okQ;
    });
  };

  // ----- Build filters -----
  const filtersEl = $("#filters");
  CATEGORIES.forEach((c, i) => {
    const b = document.createElement("button");
    b.className = "filter" + (i === 0 ? " is-active" : "");
    b.textContent = c;
    b.addEventListener("click", () => {
      $$(".filter").forEach(x => x.classList.remove("is-active"));
      b.classList.add("is-active");
      state.filter = c;
      state.page = 1;
      renderGallery(true);
    });
    filtersEl.appendChild(b);
  });

  // sidebar chips reuse categories
  const sideChips = $("#sidebarChips");
  CATEGORIES.forEach(c => {
    const b = document.createElement("button");
    b.textContent = c;
    b.addEventListener("click", () => {
      state.filter = c;
      $$(".filter").forEach(x => x.classList.toggle("is-active", x.textContent === c));
      state.page = 1;
      renderGallery(true);
      closeSidebar();
    });
    sideChips.appendChild(b);
  });

  // ----- Wikimedia Commons Search -----
  async function searchWikimedia(query) {
    const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(query)}&gsrlimit=24&prop=imageinfo&iiprop=url|size&iiurlwidth=900&format=json&origin=*`;
    const res = await fetch(url);
    const data = await res.json();
    const pages = data.query?.pages || {};
    return Object.values(pages)
      .map(p => {
        const info = p.imageinfo?.[0];
        if (!info) return null;
        const url = info.thumburl || info.url;
        // Skip very small images and non-photo files
        if (!url || url.endsWith('.svg')) return null;
        return {
          id: `wiki-${p.pageid}`,
          title: p.title.replace('File:', '').replace(/\.[^/.]+$/, '').replace(/_/g, ' '),
          cat: "Search",
          src: url,
        };
      })
      .filter(Boolean);
  }

  function showSearchStatus(term) {
    $("#searchStatus").style.display = "flex";
    $("#searchTerm").textContent = term;
  }
  function hideSearchStatus() {
    $("#searchStatus").style.display = "none";
    $("#searchTerm").textContent = "";
  }

  async function doSearch(term) {
    if (!term.trim()) {
      clearSearch();
      return;
    }
    state.isSearchMode = true;
    state.query = "";
    state.page = 1;
    state.searchResults = [];
    showSearchStatus(term);

    // loading placeholder
    galleryEl.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;color:var(--fg-mute);padding:80px 0;">
        <div class="loader" style="justify-content:center;margin-bottom:16px;"><span></span><span></span><span></span></div>
        Searching real images…
      </div>`;

    try {
      const results = await searchWikimedia(term);
      state.searchResults = results;
      state.page = 1;
      renderGallery(true);
    } catch (err) {
      galleryEl.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:var(--fg-mute);padding:80px 0;">Search failed. Please try again.</div>`;
    }
  }

  function clearSearch() {
    state.isSearchMode = false;
    state.searchResults = [];
    state.query = "";
    state.page = 1;
    $("#searchInput").value = "";
    hideSearchStatus();
    renderGallery(true);
  }

  // ----- Gallery rendering -----
  const galleryEl = $("#gallery");

  function createCard(item) {
    const card = document.createElement("article");
    card.className = "card";
    card.dataset.id = item.id;
    card.innerHTML = `
      <div class="card__media skeleton">
        <img loading="lazy" alt="${item.title}" />
        <div class="card__overlay">
          <div class="card__info">
            <h4>${item.title}</h4>
            <span>${item.cat}</span>
          </div>
        </div>
        <button class="card__like ${state.favorites.has(item.id) ? "is-liked" : ""}" aria-label="Favorite">
          <svg viewBox="0 0 24 24" fill="${state.favorites.has(item.id) ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 1 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>
        </button>
      </div>
    `;
    const img = card.querySelector("img");
    const media = card.querySelector(".card__media");
    img.addEventListener("load", () => media.classList.remove("skeleton"));
    img.src = item.src;

    card.addEventListener("click", (e) => {
      if (e.target.closest(".card__like")) return;
      window.open(item.src, '_blank');
    });

    card.querySelector(".card__like").addEventListener("click", (e) => {
      e.stopPropagation();
      toggleFavorite(item.id, e.currentTarget);
    });

    // reveal on intersect
    revealObserver.observe(card);
    return card;
  }

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("is-in"); revealObserver.unobserve(en.target); } });
  }, { threshold: 0.08 });

  function renderGallery(reset = false) {
    if (reset) { galleryEl.innerHTML = ""; state.page = 1; }
    const items = filteredItems();
    const start = (state.page - 1) * state.perPage;
    const slice = items.slice(start, start + state.perPage);
    slice.forEach(it => galleryEl.appendChild(createCard(it)));

    // In default mode, loop pool for infinite scroll
    if (!state.isSearchMode) {
      if (start + state.perPage >= items.length && items.length > 0) {
        state.all = state.all.concat(SEED.map(s => ({ ...s, id: `${s.id}-${Math.random().toString(36).slice(2,6)}` })));
      }
    }
    if (items.length === 0) {
      galleryEl.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:var(--fg-mute);padding:80px 0;">No frames match your search.</div>`;
    }
  }

  function toggleFavorite(id, btn) {
    if (state.favorites.has(id)) state.favorites.delete(id);
    else state.favorites.add(id);
    saveFavs();
    updateFavUI();
    if (btn) {
      btn.classList.toggle("is-liked", state.favorites.has(id));
      const svg = btn.querySelector("svg");
      svg.setAttribute("fill", state.favorites.has(id) ? "currentColor" : "none");
    }
    // sync lightbox if open
    if (state.activeId === id) {
      const lb = $("#likeBtn");
      lb.classList.toggle("is-liked", state.favorites.has(id));
      lb.querySelector("svg").setAttribute("fill", state.favorites.has(id) ? "currentColor" : "none");
    }
  }

  function updateFavUI() {
    $("#favCount").textContent = `${state.favorites.size} saved`;
  }
  updateFavUI();

  // ----- Search events -----
  const searchInput = $("#searchInput");

  searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      doSearch(searchInput.value);
    }
  });

  // clear search button
  $("#searchClear").addEventListener("click", clearSearch);

  // ----- Infinite scroll -----
  const sentinel = $("#sentinel");
  const ioInfinite = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        state.page += 1;
        renderGallery(false);
      }
    });
  }, { rootMargin: "400px" });
  ioInfinite.observe(sentinel);

  // ----- Lightbox -----
  const lightbox = $("#lightbox");
  const lbImg = $("#lightboxImg");
  const lbTitle = $("#lightboxTitle");
  const lbCat = $("#lightboxCat");
  const lbLike = $("#likeBtn");
  const lbDl = $("#downloadBtn");
  const lbFs = $("#fullscreenBtn");

  function openLightbox(id) {
    const item = (state.isSearchMode ? state.searchResults : state.all).find(x => x.id === id);
    if (!item) return;
    state.activeId = id;
    lbImg.src = item.src.replace(/w=\d+/, "w=1600");
    lbImg.alt = item.title;
    lbTitle.textContent = item.title;
    lbCat.textContent = item.cat;
    lbDl.href = item.src.replace(/w=\d+/, "w=2000");
    lbLike.classList.toggle("is-liked", state.favorites.has(id));
    lbLike.querySelector("svg").setAttribute("fill", state.favorites.has(id) ? "currentColor" : "none");
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }
  function closeLightbox() {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    state.activeId = null;
  }
  lightbox.addEventListener("click", (e) => { if (e.target.dataset.close !== undefined) closeLightbox(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLightbox(); });

  lbLike.addEventListener("click", () => { if (state.activeId) toggleFavorite(state.activeId, null); 
    // update card too
    const cardBtn = document.querySelector(`.card[data-id="${state.activeId}"] .card__like`);
    if (cardBtn) {
      cardBtn.classList.toggle("is-liked", state.favorites.has(state.activeId));
      cardBtn.querySelector("svg").setAttribute("fill", state.favorites.has(state.activeId) ? "currentColor" : "none");
    }
    lbLike.classList.toggle("is-liked", state.favorites.has(state.activeId));
    lbLike.querySelector("svg").setAttribute("fill", state.favorites.has(state.activeId) ? "currentColor" : "none");
  });

  lbFs.addEventListener("click", () => {
    if (!document.fullscreenElement) lbImg.requestFullscreen?.();
    else document.exitFullscreen?.();
  });

  // ----- Sidebar -----
  const sidebar = $("#sidebar");
  const scrim = $("#scrim");
  function openSidebar() { sidebar.classList.add("is-open"); scrim.classList.add("is-open"); sidebar.setAttribute("aria-hidden","false"); }
  function closeSidebar() { sidebar.classList.remove("is-open"); scrim.classList.remove("is-open"); sidebar.setAttribute("aria-hidden","true"); }
  $("#sidebarToggle").addEventListener("click", openSidebar);
  $("#sidebarClose").addEventListener("click", closeSidebar);
  scrim.addEventListener("click", closeSidebar);

  // ----- Scroll progress + back to top + nav shadow -----
  const bar = $("#scrollBar");
  const toTop = $("#toTop");
  const nav = $("#nav");
  function onScroll() {
    const h = document.documentElement;
    const pct = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100;
    bar.style.width = pct + "%";
    toTop.classList.toggle("is-visible", h.scrollTop > 600);
    nav.style.boxShadow = h.scrollTop > 20 ? "0 20px 60px -20px rgba(0,0,0,0.7)" : "";
  }
  document.addEventListener("scroll", onScroll, { passive: true });
  toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  // ----- Ripple -----
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-ripple], .btn-liquid, .filter, .icon-btn");
    if (!btn) return;
    const r = btn.getBoundingClientRect();
    const span = document.createElement("span");
    span.className = "ripple";
    const size = Math.max(r.width, r.height);
    span.style.width = span.style.height = size + "px";
    span.style.left = (e.clientX - r.left - size / 2) + "px";
    span.style.top = (e.clientY - r.top - size / 2) + "px";
    btn.appendChild(span);
    setTimeout(() => span.remove(), 700);
  });

  // (custom cursor removed — using native cursor)

  // ----- Particles -----
  const pf = $("#particles");
  const N = window.matchMedia("(max-width: 780px)").matches ? 14 : 28;
  for (let i = 0; i < N; i++) {
    const p = document.createElement("span");
    p.className = "particle";
    p.style.left = Math.random() * 100 + "vw";
    p.style.animationDuration = (12 + Math.random() * 20) + "s";
    p.style.animationDelay = (-Math.random() * 20) + "s";
    p.style.opacity = (0.15 + Math.random() * 0.45).toString();
    p.style.transform = `scale(${0.6 + Math.random() * 1.4})`;
    pf.appendChild(p);
  }

  // ----- Footer year -----
  $("#year").textContent = new Date().getFullYear();

  // ----- Initial render -----
  renderGallery(true);
})();
