// --- Roster (Kidd = only female) ---
const ROSTER = [
  { name: "Kidd", img: "images/kidd.png", gender: "F" },
  { name: "Neal", img: "images/neal.png", gender: "M" },
  { name: "Smith", img: "images/smith.png", gender: "M" },
  { name: "Wright", img: "images/wright.png", gender: "M" },
  { name: "Meeks", img: "images/meeks.png", gender: "M" },
  { name: "Shrew", img: "images/shrew.png", gender: "M" },
  { name: "Shinn", img: "images/shinn.png", gender: "M" },
  { name: "Daughtry", img: "images/daughtry.png", gender: "M" },
  { name: "BB", img: "images/bb.png", gender: "M" },
  { name: "LB", img: "images/lb.png", gender: "M" },
];

// Weapons + causes (dark & gory)
const WEAPONS = [
  "spiked bat", "rusty axe", "machete", "chain & hook", "sawblade", "rebar spear",
  "molotov", "crossbow", "steel pipe", "sledgehammer", "sharpened shovel"
];
const CAUSES = [
  "split them open like old canvas",
  "snapped their neck with a single twist",
  "left them bleeding in the dust",
  "impaled them clean through",
  "crushed their ribs—no breath left to beg",
  "set them ablaze and watched the glow",
  "tore them apart in a feral rage",
  "silenced them with a blade to the throat",
  "ended it with a brutal headshot",
  "caved their skull in—nothing left but red"
];

const state = {
  running: false,
  speed: "normal", // normal | fast
  alive: [],
  dead: [],        // array of {name, cause}
  timer: null
};

// DOM
const arena = document.getElementById("arena");
const logEl = document.getElementById("log");
const standingsEl = document.getElementById("standings");
const startBtn = document.getElementById("startBtn");
const speedBtn = document.getElementById("speedBtn");
const resetBtn = document.getElementById("resetBtn");
const leaderboard = document.getElementById("leaderboard");
const rankList = document.getElementById("rankList");
const crown = document.getElementById("crown");
const flash = document.getElementById("flash");

// Build grid
function buildArena() {
  arena.innerHTML = "";
  ROSTER.forEach(f => {
    const card = document.createElement("div");
    card.className = "card alive";
    card.dataset.name = f.name;

    const portrait = document.createElement("div");
    portrait.className = "portrait";
    // Try loading image; if it errors, fallback to nameplate
    const img = new Image();
    img.onload = () => { portrait.style.backgroundImage = `url('${f.img}')`; };
    img.onerror = () => {
      portrait.classList.add("fallback");
      portrait.textContent = `${f.name}`;
    };
    img.src = f.img;

    const blood = document.createElement("div");
    blood.className = "blood";

    const strip = document.createElement("div");
    strip.className = "strip";
    strip.innerHTML = `<span class="badge">${f.gender}</span><span class="name">${f.name}</span>`;

    card.appendChild(portrait);
    card.appendChild(blood);
    card.appendChild(strip);
    arena.appendChild(card);
  });
}

// Logging
function addLog(line) {
  const div = document.createElement("div");
  div.className = "log-entry";
  div.textContent = line;
  logEl.appendChild(div);
  logEl.scrollTop = logEl.scrollHeight;
}

// Standings (live)
function renderStandings(final = false) {
  standingsEl.innerHTML = "";
  // order: alive (first), then dead reversed = 1st..10th feel during final
  const order = [...state.alive, ...state.dead.map(d => d.name).reverse()];
  order.forEach((name, i) => {
    const row = document.createElement("div");
    row.className = "rank";
    if (final && i === 0) row.classList.add("winner");
    row.textContent = `${i + 1}. ${name}`;
    standingsEl.appendChild(row);
  });
}

// Start simulation
function start() {
  if (state.running) return;
  state.running = true;
  state.alive = ROSTER.map(f => f.name);
  state.dead = [];
  logEl.innerHTML = "";
  standingsEl.innerHTML = "";
  leaderboard.classList.add("hidden");
  crown.classList.add("hidden");
  buildArena();
  step();
}

function step() {
  const delay = state.speed === "fast" ? 650 : 1500;

  if (state.alive.length <= 1) {
    const winner = state.alive[0];
    showWinner(winner);
    return;
  }

  const victim = pick(state.alive);
  let killer;
  do { killer = pick(state.alive); } while (killer === victim);
  const weapon = pick(WEAPONS);
  const causeTxt = pick(CAUSES);

  addLog(`${killer} eliminated ${victim} with a ${weapon} — ${victim} ${causeTxt}.`);

  // mark victim dead visually
  const card = document.querySelector(`.card[data-name="${victim}"]`);
  if (card) {
    card.classList.remove("alive");
    card.classList.add("dead");
  }

  // update state
  state.alive = state.alive.filter(n => n !== victim);
  state.dead.push({ name: victim, cause: `${killer} · ${weapon} · ${causeTxt}` });

  renderStandings();

  state.timer = setTimeout(step, delay);
}

function showWinner(winner) {
  // flash & crown
  flash.classList.remove("hidden");
  flash.classList.add("fade");
  setTimeout(() => flash.classList.add("hidden"), 280);

  // place crown over winner card
  const card = document.querySelector(`.card[data-name="${winner}"]`);
  if (card) {
    const r = card.getBoundingClientRect();
    crown.style.left = `${r.left + r.width / 2 - 32}px`;
    crown.style.top = `${r.top - 6}px`;
    crown.classList.remove("hidden");
    crown.classList.add("pulse");
  }

  // Build final 1→10 standings (winner first, then reverse of eliminations)
  const ranks = [winner, ...state.dead.map(d => d.name).reverse()];
  rankList.innerHTML = "";
  ranks.forEach((n, i) => {
    const li = document.createElement("li");
    if (i === 0) li.textContent = `1. ${n} — The Bloody Crown`;
    else {
      const cause = state.dead.find(d => d.name === n)?.cause || "Fate unknown";
      li.textContent = `${i + 1}. ${n} — ${cause}`;
    }
    rankList.appendChild(li);
  });

  leaderboard.classList.remove("hidden");
  renderStandings(true);
  state.running = false;
}

// Utilities
function pick(arr){ return arr[Math.floor(Math.random()*arr.length)]; }

// Controls
document.getElementById("startBtn").addEventListener("click", start);
document.getElementById("resetBtn").addEventListener("click", () => {
  clearTimeout(state.timer);
  state.running = false;
  logEl.innerHTML = "";
  standingsEl.innerHTML = "";
  crown.classList.add("hidden");
  leaderboard.classList.add("hidden");
  buildArena();
});
document.getElementById("speedBtn").addEventListener("click", (e) => {
  state.speed = state.speed === "normal" ? "fast" : "normal";
  e.target.dataset.speed = state.speed;
  e.target.textContent = `Speed: ${state.speed === "normal" ? "Normal" : "Fast"}`;
});

// init
buildArena();
