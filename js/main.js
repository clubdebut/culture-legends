/* Culture Legends — shared behaviour (menu, forms, event status) */

// Where sponsor / shop / podcast inquiries should be sent.
// Leave empty until the official address is confirmed; forms explain this to the visitor.
const CONTACT_EMAIL = "";

function wireNav() {
  const nav = document.querySelector(".nav");
  const toggle = document.querySelector(".nav-toggle");
  const list = document.querySelector(".nav-links");
  if (!nav || !toggle || !list) return;
  toggle.addEventListener("click", () => {
    const open = list.classList.toggle("open");
    nav.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
  });
  // The menu floats over the banner, then turns solid once the page scrolls.
  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 40);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

// Marks each event as upcoming or past from its data-date, so the site never
// advertises a finished event as still to come.
function markEventStatus() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  document.querySelectorAll("[data-event-date]").forEach((el) => {
    const end = new Date(el.dataset.eventEnd || el.dataset.eventDate);
    const start = new Date(el.dataset.eventDate);
    let text = "Upcoming", cls = "";
    if (today > end) { text = "Past event"; cls = "past"; }
    else if (today >= start) { text = "Happening now"; }
    el.textContent = text;
    if (cls) el.classList.add(cls);
  });
  document.querySelectorAll("[data-when-upcoming]").forEach((el) => {
    const end = new Date(el.dataset.until);
    el.textContent = today > end ? el.dataset.whenPast : el.dataset.whenUpcoming;
  });
}

// Inquiry forms open the visitor's email app with the details filled in.
function wireForms() {
  document.querySelectorAll("form[data-inquiry]").forEach((form) => {
    const note = form.querySelector(".form-note");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      if (!CONTACT_EMAIL) {
        note.className = "form-note warn";
        note.textContent = "Online inquiries are not switched on yet. Please reach the team through the Instagram links below.";
        return;
      }
      const data = new FormData(form);
      const lines = [];
      data.forEach((v, k) => { if (String(v).trim()) lines.push(`${k}: ${v}`); });
      const subject = `${form.dataset.inquiry} — ${data.get("Name") || "Website inquiry"}`;
      location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
      note.className = "form-note ok";
      note.textContent = "Your email app should now be open with the message ready to send.";
    });
  });

  // "Inquire" links on products pre-select the item in the shop inquiry form.
  document.querySelectorAll("[data-item]").forEach((a) => {
    a.addEventListener("click", () => {
      const field = document.getElementById("inq-item");
      if (field) field.value = a.dataset.item;
    });
  });
}

function reveal() {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) { items.forEach((i) => i.classList.add("in")); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
  }, { threshold: 0.08 });
  items.forEach((i) => io.observe(i));
}

document.documentElement.classList.remove("no-js");
wireNav();
markEventStatus();
wireForms();
reveal();
