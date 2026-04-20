/* ── Live event feed data ── */
const EVENTS = [
  { cat: "CYBER_OPS",              text: "APT41-linked intrusion targets Taiwan MoD contractor network.",                            conf: 0.94, source: "GDELT" },
  { cat: "MARITIME_GRAY",          text: "CCG vessel shadows Philippine supply boat near Scarborough Shoal — AIS gap 4h.",           conf: 0.89, source: "AIS" },
  { cat: "PROXY_WARFARE",          text: "Houthi drone components traced to IRGC supply chain via Oman transshipment.",             conf: 0.91, source: "ACLED" },
  { cat: "ECONOMIC_COERCION",      text: "OFAC designates 3 Chinese shipping firms for Russia oil price cap evasion.",              conf: 0.78, source: "OpenSanctions" },
  { cat: "POLITICAL_INTERFERENCE", text: "GRU-linked Telegram network floods Romanian election cycle with coordinated disinfo.",     conf: 0.88, source: "Bellingcat" },
  { cat: "LAWFARE",                text: "Russia files ICSID arbitration against Latvia over frozen oligarch assets.",               conf: 0.77, source: "UN Docs" },
  { cat: "TERRORISM",              text: "ISWAP faction claims coordinated attack on Nigerian army barracks — 14 KIA.",             conf: 0.92, source: "ACLED" },
  { cat: "ORGANIZED_CRIME",        text: "Sinaloa cartel expands fentanyl network through Balkan intermediaries, Europol warns.",   conf: 0.83, source: "RSS/CSIS" },
  { cat: "CYBER_OPS",              text: "Sandworm deploys wiper variant against Ukrainian energy grid SCADA systems.",             conf: 0.96, source: "MISP" },
  { cat: "MARITIME_GRAY",          text: "North Korean vessel detected offloading coal at sanctioned Chinese port — AIS dark 18h.", conf: 0.85, source: "GDELT" },
  { cat: "ECONOMIC_COERCION",      text: "China halts rare earth exports to South Korea amid THAAD political dispute.",             conf: 0.82, source: "RSS/RAND" },
  { cat: "PROXY_WARFARE",          text: "Wagner Group spotted rebranded as Africa Corps in Mali — ECOWAS confirms.",               conf: 0.90, source: "ISW" },
  { cat: "LAWFARE",                text: "Iran files ICJ case against Canada over seized assets — cites sovereign immunity.",        conf: 0.74, source: "UN Docs" },
  { cat: "ORGANIZED_CRIME",        text: "Ndrangheta network launders arms revenue through UAE real estate shell companies.",       conf: 0.80, source: "OpenSanctions" },
  { cat: "POLITICAL_INTERFERENCE", text: "Chinese state media floods Taiwanese social media with earthquake disinfo narratives.",   conf: 0.87, source: "Bellingcat" },
];

const CAT_META = {
  CYBER_OPS:              { label: "CYBER OPS",      cls: "" },
  MARITIME_GRAY:          { label: "MARITIME",        cls: "" },
  PROXY_WARFARE:          { label: "PROXY WARFARE",   cls: "" },
  ECONOMIC_COERCION:      { label: "ECON COERCION",   cls: "" },
  POLITICAL_INTERFERENCE: { label: "POLITICAL INT.",  cls: "" },
  LAWFARE:                { label: "LAWFARE",         cls: "" },
  TERRORISM:              { label: "TERRORISM",       cls: "red" },
  ORGANIZED_CRIME:        { label: "ORG CRIME",       cls: "amber" },
};

function confClass(c) {
  if (c >= 0.85) return "high";
  if (c >= 0.75) return "med";
  return "low";
}

function nowUTC() {
  return new Date().toISOString().replace("T", " ").slice(0, 19) + " UTC";
}

/* ── Terminal event log ── */
let logIndex = 0;

function appendEventRow() {
  const list = document.getElementById("event-log");
  if (!list) return;

  const e    = EVENTS[logIndex % EVENTS.length];
  const meta = CAT_META[e.cat] || { label: e.cat, cls: "" };
  const li   = document.createElement("li");
  li.className = "event-log-item";
  li.innerHTML = `
    <span class="event-time">${nowUTC().slice(11)}</span>
    <span class="event-cat-badge ${meta.cls}">${meta.label}</span>
    <span class="event-text-cell">${e.text}</span>
    <span class="event-conf ${confClass(e.conf)}">${e.conf.toFixed(2)}</span>
  `;

  list.prepend(li);
  logIndex++;

  const items = list.querySelectorAll(".event-log-item");
  if (items.length > 9) items[items.length - 1].remove();
}

/* ── Ticker (duplicate items for seamless loop) ── */
function buildTicker() {
  const track = document.getElementById("ticker-track");
  if (!track) return;

  const items = EVENTS.slice(0, 8);
  const doubled = [...items, ...items];

  doubled.forEach(e => {
    const meta = CAT_META[e.cat] || { label: e.cat, cls: "" };
    const span = document.createElement("span");
    span.className = "ticker-item";
    span.innerHTML = `
      <span class="ticker-cat ${meta.cls}">${meta.label}</span>
      <span class="ticker-text">${e.text}</span>
      <span class="ticker-conf">${e.conf.toFixed(2)}</span>
    `;
    track.appendChild(span);
  });
}

/* ── Scroll reveal ── */
function initReveal() {
  const els = document.querySelectorAll(".reveal");
  const io  = new IntersectionObserver(
    (entries) => entries.forEach(en => {
      if (en.isIntersecting) {
        en.target.classList.add("visible");
        io.unobserve(en.target);
      }
    }),
    { threshold: 0.1 }
  );
  els.forEach(el => io.observe(el));
}

/* ── Copy to clipboard ── */
function initCopyButtons() {
  document.querySelectorAll(".copy-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const block = btn.closest(".code-block").querySelector("pre.code");
      const text  = block.innerText
        .replace(/^\$\s/gm, "")
        .replace(/# .*/g, "")
        .trim();
      navigator.clipboard.writeText(text).then(() => {
        btn.textContent = "COPIED";
        setTimeout(() => btn.textContent = "COPY", 1500);
      });
    });
  });
}

/* ── Active nav link on scroll ── */
function initNavHighlight() {
  const sections = document.querySelectorAll("section[id]");
  const links    = document.querySelectorAll(".nav-links a");

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          links.forEach(l => l.style.color = "");
          const active = document.querySelector(`.nav-links a[href="#${en.target.id}"]`);
          if (active) active.style.color = "var(--green)";
        }
      });
    },
    { rootMargin: "-40% 0px -40% 0px" }
  );

  sections.forEach(s => io.observe(s));
}

/* ── Counter animation ── */
function animateCounters() {
  document.querySelectorAll("[data-count]").forEach(el => {
    const target = parseInt(el.dataset.count, 10);
    let current  = 0;
    const step   = Math.ceil(target / 40);
    const timer  = setInterval(() => {
      current = Math.min(current + step, target);
      el.textContent = current.toLocaleString();
      if (current >= target) clearInterval(timer);
    }, 30);
  });
}

/* ── Init ── */
document.addEventListener("DOMContentLoaded", () => {
  buildTicker();
  initReveal();
  initCopyButtons();
  initNavHighlight();

  appendEventRow();
  setInterval(appendEventRow, 2200);

  const counterSection = document.getElementById("stats");
  if (counterSection) {
    const io = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        animateCounters();
        io.disconnect();
      }
    }, { threshold: 0.3 });
    io.observe(counterSection);
  }
});
