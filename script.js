add // Yonas Dargie Tegegn: portfolio
// 1. draws the network cable, 2. runs the course filters, 3. copies the email address

const stage = document.querySelector(".stage");
const cable = document.querySelector("#cable");
const semesters = [...document.querySelectorAll(".sem")];
const tabs = [...document.querySelectorAll(".tabs button")];
const filters = [...document.querySelectorAll(".filters button")];
const result = document.querySelector(".result");
const wide = window.matchMedia("(min-width: 1240px)");

/* ---------- 1. Cable ---------- */

const colours = { orange: "#ee7d1b", green: "#1f8f50", blue: "#2563c4", brown: "#74452a" };

// T568B: position 1 to 8 in a network plug. Wires 3 and 6 are one pair, split around the blue pair.
const wires = [
  { colour: "orange", striped: true }, { colour: "orange" },
  { colour: "green", striped: true }, { colour: "blue" },
  { colour: "blue", striped: true }, { colour: "green" },
  { colour: "brown", striped: true }, { colour: "brown" },
];
const pairs = [[0, 1], [2, 5], [3, 4], [6, 7]];

function strand(d, wire, width) {
  const main = colours[wire.colour];
  const path = (stroke, w, extra = "") => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" ${extra}/>`;
  const gap = path("#eaeff2", width + 4);   // thin gap so crossings read as over and under
  return wire.striped
    ? gap + path("#ffffff", width) + path(main, width, 'stroke-dasharray="9 13"')
    : gap + path(main, width);
}

function drawCable() {
  const box = stage.getBoundingClientRect();
  const small = box.width < 761;
  const targets = wide.matches
    ? semesters.map((s) => s.getBoundingClientRect().left - box.left + 5)
    : tabs.map((t) => { const r = t.getBoundingClientRect(); return r.left - box.left + r.width / 2; });
  const landing = wide.matches ? semesters[0] : tabs[0];
  const end = landing.getBoundingClientRect().top - box.top + 1;

  const introEnd = document.querySelector(".intro").getBoundingClientRect().bottom - box.top;

  const width = small ? 6 : 10;
  const spacing = small ? 17 : 32;          // distance between pairs
  const swing = small ? 4.5 : 8;            // how far each pair twists
  const turn = small ? 22 : 34;             // length of half a twist
  const centre = box.width - (small ? 58 : Math.max(120, box.width * 0.13));
  const jacketEnd = small ? 74 : 190;
  const turns = small ? 2 : 4;
  const loose = jacketEnd + turn * turns;   // where the wires leave the twist

  let out = "";
  const tails = [];

  pairs.forEach((pair, p) => {
    const x = centre + (p - 1.5) * spacing;
    for (let i = -1; i < turns; i++) {
      const y0 = jacketEnd + i * turn;
      const side = i % 2 === 0 ? 1 : -1;
      const s = (from) => `M${x + from * swing} ${y0} C${x + from * swing} ${y0 + turn / 2} ${x - from * swing} ${y0 + turn / 2} ${x - from * swing} ${y0 + turn}`;
      const a = strand(s(-side), wires[pair[0]], width);
      const b = strand(s(side), wires[pair[1]], width);
      out += side > 0 ? a + b : b + a;
    }
    const last = (turns - 1) % 2 === 0 ? 1 : -1;
    tails.push([pair[0], x + last * swing], [pair[1], x - last * swing]);
  });

  // the longest runs go underneath
  tails.sort((a, b) => a[0] - b[0]).forEach(([n, x]) => {
    const tx = targets[n];
    // on a phone the wires hang straight beside the text, then spread below it
    const bend = small ? Math.max(loose, introEnd) : loose;
    const drop = end - bend;
    const d = `M${x} ${loose - 1} L${x} ${bend} C${x} ${bend + drop * (small ? 0.6 : 0.86)} ${tx} ${end - Math.min(drop * 0.5, 190)} ${tx} ${end}`;
    out += strand(d, wires[n], width);
  });

  const jw = spacing * 4 + (small ? 6 : 12);
  out += `<rect x="${centre - jw / 2}" y="-20" width="${jw}" height="${jacketEnd + 20}" rx="${small ? 5 : 9}" fill="#17233a"/>`;

  cable.setAttribute("width", box.width);
  cable.setAttribute("height", end);
  cable.setAttribute("viewBox", `0 0 ${box.width} ${end}`);
  cable.innerHTML = out;
}

/* ---------- 2. Course filters ---------- */

function clearFilter() {
  stage.classList.remove("filtering");
  document.querySelectorAll(".hit").forEach((c) => c.classList.remove("hit"));
  filters.forEach((b) => b.setAttribute("aria-pressed", "false"));
  result.textContent = "";
}

let current = 0;

function showSemester(index) {
  current = index;
  semesters.forEach((s, i) => s.classList.toggle("current", i === index));
  tabs.forEach((t, i) => t.setAttribute("aria-pressed", String(i === index)));
}

filters.forEach((button) => {
  button.addEventListener("click", () => {
    const wasOn = button.getAttribute("aria-pressed") === "true";
    clearFilter();
    if (wasOn) { showSemester(current); return; }
    tabs.forEach((t) => t.setAttribute("aria-pressed", "false"));

    const hits = [...document.querySelectorAll(`.sem li[data-area="${button.dataset.area}"]`)];
    hits.forEach((c) => c.classList.add("hit"));
    stage.classList.add("filtering");
    button.setAttribute("aria-pressed", "true");

    const credits = hits.reduce((sum, c) => sum + Number(c.dataset.ects), 0);
    const names = hits.map((c) => c.querySelector("span").textContent).join(", ");
    result.textContent = `${hits.length} courses, ${credits} ECTS: ${names}.`;
  });
});

tabs.forEach((tab, i) => tab.addEventListener("click", () => { clearFilter(); showSemester(i); }));

/* ---------- 3. Email ---------- */

const copy = document.querySelector("#copy");
copy.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(copy.dataset.email);
    copy.textContent = "Address copied";
  } catch {
    copy.textContent = "Select the address to copy it";
  }
  setTimeout(() => { copy.textContent = "Copy address"; }, 2500);
});

/* ---------- Start ---------- */

showSemester(0);
drawCable();
document.fonts.ready.then(drawCable);
new ResizeObserver(drawCable).observe(document.querySelector(".intro"));
window.addEventListener("resize", drawCable);
