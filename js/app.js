// Basic SPA navigation
const views = document.querySelectorAll('.view');
const navLinks = document.querySelectorAll('.nav-link');
const brandButtons = document.querySelectorAll('[data-target]');

function showView(id) {
  views.forEach(v => {
    if (v.id === id) {
      v.classList.add('active');
    } else {
      v.classList.remove('active');
    }
  });
  navLinks.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.target === id);
  });
  const hash = '#' + id;
  if (window.location.hash !== hash) {
    history.replaceState(null, '', hash);
  }
}

navLinks.forEach(btn => {
  btn.addEventListener('click', () => showView(btn.dataset.target));
});

brandButtons.forEach(btn => {
  btn.addEventListener('click', () => showView(btn.dataset.target));
});

// Load initial view based on hash
window.addEventListener('DOMContentLoaded', () => {
  const anchor = window.location.hash.replace('#', '');
  if (anchor && document.getElementById(anchor)) {
    showView(anchor);
  } else {
    showView('home-view');
  }
  initCharts();
  updateCharts();
  initSimulations();
  const yearEl = document.getElementById('footer-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
});

// ---------------- Charts ----------------
function initCharts() {}
function updateCharts() {}

// ---------------- Simulation ----------------
function initSimulations() {
  simulateHomeSnapshot();
  simulateSensorStatus();
  simulateCapacityAndRecommendation();
  simulateEmployeeView();
  simulateParking();
  simulateSensorMetrics();
  setInterval(() => {
    simulateHomeSnapshot();
    simulateSensorStatus();
    simulateCapacityAndRecommendation();
    simulateEmployeeView();
    simulateParking();
    simulateSensorMetrics();
  }, 6000);
}

function randBetween(min, max) {
  return Math.random() * (max - min) + min;
}

function simulateHomeSnapshot() {
  const waitEl = document.getElementById('home-current-wait');
  const lanesEl = document.getElementById('home-active-lanes');
  const throughputEl = document.getElementById('home-throughput');
  if (!waitEl) return;
  const wait = randBetween(4, 18);
  const lanes = Math.round(randBetween(3, 6));
  const throughput = Math.round(randBetween(110, 190));
  waitEl.textContent = `${wait.toFixed(1)} min`;
  lanesEl.textContent = `${lanes}`;
  throughputEl.textContent = `${throughput} / hr`;
}

function updateCharts() {}

// Sensor status + capacity
function simulateSensorStatus() {
  const sensors = [
    { id: 'Gate A', status: 'ok' },
    { id: 'Gate B', status: 'ok' },
    { id: 'Overflow', status: Math.random() < 0.2 ? 'warn' : 'ok' },
    { id: 'Lobby', status: Math.random() < 0.1 ? 'down' : 'ok' }
  ];
  const list = document.getElementById('sensor-status');
  if (!list) return;
  list.innerHTML = '';
  sensors.forEach(s => {
    const li = document.createElement('li');
    li.className = 'sensor-row';
    const label = document.createElement('div');
    label.className = 'sensor-label';
    const dot = document.createElement('span');
    dot.className = 'status-dot ' + s.status;
    const name = document.createElement('span');
    name.textContent = s.id;
    label.append(dot, name);
    const state = document.createElement('span');
    state.className = 'sensor-state';
    state.textContent = s.status === 'ok' ? 'Healthy' : s.status === 'warn' ? 'Latency' : 'Offline';
    li.append(label, state);
    list.appendChild(li);
  });
}

function setCapacity(id, labelId, value) {
  const bar = document.getElementById(id);
  const label = document.getElementById(labelId);
  if (!bar || !label) return;
  bar.style.width = `${value}%`;
  if (value > 85) {
    bar.style.background = 'linear-gradient(90deg,#f97316,#ef4444)';
  } else if (value > 65) {
    bar.style.background = 'linear-gradient(90deg,#facc15,#f97316)';
  } else {
    bar.style.background = 'linear-gradient(90deg,#22c55e,#0ea5e9)';
  }
  label.textContent = `${Math.round(value)}%`;
}

let opsCountdown = 15;
function simulateCapacityAndRecommendation() {
  const main = randBetween(55, 98);
  const pre = randBetween(30, 80);
  const priority = randBetween(40, 85);
  setCapacity('cap-main', 'cap-main-label', main);
  setCapacity('cap-pre', 'cap-pre-label', pre);
  setCapacity('cap-priority', 'cap-priority-label', priority);

  const textEl = document.getElementById('ops-recommendation');
  const timerEl = document.getElementById('ops-refresh-timer');
  if (!textEl || !timerEl) return;

  let message = 'Traffic stable—maintain current staffing.';
  if (main > 85) {
    message = 'Open TSA Lane 3 in 4 minutes and redirect overflow from Main Security.';
  } else if (pre > 75) {
    message = 'Temporarily reassign 1 agent from Priority to PreCheck for the next 20 minutes.';
  } else if (priority > 80) {
    message = 'Encourage premium passengers to use digital boarding gates to ease Priority queue.';
  }
  textEl.textContent = message;

  opsCountdown = 15;
  timerEl.textContent = opsCountdown.toString();
  clearInterval(simulateCapacityAndRecommendation._interval);
  simulateCapacityAndRecommendation._interval = setInterval(() => {
    opsCountdown -= 1;
    if (opsCountdown <= 0) {
      opsCountdown = 0;
      clearInterval(simulateCapacityAndRecommendation._interval);
    }
    timerEl.textContent = opsCountdown.toString();
  }, 1000);
}

// Employee view
function simulateEmployeeView() {
  const pressure = randBetween(15, 95);
  const pressureFill = document.getElementById('pressure-fill');
  if (pressureFill) {
    pressureFill.style.width = `${pressure}%`;
  }
  const instructionEl = document.getElementById('employee-instruction');
  const timerEl = document.getElementById('employee-timer');

  let instruction = 'Traffic flow light—maintain current staffing.';
  let windowText = 'next 15 min';
  if (pressure > 70) {
    instruction = 'Traffic flow heavy—open checkpoint C5 in 7 minutes and announce lane split.';
    windowText = 'next 10 min';
  } else if (pressure > 50) {
    instruction = 'Moderate build-up—prepare to open overflow rope line at checkpoint C3.';
    windowText = 'next 12 min';
  }
  if (instructionEl) instructionEl.textContent = instruction;
  if (timerEl) timerEl.textContent = windowText;

  const laneList = document.getElementById('lane-snapshot');
  if (!laneList) return;
  laneList.innerHTML = '';
  const lanes = [
    { name: 'Lane A1', wait: randBetween(6, 16) },
    { name: 'Lane A2', wait: randBetween(4, 14) },
    { name: 'Lane C5', wait: randBetween(3, 18) },
    { name: 'PreCheck', wait: randBetween(2, 9) }
  ];
  lanes.forEach(l => {
    const li = document.createElement('li');
    li.className = 'lane-row';
    const name = document.createElement('span');
    name.textContent = l.name;
    const meta = document.createElement('span');
    meta.className = 'lane-meta';
    meta.textContent = `${l.wait.toFixed(1)} min`;
    li.append(name, meta);
    laneList.appendChild(li);
  });
}

// Parking
let currentLot = 'A';

const lotFilter = document.getElementById('lot-filter');
if (lotFilter) {
  lotFilter.addEventListener('change', e => {
    currentLot = e.target.value;
    simulateParking();
  });
}

function simulateParking() {
  const map = document.getElementById('parking-map');
  if (!map) return;
  map.innerHTML = '';
  const totalSpots = 60;
  const occupiedRatio = currentLot === 'A'
    ? randBetween(0.6, 0.9)
    : currentLot === 'B'
    ? randBetween(0.3, 0.7)
    : randBetween(0.4, 0.8);

  const occupiedCount = Math.round(totalSpots * occupiedRatio);
  const availableIndices = [];
  for (let i = 0; i < totalSpots; i++) {
    const isOccupied = i < occupiedCount;
    const spot = document.createElement('div');
    spot.className = 'parking-spot ' + (isOccupied ? 'occupied' : 'available');
    map.appendChild(spot);
    if (!isOccupied) {
      availableIndices.push(spot);
    }
  }

  // Highlight a recommended spot
  const nearestEl = document.getElementById('nearest-spot');
  if (availableIndices.length && nearestEl) {
    const highlightSpot = availableIndices[Math.floor(Math.random() * availableIndices.length)];
    highlightSpot.classList.add('highlighted');
    const index = Array.from(map.children).indexOf(highlightSpot) + 1;
    nearestEl.textContent = `Spot ${index} in Lot ${currentLot} – 2 min walk to Student Center.`;
  } else if (nearestEl) {
    nearestEl.textContent = `Lot ${currentLot} currently full – directing to next nearest lot.`;
  }

  // Destinations occupancy
  const gymEl = document.getElementById('dest-gym');
  const libEl = document.getElementById('dest-library');
  const centerEl = document.getElementById('dest-center');
  if (gymEl) gymEl.textContent = `${Math.round(randBetween(55, 92))}% full`;
  if (libEl) libEl.textContent = `${Math.round(randBetween(40, 85))}% full`;
  if (centerEl) centerEl.textContent = `${Math.round(randBetween(60, 96))}% full`;
}

// Sensor metrics
function simulateSensorMetrics() {
  const peopleEl = document.getElementById('sensor-people');
  const dwellEl = document.getElementById('sensor-dwell');
  const refreshEl = document.getElementById('sensor-refresh');
  if (!peopleEl) return;
  const people = Math.round(randBetween(24, 72));
  const dwell = randBetween(3, 9);
  peopleEl.textContent = `${people} people`;
  dwellEl.textContent = `${dwell.toFixed(1)} min`;
  refreshEl.textContent = 'Every 3 seconds (simulated)';
}
