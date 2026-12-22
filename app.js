
const DATABASE_URL = "./KING_OF_MOTOGP_Moto3_2027_RiderDatabase_v0.3-alpha.json";
const SAVE_KEY = "kom-career-v01";

const PLAYER = {
  id: "ciko-garcia",
  name: "Ciko Garcia",
  team: "Apex Racing Junior",
  points: 0,
  wins: 0,
  podiums: 0,
  reputation: 50
};

let riders = [];
let state = {
  points: 0,
  wins: 0,
  podiums: 0,
  reputation: 50,
  raced: 0,
  rivalPoints: {}
};

const $ = (id) => document.getElementById(id);

async function loadDatabase() {
  const status = $("raceStatus");

  try {
    const response = await fetch(DATABASE_URL);
    if (!response.ok) throw new Error("HTTP " + response.status);

    const database = await response.json();
    if (!Array.isArray(database.riders)) {
      throw new Error("Format database tidak valid");
    }

    riders = database.riders;
    riders.forEach(rider => {
      if (state.rivalPoints[rider.id] === undefined) {
        state.rivalPoints[rider.id] = 0;
      }
    });

    renderRivals();
    renderStandings();

    if (status) {
      status.textContent =
        `Database berhasil dimuat: ${riders.length} pembalap Moto3.`;
    }

    const raceButton = $("startRace");
    if (raceButton) raceButton.disabled = false;
  } catch (error) {
    console.error("Database error:", error);

    if (status) {
      status.textContent =
        "Database gagal dimuat. Periksa nama file JSON dan lokasinya.";
    }

    const raceButton = $("startRace");
    if (raceButton) raceButton.disabled = true;
  }
}

function loadGame() {
  try {
    const saved = localStorage.getItem(SAVE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      state = { ...state, ...parsed };
      if (!state.rivalPoints) state.rivalPoints = {};
    }
  } catch (error) {
    console.error("Save error:", error);
  }
}

function renderStats() {
  if ($("homePoints")) $("homePoints").textContent = state.points;
  if ($("homeWins")) $("homeWins").textContent = state.wins;
  if ($("homePodiums")) $("homePodiums").textContent = state.podiums;
  if ($("reputation")) $("reputation").textContent = state.reputation;
}

function renderRivals() {
  const list = $("rivalList");
  if (!list) return;

  list.innerHTML = "";

  riders.forEach(rider => {
    const item = document.createElement("div");
    item.className = "rival-item";

    const name = document.createElement("strong");
    name.textContent = rider.name || "Unknown Rider";

    const team = document.createElement("span");
    team.textContent = rider.team || "Unknown Team";

    item.append(name, team);
    list.appendChild(item);
  });
}

function renderStandings() {
  const body = $("standingsBody");
  if (!body) return;

  const standings = [
    {
      name: PLAYER.name,
      team: PLAYER.team,
      points: state.points
    },
    ...riders.map(rider => ({
      name: rider.name || "Unknown Rider",
      team: rider.team || "Unknown Team",
      points: state.rivalPoints[rider.id] || 0
    }))
  ];

  standings.sort((a, b) => b.points - a.points);
  body.innerHTML = "";

  standings.forEach((rider, index) => {
    const row = document.createElement("tr");

    [index + 1, rider.name, rider.team, rider.points].forEach(value => {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.appendChild(cell);
    });

    body.appendChild(row);
  });
}

function saveGame() {
  localStorage.setItem(SAVE_KEY, JSON.stringify(state));

  const message = $("saveMessage");
  if (message) message.textContent = "Game berhasil disimpan.";
}

function resetGame() {
  if (!confirm("Reset seluruh progress karier?")) return;

  state = {
    points: 0,
    wins: 0,
    podiums: 0,
    reputation: 50,
    raced: 0,
    rivalPoints: {}
  };

  riders.forEach(rider => {
    state.rivalPoints[rider.id] = 0;
  });

  localStorage.removeItem(SAVE_KEY);
  renderStats();
  renderStandings();

  const message = $("saveMessage");
  if (message) message.textContent = "Progress telah di-reset.";
}

function runRace() {
  if (!riders.length) {
    alert("Database pembalap belum tersedia.");
    return;
  }

  const competitors = [
    { id: PLAYER.id, name: PLAYER.name, player: true },
    ...riders.map(rider => ({
      id: rider.id,
      name: rider.name,
      player: false
    }))
  ];

  const results = competitors.map(rider => ({
    ...rider,
    performance: Math.random() * 100
  }));

  results.sort((a, b) => b.performance - a.performance);

  const pointsTable = [
    25, 20, 16, 13, 11, 10, 9, 8, 7, 6,
    5, 4, 3, 2, 1
  ];

  const playerPosition = results.findIndex(r => r.player);
  const earnedPoints = pointsTable[playerPosition] || 0;

  state.points += earnedPoints;
  state.raced++;

  if (playerPosition === 0) state.wins++;
  if (playerPosition < 3) state.podiums++;

  state.reputation = Math.min(
    100,
    Math.max(0, state.reputation + (playerPosition < 5 ? 2 : -1))
  );

  results.forEach((rider, index) => {
    if (!rider.player) {
      state.rivalPoints[rider.id] =
        (state.rivalPoints[rider.id] || 0) +
        (pointsTable[index] || 0);
    }
  });

  const status = $("raceStatus");
  if (status) {
    status.textContent =
      `Race selesai! Ciko Garcia finis P${playerPosition + 1} dan mendapat ${earnedPoints} poin.`;
  }

  const timing = $("liveTiming");
  if (timing) {
    timing.innerHTML = "";
    results.slice(0, 10).forEach((rider, index) => {
      const line = document.createElement("div");
      line.textContent = `P${index + 1} — ${rider.name}`;
      timing.appendChild(line);
    });
  }

  const log = $("raceLog");
  if (log) {
    const entry = document.createElement("p");
    entry.textContent =
      `Race ${state.raced}: Ciko finis P${playerPosition + 1} (+${earnedPoints} poin).`;
    log.prepend(entry);
  }

  renderStats();
  renderStandings();
  saveGame();
}

document.addEventListener("DOMContentLoaded", () => {
  loadGame();

  const raceButton = $("startRace");
  if (raceButton) {
    raceButton.disabled = true;
    raceButton.addEventListener("click", runRace);
  }

  if ($("saveGame")) {
    $("saveGame").addEventListener("click", saveGame);
  }

  if ($("resetGame")) {
    $("resetGame").addEventListener("click", resetGame);
  }

    renderStats();
  loadDatabase();

  // Navigasi antar halaman
  document.querySelectorAll(".bottom-btn[data-page]").forEach(button => {
    button.addEventListener("click", () => {
      const page = button.dataset.page;

      document.querySelectorAll(".page").forEach(section => {
        section.classList.toggle(
          "active",
          section.id === `page-${page}`
        );
      });

      document.querySelectorAll(".bottom-btn").forEach(navButton => {
        navButton.classList.toggle("active", navButton === button);
      });
    });
  });
});
