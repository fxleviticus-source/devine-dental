/* ==========================================================================
   DEVINE DENTAL — FAQ PAGE BEHAVIOUR
   Accordion, topic filter tabs, live search, deep links (faq.html#q-5)
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  const main = document.getElementById("faqMain");
  if (!main) return;

  const items = Array.from(main.querySelectorAll(".faq-item"));
  const cats = Array.from(main.querySelectorAll(".faq-cat"));
  const tabs = Array.from(document.querySelectorAll(".faq-tab"));
  const search = document.getElementById("faqSearch");
  const clearBtn = document.getElementById("faqClear");
  const status = document.getElementById("faqStatus");
  const empty = document.getElementById("faqEmpty");

  let activeCat = "all";

  /* ---------------- Accordion ---------------- */
  function setOpen(item, open) {
    item.classList.toggle("open", open);
    const btn = item.querySelector(".faq-q");
    if (btn) btn.setAttribute("aria-expanded", open ? "true" : "false");
  }

  items.forEach((item) => {
    const btn = item.querySelector(".faq-q");
    btn.addEventListener("click", () => {
      const willOpen = !item.classList.contains("open");
      setOpen(item, willOpen);
      if (willOpen) history.replaceState(null, "", "#" + item.id);
    });
  });

  /* ---------------- Filtering (topic + search) ---------------- */
  function apply() {
    const q = (search.value || "").trim().toLowerCase();
    const words = q.split(/\s+/).filter(Boolean);
    let shown = 0;

    cats.forEach((cat) => {
      const catMatch = activeCat === "all" || cat.dataset.cat === activeCat;
      let visibleInCat = 0;
      cat.querySelectorAll(".faq-item").forEach((item) => {
        const text = item.dataset.text || "";
        const ok = catMatch && words.every((w) => text.includes(w));
        item.hidden = !ok;
        if (ok) visibleInCat++;
      });
      cat.hidden = visibleInCat === 0;
      shown += visibleInCat;
    });

    empty.hidden = shown !== 0;
    clearBtn.hidden = q === "";
    status.textContent = q
      ? shown + (shown === 1 ? " question matches " : " questions match ") + "“" + search.value.trim() + "”"
      : activeCat === "all"
        ? "Showing all " + shown + " questions"
        : "Showing " + shown + (shown === 1 ? " question" : " questions");

    // A single search hit opens itself for convenience
    if (q && shown === 1) {
      const only = items.find((i) => !i.hidden);
      if (only) setOpen(only, true);
    }
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      activeCat = tab.dataset.cat;
      tabs.forEach((t) => t.classList.toggle("active", t === tab));
      apply();
      if (window.armReveal) window.armReveal(main);
    });
  });

  search.addEventListener("input", () => {
    apply();
    if (window.armReveal) window.armReveal(main);
  });
  clearBtn.addEventListener("click", () => {
    search.value = "";
    apply();
    search.focus();
  });

  /* ---------------- Deep link: faq.html#q-12 ---------------- */
  function openFromHash() {
    const id = location.hash.slice(1);
    if (!/^q-\d+$/.test(id)) return;
    const item = document.getElementById(id);
    if (!item) return;
    item.classList.add("in");
    setOpen(item, true);
    setTimeout(() => item.scrollIntoView({ behavior: "smooth", block: "center" }), 250);
  }
  openFromHash();
  window.addEventListener("hashchange", openFromHash);
});
