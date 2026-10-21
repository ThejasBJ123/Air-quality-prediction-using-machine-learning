/**
 * Hassan District Air Quality Prediction & Monitoring Platform
 * Full-Stack Client Controller with Chart.js & Leaflet Integrations
 */

// Global State
let hassanMap = null;
let stationMarkers = [];
let forecastChartInstance = null;
let featureChartInstance = null;
let categoryChartInstance = null;
let simulatorChartInstance = null;

let currentDatasetOffset = 0;
const DATASET_LIMIT = 15;
let totalDatasetRecords = 0;

// Category Color Helper
const CATEGORY_COLORS = {
  'Good': '#10b981',
  'Satisfactory': '#84cc16',
  'Moderate': '#f59e0b',
  'Poor': '#f97316',
  'Very Poor': '#ef4444',
  'Severe': '#b91c1c'
};

document.addEventListener("DOMContentLoaded", () => {
  initApp();
});

async function initApp() {
  await loadLiveDistrictSummary();
  await triggerInitialPrediction();
  initHassanMap();
  loadStationGrid();
  loadForecastData();
  loadModelBenchmarks();
  loadDatasetPage(0);
  initSimulator();
}

/**
 * Tab Navigation Controller
 */
function switchTab(tabId, buttonElement) {
  document.querySelectorAll('.tab-pane').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.nav-tab').forEach(el => el.classList.remove('active'));

  const targetPane = document.getElementById(tabId);
  if (targetPane) targetPane.classList.add('active');

  // Activate matching tab button
  if (buttonElement) {
    buttonElement.classList.add('active');
  } else {
    const matchingBtn = document.querySelector(`.nav-tab[onclick*="${tabId}"]`);
    if (matchingBtn) matchingBtn.classList.add('active');
  }

  // Handle map invalidation and centering when opening map tab
  if (tabId === 'map-tab') {
    setTimeout(() => {
      if (!hassanMap) {
        initHassanMap();
      } else {
        hassanMap.invalidateSize();
      }
      if (stationMarkers.length === 0) {
        renderStationGrid(allStationsData);
      }
    }, 100);
    setTimeout(() => {
      if (hassanMap) hassanMap.invalidateSize();
    }, 300);
  }

  // Handle chart rendering and resizing when opening models tab
  if (tabId === 'models-tab') {
    setTimeout(() => {
      renderModelCharts();
    }, 80);
  }
}

/**
 * Fetch initial live overview from Hassan API
 */
async function loadLiveDistrictSummary() {
  try {
    const res = await fetch('/api/live-hassan?taluk=hassan_city');
    const json = await res.json();
    if (json.success && json.data) {
      const d = json.data;
      const statusText = d.is_live ? "Live Satellite Telemetry" : "District Baseline";
      document.getElementById('topWeatherBanner').textContent = 
        `${d.temperature_c}°C • ${d.humidity_pct}% Hum • ${d.wind_speed_kmh} km/h (${statusText})`;
    }
  } catch (err) {
    console.warn("Failed fetching live district summary:", err);
    document.getElementById('topWeatherBanner').textContent = "24.5°C • 68% Hum • 8.5 km/h";
  }
}

/**
 * Trigger initial default prediction
 */
async function triggerInitialPrediction() {
  const form = document.getElementById('predictionForm');
  if (form) {
    const event = new Event('submit', { cancelable: true });
    form.dispatchEvent(event);
  }
}

/**
 * Apply 1-Click friendly presets for easy testing
 */
function applyPreset(presetType) {
  if (presetType === 'sakleshpur_clean') {
    document.getElementById('stationSelect').value = 'sakleshpur';
    document.getElementById('pm2_5').value = 14.0;
    document.getElementById('pm10').value = 26.0;
    document.getElementById('no2').value = 10.0;
    document.getElementById('so2').value = 5.0;
    document.getElementById('co').value = 0.40;
    document.getElementById('o3').value = 25.0;
    document.getElementById('nh3').value = 10.0;
    document.getElementById('temperature_c').value = 21.5;
    document.getElementById('humidity_pct').value = 85.0;
    document.getElementById('wind_speed_kmh').value = 12.0;
    document.getElementById('rainfall_mm').value = 15.0;
    document.getElementById('traffic_index').value = 20;
    document.getElementById('industrial_index').value = 10;
  } else if (presetType === 'bm_road_traffic') {
    document.getElementById('stationSelect').value = 'hassan_city';
    document.getElementById('pm2_5').value = 52.0;
    document.getElementById('pm10').value = 95.0;
    document.getElementById('no2').value = 46.0;
    document.getElementById('so2').value = 18.0;
    document.getElementById('co').value = 2.10;
    document.getElementById('o3').value = 45.0;
    document.getElementById('nh3').value = 22.0;
    document.getElementById('temperature_c').value = 26.5;
    document.getElementById('humidity_pct').value = 55.0;
    document.getElementById('wind_speed_kmh').value = 6.0;
    document.getElementById('rainfall_mm').value = 0.0;
    document.getElementById('traffic_index').value = 95;
    document.getElementById('industrial_index').value = 35;
  } else if (presetType === 'kiadb_industry') {
    document.getElementById('stationSelect').value = 'kiadb';
    document.getElementById('pm2_5').value = 85.0;
    document.getElementById('pm10').value = 165.0;
    document.getElementById('no2').value = 55.0;
    document.getElementById('so2').value = 52.0;
    document.getElementById('co').value = 1.80;
    document.getElementById('o3').value = 40.0;
    document.getElementById('nh3').value = 28.0;
    document.getElementById('temperature_c').value = 28.0;
    document.getElementById('humidity_pct').value = 50.0;
    document.getElementById('wind_speed_kmh').value = 5.0;
    document.getElementById('rainfall_mm').value = 0.0;
    document.getElementById('traffic_index').value = 75;
    document.getElementById('industrial_index').value = 95;
  } else if (presetType === 'monsoon_rain') {
    document.getElementById('stationSelect').value = 'sakleshpur';
    document.getElementById('pm2_5').value = 11.0;
    document.getElementById('pm10').value = 20.0;
    document.getElementById('no2').value = 8.0;
    document.getElementById('so2').value = 4.0;
    document.getElementById('co').value = 0.30;
    document.getElementById('o3').value = 18.0;
    document.getElementById('nh3').value = 8.0;
    document.getElementById('temperature_c').value = 20.0;
    document.getElementById('humidity_pct').value = 95.0;
    document.getElementById('wind_speed_kmh').value = 16.0;
    document.getElementById('rainfall_mm').value = 42.0;
    document.getElementById('traffic_index').value = 30;
    document.getElementById('industrial_index').value = 20;
  }
  handlePrediction();
}

/**
 * Handle Prediction Form Submission
 */
async function handlePrediction(e) {
  if (e) e.preventDefault();

  const payload = {
    station_name: document.getElementById('stationSelect').options[document.getElementById('stationSelect').selectedIndex].text,
    pm2_5: parseFloat(document.getElementById('pm2_5').value) || 35.0,
    pm10: parseFloat(document.getElementById('pm10').value) || 70.0,
    no2: parseFloat(document.getElementById('no2').value) || 25.0,
    so2: parseFloat(document.getElementById('so2').value) || 12.0,
    co: parseFloat(document.getElementById('co').value) || 1.1,
    o3: parseFloat(document.getElementById('o3').value) || 30.0,
    nh3: parseFloat(document.getElementById('nh3').value) || 18.0,
    temperature_c: parseFloat(document.getElementById('temperature_c').value) || 24.5,
    humidity_pct: parseFloat(document.getElementById('humidity_pct').value) || 68.0,
    wind_speed_kmh: parseFloat(document.getElementById('wind_speed_kmh').value) || 8.5,
    rainfall_mm: parseFloat(document.getElementById('rainfall_mm').value) || 0.0,
    traffic_index: parseFloat(document.getElementById('traffic_index').value) || 60,
    industrial_index: parseFloat(document.getElementById('industrial_index').value) || 45
  };

  try {
    const res = await fetch('/api/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    if (data.success) {
      renderPredictionResults(data);
    }
  } catch (err) {
    console.warn("Backend not reachable (running in static / GitHub Pages mode). Using client-side CPCB engine:", err);
    const clientResult = computeClientSideAqi(payload);
    renderPredictionResults(clientResult);
  }
}

/**
 * Client-Side CPCB Indian NAQI Sub-Index Calculator (for Static GitHub Pages Mode)
 */
function computeClientSideAqi(p) {
  function calcSub(val, bp) {
    if (val === undefined || val === null || isNaN(val)) return 0;
    for (const b of bp) {
      if (val >= b.clo && val <= b.chi) {
        return Math.round(((b.ihi - b.ilo) / (b.chi - b.clo)) * (val - b.clo) + b.ilo);
      }
    }
    const last = bp[bp.length - 1];
    return val > last.chi ? last.ihi : 0;
  }

  const bpPM25 = [
    {clo:0, chi:30, ilo:0, ihi:50}, {clo:30, chi:60, ilo:51, ihi:100},
    {clo:60, chi:90, ilo:101, ihi:200}, {clo:90, chi:120, ilo:201, ihi:300},
    {clo:120, chi:250, ilo:301, ihi:400}, {clo:250, chi:500, ilo:401, ihi:500}
  ];
  const bpPM10 = [
    {clo:0, chi:50, ilo:0, ihi:50}, {clo:50, chi:100, ilo:51, ihi:100},
    {clo:100, chi:250, ilo:101, ihi:200}, {clo:250, chi:350, ilo:201, ihi:300},
    {clo:350, chi:430, ilo:301, ihi:400}, {clo:430, chi:600, ilo:401, ihi:500}
  ];
  const bpNO2 = [
    {clo:0, chi:40, ilo:0, ihi:50}, {clo:40, chi:80, ilo:51, ihi:100},
    {clo:80, chi:180, ilo:101, ihi:200}, {clo:180, chi:280, ilo:201, ihi:300},
    {clo:280, chi:400, ilo:301, ihi:400}, {clo:400, chi:500, ilo:401, ihi:500}
  ];
  const bpSO2 = [
    {clo:0, chi:40, ilo:0, ihi:50}, {clo:40, chi:80, ilo:51, ihi:100},
    {clo:80, chi:380, ilo:101, ihi:200}, {clo:380, chi:800, ilo:201, ihi:300},
    {clo:800, chi:1600, ilo:301, ihi:400}, {clo:1600, chi:2000, ilo:401, ihi:500}
  ];
  const bpCO = [
    {clo:0, chi:1.0, ilo:0, ihi:50}, {clo:1.0, chi:2.0, ilo:51, ihi:100},
    {clo:2.0, chi:10.0, ilo:101, ihi:200}, {clo:10.0, chi:17.0, ilo:201, ihi:300},
    {clo:17.0, chi:34.0, ilo:301, ihi:400}, {clo:34.0, chi:50.0, ilo:401, ihi:500}
  ];
  const bpO3 = [
    {clo:0, chi:50, ilo:0, ihi:50}, {clo:50, chi:100, ilo:51, ihi:100},
    {clo:100, chi:168, ilo:101, ihi:200}, {clo:168, chi:208, ilo:201, ihi:300},
    {clo:208, chi:748, ilo:301, ihi:400}, {clo:748, chi:1000, ilo:401, ihi:500}
  ];
  const bpNH3 = [
    {clo:0, chi:200, ilo:0, ihi:50}, {clo:200, chi:400, ilo:51, ihi:100},
    {clo:400, chi:800, ilo:101, ihi:200}, {clo:800, chi:1200, ilo:201, ihi:300},
    {clo:1200, chi:1800, ilo:301, ihi:400}, {clo:1800, chi:2400, ilo:401, ihi:500}
  ];

  const sub = {
    pm2_5: calcSub(p.pm2_5, bpPM25),
    pm10: calcSub(p.pm10, bpPM10),
    no2: calcSub(p.no2, bpNO2),
    so2: calcSub(p.so2, bpSO2),
    co: calcSub(p.co, bpCO),
    o3: calcSub(p.o3, bpO3),
    nh3: calcSub(p.nh3, bpNH3)
  };

  let maxKey = 'pm2_5';
  let maxVal = 0;
  for (const [k, v] of Object.entries(sub)) {
    if (v > maxVal) {
      maxVal = v;
      maxKey = k;
    }
  }

  const aqi = maxVal || 50;
  let category = 'Good';
  let category_kannada = 'ಉತ್ತಮ';
  let color = '#10b981';
  let lightColor = 'rgba(16, 185, 129, 0.15)';
  let advisory = 'Clean, fresh air! Perfect for morning walks in Hassan parks and outdoor farming.';
  let impact = 'Minimal impact. Air quality is considered healthy and fresh.';

  if (aqi <= 50) {
    category = 'Good'; category_kannada = 'ಉತ್ತಮ'; color = '#10b981'; lightColor = 'rgba(16, 185, 129, 0.15)';
    advisory = 'Clean air! Great for walking, cycling, and outdoor activities.';
    impact = 'Air quality is considered healthy for everyone.';
  } else if (aqi <= 100) {
    category = 'Satisfactory'; category_kannada = 'ತೃಪ್ತಿದಾಯಕ'; color = '#84cc16'; lightColor = 'rgba(132, 204, 22, 0.15)';
    advisory = 'Acceptable air. Sensitive individuals should take normal precautions.';
    impact = 'Minor breathing discomfort for sensitive individuals.';
  } else if (aqi <= 200) {
    category = 'Moderate'; category_kannada = 'ಮಧ್ಯಮ'; color = '#f59e0b'; lightColor = 'rgba(245, 158, 11, 0.15)';
    advisory = 'Limit heavy outdoor exertion near busy Hassan junctions during peak hours.';
    impact = 'Breathing discomfort to people with lung disease, asthma, and heart conditions.';
  } else if (aqi <= 300) {
    category = 'Poor'; category_kannada = 'ಕಳಪೆ'; color = '#f97316'; lightColor = 'rgba(249, 115, 22, 0.15)';
    advisory = 'Wear N95 masks when walking outside and keep windows closed.';
    impact = 'Breathing discomfort to most people on prolonged exposure.';
  } else if (aqi <= 400) {
    category = 'Very Poor'; category_kannada = 'ಬಹಳ ಕಳಪೆ'; color = '#ef4444'; lightColor = 'rgba(239, 68, 68, 0.15)';
    advisory = 'Stay indoors. Avoid outdoor exercise and use air purifiers.';
    impact = 'Respiratory illness on prolonged exposure.';
  } else {
    category = 'Severe'; category_kannada = 'ತೀವ್ರ'; color = '#b91c1c'; lightColor = 'rgba(185, 28, 28, 0.15)';
    advisory = 'Emergency advisory: Stay indoors. Severe pollution hazard.';
    impact = 'Affects healthy people and seriously impacts those with existing diseases.';
  }

  return {
    success: true,
    predicted_aqi: aqi,
    cpcb_formula_aqi: aqi,
    difference: 0,
    category: category,
    category_kannada: category_kannada,
    prominent_pollutant: maxKey.toUpperCase(),
    model_used: "CPCB NAQI Standard (Client Engine)",
    color: color,
    light_color: lightColor,
    health_impact: impact,
    advisory: advisory,
    sub_indices: sub
  };
}

/**
 * Update UI with Prediction Output
 */
function renderPredictionResults(data) {
  const color = data.color || '#10b981';
  const lightColor = data.light_color || 'rgba(16, 185, 129, 0.15)';

  // Update Dynamic Theme Colors
  document.documentElement.style.setProperty('--dynamic-color', color);
  document.documentElement.style.setProperty('--dynamic-light', lightColor);
  document.documentElement.style.setProperty('--dynamic-glow', `${color}55`);

  // Main AQI Numbers
  document.getElementById('displayAqiValue').textContent = data.predicted_aqi;
  document.getElementById('displayCategoryBadge').innerHTML = `
    <i class="fa-solid fa-shield-halved"></i> ${data.category}
  `;
  document.getElementById('displayCategoryBadge').style.borderColor = color;
  document.getElementById('displayCategoryBadge').style.color = color;
  document.getElementById('displayCategoryBadge').style.background = lightColor;

  document.getElementById('displayKannada').textContent = data.category_kannada;
  document.getElementById('displayProminent').textContent = data.prominent_pollutant;
  document.getElementById('displayModelName').textContent = `Predicted by: ${data.model_used}`;

  // Comparison Strip
  document.getElementById('compMlVal').textContent = data.predicted_aqi;
  document.getElementById('compCpcbVal').textContent = data.cpcb_formula_aqi;
  const diffSign = data.difference > 0 ? `+${data.difference}` : `${data.difference}`;
  document.getElementById('compDiffVal').textContent = diffSign;

  // Health Advisory
  document.getElementById('displayImpact').textContent = data.health_impact;
  document.getElementById('displayAdvisory').textContent = data.advisory;

  // Pollutant Sub-index Bars
  renderSubIndexBars(data.sub_indices);
}

/**
 * Render individual pollutant progress bars
 */
function renderSubIndexBars(subIndices) {
  const container = document.getElementById('pollutantBarsContainer');
  if (!container || !subIndices) return;

  const names = {
    'pm2_5': 'PM2.5 (Fine Particles)',
    'pm10': 'PM10 (Coarse Dust)',
    'no2': 'NO₂ (Nitrogen Dioxide)',
    'so2': 'SO₂ (Sulphur Dioxide)',
    'co': 'CO (Carbon Monoxide)',
    'o3': 'Ozone (O₃)',
    'nh3': 'NH₃ (Ammonia)'
  };

  let html = '';
  for (const [pol, val] of Object.entries(subIndices)) {
    const label = names[pol] || pol.toUpperCase();
    const pct = Math.min(100, Math.round((val / 300) * 100));
    
    let barColor = '#10b981';
    if (val > 250) barColor = '#ef4444';
    else if (val > 150) barColor = '#f97316';
    else if (val > 100) barColor = '#f59e0b';
    else if (val > 50) barColor = '#84cc16';

    html += `
      <div class="pol-bar-item">
        <div class="pol-bar-header">
          <span>${label}</span>
          <span style="font-weight: 700; color: ${barColor};">Sub-Index: ${val}</span>
        </div>
        <div class="pol-progress-bg">
          <div class="pol-progress-fill" style="width: ${pct}%; background: ${barColor};"></div>
        </div>
      </div>
    `;
  }
  container.innerHTML = html;
}

/**
 * Fetch Live Data for the Current Selected Station and auto-fill inputs
 */
async function fetchLiveForForm() {
  const talukKey = document.getElementById('stationSelect').value;
  try {
    const res = await fetch(`/api/live-hassan?taluk=${talukKey}`);
    const json = await res.json();
    if (json.success && json.data) {
      const d = json.data;
      document.getElementById('pm2_5').value = d.pm2_5;
      document.getElementById('pm10').value = d.pm10;
      document.getElementById('no2').value = d.no2;
      document.getElementById('so2').value = d.so2;
      document.getElementById('co').value = d.co;
      document.getElementById('o3').value = d.o3;
      document.getElementById('nh3').value = d.nh3;
      document.getElementById('temperature_c').value = d.temperature_c;
      document.getElementById('humidity_pct').value = d.humidity_pct;
      document.getElementById('wind_speed_kmh').value = d.wind_speed_kmh;
      document.getElementById('rainfall_mm').value = d.rainfall_mm;
      document.getElementById('traffic_index').value = Math.round(d.traffic_index);
      document.getElementById('industrial_index').value = Math.round(d.industrial_index);

      // Automatically rerun prediction
      await handlePrediction();
      
      const statusMsg = d.is_live ? "Live Hassan sensor readings retrieved!" : "Typical Hassan district baseline applied.";
      alert(`Success: ${statusMsg}`);
    }
  } catch (err) {
    alert("Could not retrieve live station telemetry. Check network connection.");
  }
}

function onStationChanged() {
  fetchLiveForForm();
}

// Default initial station dataset to render instantly
const DEFAULT_HASSAN_STATIONS = [
  { key: "kiadb", name: "KIADB Industrial Area, Hassan", type: "Industrial Hub", lat: 13.0381, lon: 76.1245, aqi: 125, category: "Moderate", color: "#f59e0b", weather: { temperature_c: 24.5, humidity_pct: 65, wind_speed_kmh: 8.5 }, pollutants: { pm2_5: 48, pm10: 85 } },
  { key: "hassan_city", name: "City Center (BM Road / Bus Stand)", type: "Urban / Commercial", lat: 13.0068, lon: 76.0968, aqi: 88, category: "Satisfactory", color: "#84cc16", weather: { temperature_c: 24.2, humidity_pct: 68, wind_speed_kmh: 9.0 }, pollutants: { pm2_5: 38, pm10: 72 } },
  { key: "sakleshpur", name: "Sakleshpur Eco-Zone (Western Ghats)", type: "Western Ghats / Malnad", lat: 12.9436, lon: 75.7876, aqi: 35, category: "Good", color: "#10b981", weather: { temperature_c: 21.8, humidity_pct: 82, wind_speed_kmh: 11.2 }, pollutants: { pm2_5: 14, pm10: 28 } },
  { key: "channarayapatna", name: "Channarayapatna Highway Corridor (NH-75)", type: "Highway / Agri-Hub", lat: 12.9066, lon: 76.3920, aqi: 105, category: "Moderate", color: "#f59e0b", weather: { temperature_c: 25.1, humidity_pct: 64, wind_speed_kmh: 8.8 }, pollutants: { pm2_5: 44, pm10: 80 } },
  { key: "arsikere", name: "Arsikere Junction & Copra Market", type: "Railway Junction / Copra", lat: 13.3134, lon: 76.2570, aqi: 82, category: "Satisfactory", color: "#84cc16", weather: { temperature_c: 26.0, humidity_pct: 58, wind_speed_kmh: 7.5 }, pollutants: { pm2_5: 35, pm10: 68 } },
  { key: "belur", name: "Belur Temple Heritage Zone", type: "Tourism / Heritage", lat: 13.1623, lon: 75.8596, aqi: 48, category: "Good", color: "#10b981", weather: { temperature_c: 23.5, humidity_pct: 70, wind_speed_kmh: 8.2 }, pollutants: { pm2_5: 22, pm10: 42 } },
  { key: "holenarasipura", name: "Holenarasipura Hemavathi Basin", type: "Riverine / Agricultural", lat: 12.7885, lon: 76.2442, aqi: 58, category: "Satisfactory", color: "#84cc16", weather: { temperature_c: 24.8, humidity_pct: 72, wind_speed_kmh: 7.8 }, pollutants: { pm2_5: 26, pm10: 52 } },
  { key: "alur", name: "Alur Agro Station", type: "Rural Plantation", lat: 12.9867, lon: 75.9864, aqi: 42, category: "Good", color: "#10b981", weather: { temperature_c: 23.9, humidity_pct: 74, wind_speed_kmh: 8.0 }, pollutants: { pm2_5: 18, pm10: 36 } },
];

let allStationsData = [...DEFAULT_HASSAN_STATIONS];

/**
 * Initialize Leaflet Map for Hassan District (using free ESRI canvas tiles - NO API KEY required)
 */
function initHassanMap() {
  const mapElement = document.getElementById('hassanMap');
  if (!mapElement) return;

  if (hassanMap) {
    hassanMap.remove();
  }

  // Hassan Coordinates
  hassanMap = L.map('hassanMap', {
    zoomControl: true,
    scrollWheelZoom: true
  }).setView([13.0072, 76.0962], 10);

  // ESRI World Dark Gray Canvas: 100% free, high precision, NO watermark or API key
  L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
    attribution: '&copy; Esri &copy; OpenStreetMap | Hassan Air Monitoring Grid',
    maxZoom: 16
  }).addTo(hassanMap);

  // Reference labels layer for towns & roads
  L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 16
  }).addTo(hassanMap);

  // Immediately render default stations so the grid is never blank
  renderStationGrid(allStationsData);
}

/**
 * Render station markers and sidebar cards
 */
function renderStationGrid(stations) {
  const listContainer = document.getElementById('stationListContainer');
  if (!listContainer) return;
  listContainer.innerHTML = '';

  // Clear existing markers
  stationMarkers.forEach(m => {
    if (hassanMap) hassanMap.removeLayer(m);
  });
  stationMarkers = [];

  stations.forEach(st => {
    const color = st.color || '#10b981';

    // Custom pulsing HTML marker
    const customIcon = L.divIcon({
      className: 'custom-aqi-pin',
      html: `
        <div style="
          background: ${color};
          width: 34px;
          height: 34px;
          border-radius: 50%;
          border: 2px solid #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #ffffff;
          font-weight: 800;
          font-size: 11px;
          box-shadow: 0 0 16px ${color};
          cursor: pointer;
        ">
          ${Math.round(st.aqi)}
        </div>
      `,
      iconSize: [34, 34],
      iconAnchor: [17, 17]
    });

    if (hassanMap) {
      const marker = L.marker([st.lat, st.lon], { icon: customIcon }).addTo(hassanMap);
      marker.bindPopup(`
        <div style="color: #111827; font-family: inherit; min-width: 180px;">
          <h4 style="margin: 0 0 4px 0; font-size: 13px; font-weight: 700;">${st.name}</h4>
          <p style="margin: 0; font-size: 11px; color: #4b5563;">${st.type}</p>
          <div style="margin: 8px 0; padding: 5px 8px; background: ${color}; color: #fff; font-weight: 700; border-radius: 6px; text-align: center; font-size: 13px;">
            AQI: ${st.aqi} • ${st.category}
          </div>
          <p style="margin: 3px 0; font-size: 11px;"><strong>Temp:</strong> ${st.weather.temperature_c}°C | <strong>Hum:</strong> ${st.weather.humidity_pct}%</p>
          <p style="margin: 3px 0; font-size: 11px;"><strong>PM2.5:</strong> ${st.pollutants.pm2_5} µg/m³</p>
          <button onclick="selectStationForPrediction('${st.key}')" style="margin-top: 8px; width: 100%; background: #0284c7; color: white; border: none; padding: 6px; border-radius: 4px; cursor: pointer; font-size: 11px; font-weight: 700;">
            <i class="fa-solid fa-arrow-right"></i> Load into Predictor
          </button>
        </div>
      `);
      stationMarkers.push(marker);
    }

    // Add to sidebar list
    const card = document.createElement('div');
    card.className = 'station-list-card';
    card.innerHTML = `
      <div class="st-header">
        <h5>${st.name}</h5>
        <span class="st-badge" style="background: ${color}22; color: ${color}; border: 1px solid ${color};">
          ${st.category}
        </span>
      </div>
      <div class="st-details">
        <span><i class="fa-solid fa-gauge"></i> AQI: <strong style="color: ${color};">${st.aqi}</strong></span>
        <span><i class="fa-solid fa-temperature-half"></i> ${st.weather.temperature_c}°C</span>
        <span><i class="fa-solid fa-wind"></i> ${st.weather.wind_speed_kmh || 8.5} km/h</span>
      </div>
    `;

    card.addEventListener('click', () => {
      if (hassanMap) {
        hassanMap.flyTo([st.lat, st.lon], 13, { duration: 1.2 });
        const targetMarker = stationMarkers.find(m => {
          const pos = m.getLatLng();
          return Math.abs(pos.lat - st.lat) < 0.001 && Math.abs(pos.lng - st.lon) < 0.001;
        });
        if (targetMarker) targetMarker.openPopup();
      }
    });

    listContainer.appendChild(card);
  });
}

/**
 * Load Hassan stations from server and refresh map
 */
async function loadStationGrid() {
  try {
    const res = await fetch('/api/stations');
    const json = await res.json();
    if (json.success && json.stations) {
      allStationsData = json.stations;
      renderStationGrid(allStationsData);
    }
  } catch (err) {
    console.warn("Live station fetch fallback to defaults:", err);
    renderStationGrid(allStationsData);
  }
}

/**
 * Recenter Map to Hassan Coordinates
 */
function recenterHassanMap() {
  if (hassanMap) {
    hassanMap.setView([13.0072, 76.0962], 10, { animate: true });
    hassanMap.invalidateSize();
  }
}

/**
 * Filter stations on map by zone type
 */
function filterStationsOnMap(type, chipElement) {
  document.querySelectorAll('#stationFilterChips button').forEach(b => b.classList.remove('active-chip'));
  if (chipElement) chipElement.classList.add('active-chip');

  if (type === 'all') {
    renderStationGrid(allStationsData);
  } else {
    const filtered = allStationsData.filter(st => 
      st.type.toLowerCase().includes(type.toLowerCase()) || 
      st.name.toLowerCase().includes(type.toLowerCase())
    );
    renderStationGrid(filtered);
  }
}

function selectStationForPrediction(talukKey) {
  const sel = document.getElementById('stationSelect');
  if (sel) {
    sel.value = talukKey;
    switchTab('dashboard-tab', document.querySelector('.nav-tab'));
    fetchLiveForForm();
  }
}

/**
 * Load 7-Day Forecast & Render Chart
 */
async function loadForecastData() {
  const selectElem = document.getElementById('forecastTalukSelect');
  const taluk = selectElem?.value || 'sakleshpur';
  const talukName = selectElem?.options[selectElem.selectedIndex]?.text || 'Sakleshpur';

  const titleLoc = document.getElementById('forecastChartLocation');
  if (titleLoc) titleLoc.textContent = talukName;

  try {
    const res = await fetch(`/api/forecast?taluk=${taluk}`);
    const json = await res.json();
    if (!json.success || !json.forecast) return;

    const cardsContainer = document.getElementById('forecastCardsContainer');
    cardsContainer.innerHTML = '';

    const labels = [];
    const aqiData = [];
    const pm25Data = [];
    let avgWeekAqi = 0;

    json.forecast.forEach(item => {
      labels.push(item.day_name);
      aqiData.push(item.predicted_aqi);
      pm25Data.push(item.expected_pm25);
      avgWeekAqi += item.predicted_aqi;

      const card = document.createElement('div');
      card.className = 'forecast-card';
      card.style.borderTop = `3px solid ${item.color}`;
      card.innerHTML = `
        <div class="f-day" style="font-weight: 700; color: #f3f4f6;">${item.day_name}</div>
        <div style="font-size: 1.5rem; color: ${item.color}; margin: 0.4rem 0;">
          <i class="fa-solid ${item.weather_icon || 'fa-cloud-sun'}"></i>
        </div>
        <div class="f-aqi" style="color: ${item.color}; font-size: 1.9rem; font-weight: 800; line-height: 1;">
          ${item.predicted_aqi}
        </div>
        <div style="margin: 0.35rem 0;">
          <span class="f-badge" style="background: ${item.color}25; color: ${item.color}; border: 1px solid ${item.color}; font-weight: 700; font-size: 0.72rem;">
            ● ${item.category}
          </span>
        </div>
        <div style="font-size: 0.72rem; color: #94a3b8; font-weight: 500;">
          ${item.kannada_category || ''}
        </div>
        <div style="margin-top: 0.5rem; padding-top: 0.4rem; border-top: 1px solid rgba(255,255,255,0.06); font-size: 0.68rem;">
          <div style="color: ${item.activity_color || '#34d399'}; font-weight: 600; margin-bottom: 2px;">
            <i class="fa-solid fa-person-walking"></i> ${item.activity_badge || 'Safe'}
          </div>
          <div style="color: #64748b;">
            <i class="fa-solid fa-temperature-half"></i> ${item.expected_temp || '24°C / 18°C'}
          </div>
        </div>
      `;
      cardsContainer.appendChild(card);
    });

    avgWeekAqi = Math.round(avgWeekAqi / json.forecast.length);

    // Update Plain-Language Citizen Activity Guides
    updateCitizenGuide(avgWeekAqi, talukName);

    renderForecastChart(labels, aqiData, pm25Data);

  } catch (err) {
    console.error("Forecast loading error:", err);
  }
}

/**
 * Plain-language everyday guidance for Hassan residents
 */
function updateCitizenGuide(avgAqi, talukName) {
  const walkElem = document.getElementById('citizenWalkAdvice');
  const childElem = document.getElementById('citizenChildAdvice');
  const seniorElem = document.getElementById('citizenSeniorAdvice');
  const farmerElem = document.getElementById('citizenFarmerAdvice');

  if (avgAqi <= 50) {
    if (walkElem) walkElem.innerHTML = `<strong>Ideal Air (${avgAqi} AQI):</strong> Clean, fresh mountain breeze across ${talukName}. Morning jogs and walks are 100% safe anytime.`;
    if (childElem) childElem.innerHTML = `<strong>Safe for Kids:</strong> Zero health risk. Outdoor sports, cycling, and park play are recommended with complete peace of mind.`;
    if (seniorElem) seniorElem.innerHTML = `<strong>Great for Seniors:</strong> Breathe freely. Minimal allergens and vehicle exhaust in the atmosphere.`;
    if (farmerElem) farmerElem.innerHTML = `<strong>Field Work:</strong> Excellent weather clarity for coffee estates, paddy fields, and copra drying tasks.`;
  } else if (avgAqi <= 100) {
    if (walkElem) walkElem.innerHTML = `<strong>Good Quality (${avgAqi} AQI):</strong> Normal outdoor exercise is safe. Best morning hours: 5:30 AM to 8:00 AM.`;
    if (childElem) childElem.innerHTML = `<strong>Normal School Play:</strong> Children can safely participate in playground games and school activities.`;
    if (seniorElem) seniorElem.innerHTML = `<strong>Satisfactory:</strong> Minor breathing discomfort only for severe asthma patients if near dusty traffic roads.`;
    if (farmerElem) farmerElem.innerHTML = `<strong>Good Field Work:</strong> Normal atmospheric dispersion across Hassan plantation zones.`;
  } else if (avgAqi <= 150) {
    if (walkElem) walkElem.innerHTML = `<strong>Moderate Dust/Smoke (${avgAqi} AQI):</strong> Walk in tree-lined parks rather than directly next to BM Road or bus terminals.`;
    if (childElem) childElem.innerHTML = `<strong>Outdoor Caution:</strong> Children with respiratory sensitivity should take rest intervals during outdoor games.`;
    if (seniorElem) seniorElem.innerHTML = `<strong>Senior Advisory:</strong> Keep prescribed inhalers handy when travelling through highway bus corridors.`;
    if (farmerElem) farmerElem.innerHTML = `<strong>Hazy Horizon:</strong> Light airborne dust; wear protective sunglasses during dry tilling.`;
  } else {
    if (walkElem) walkElem.innerHTML = `<strong>Unhealthy Atmosphere (${avgAqi} AQI):</strong> Avoid heavy running. Do light indoor stretching or yoga instead.`;
    if (childElem) childElem.innerHTML = `<strong>Indoor Play Recommended:</strong> Reduce prolonged playground exertion near heavy traffic or industrial areas.`;
    if (seniorElem) seniorElem.innerHTML = `<strong>Strict Precautions:</strong> Seniors and asthma patients should remain indoors with windows closed.`;
    if (farmerElem) farmerElem.innerHTML = `<strong>Wear N95 Masks:</strong> Wear protective masks when working near industrial exhaust zones in KIADB.`;
  }
}

function renderForecastChart(labels, aqiData, pm25Data) {
  const ctx = document.getElementById('forecastChart')?.getContext('2d');
  if (!ctx) return;

  if (forecastChartInstance) forecastChartInstance.destroy();

  forecastChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [
        {
          label: 'Predicted AQI Index',
          data: aqiData,
          borderColor: '#06b6d4',
          backgroundColor: 'rgba(6, 182, 212, 0.12)',
          fill: true,
          tension: 0.4,
          pointRadius: 5,
          pointBackgroundColor: '#06b6d4'
        },
        {
          label: 'Expected PM2.5 (µg/m³)',
          data: pm25Data,
          borderColor: '#a855f7',
          backgroundColor: 'transparent',
          borderDash: [5, 5],
          tension: 0.4,
          pointRadius: 4,
          pointBackgroundColor: '#a855f7'
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: { color: '#9ca3af', font: { family: 'Plus Jakarta Sans', size: 12 } }
        }
      },
      scales: {
        x: {
          ticks: { color: '#9ca3af' },
          grid: { color: 'rgba(255, 255, 255, 0.05)' }
        },
        y: {
          ticks: { color: '#9ca3af' },
          grid: { color: 'rgba(255, 255, 255, 0.05)' },
          suggestedMin: 20
        }
      }
    }
  });
}

let cachedModelMetadata = null;

async function loadModelBenchmarks() {
  try {
    const res = await fetch('/api/model-stats');
    const json = await res.json();
    if (!json.success || !json.metadata) return;

    cachedModelMetadata = json.metadata;
    const meta = json.metadata;

    const models = meta.regression_models;
    const bestName = meta.best_regression_model;

    // Update banner text
    const bestData = models[bestName];
    if (bestData) {
      const banner = document.getElementById('topModelBanner');
      if (banner) banner.textContent = `${bestName} (R² = ${bestData.r2_score})`;
    }

    const cardsContainer = document.getElementById('modelsMetricCardsContainer');
    if (cardsContainer && cardsContainer.children.length === 0) {
      for (const [name, metrics] of Object.entries(models)) {
        const isWinner = name === bestName;
        const card = document.createElement('div');
        card.className = `metric-card ${isWinner ? 'winner' : ''}`;
        card.innerHTML = `
          <h5>${name} ${isWinner ? '👑 <span style="color:#10b981;font-size:0.7rem;">BEST</span>' : ''}</h5>
          <div class="score">${metrics.r2_score}</div>
          <div style="font-size: 0.72rem; color: var(--text-muted);">R² Determination Score</div>
          <div style="display: flex; justify-content: space-around; margin-top: 0.5rem; font-size: 0.7rem; color: var(--text-dim);">
            <span>RMSE: <strong>${metrics.rmse}</strong></span>
            <span>MAE: <strong>${metrics.mae}</strong></span>
          </div>
        `;
        cardsContainer.appendChild(card);
      }
    }

    // If models tab is currently active, render charts
    const modelsPane = document.getElementById('models-tab');
    if (modelsPane && modelsPane.classList.contains('active')) {
      renderModelCharts();
    }
  } catch (err) {
    console.error("Failed loading model stats:", err);
  }
}

function renderModelCharts() {
  if (!cachedModelMetadata) {
    loadModelBenchmarks();
    return;
  }
  renderFeatureImportanceChart(cachedModelMetadata.feature_importances);
  renderCategoryAccuracyChart(cachedModelMetadata.classification_metrics);
}

function renderFeatureImportanceChart(importances) {
  const ctx = document.getElementById('featureImportanceChart')?.getContext('2d');
  if (!ctx || !importances) return;

  if (featureChartInstance) featureChartInstance.destroy();

  const labels = Object.keys(importances).slice(0, 8).map(l => l.toUpperCase());
  const values = Object.values(importances).slice(0, 8);

  featureChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        label: 'Relative Weight / Importance (%)',
        data: values,
        backgroundColor: [
          '#06b6d4', '#3b82f6', '#6366f1', '#8b5cf6',
          '#10b981', '#f59e0b', '#ec4899', '#64748b'
        ],
        borderRadius: 6
      }]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        x: {
          ticks: { color: '#9ca3af' },
          grid: { color: 'rgba(255, 255, 255, 0.05)' }
        },
        y: {
          ticks: { color: '#9ca3af' },
          grid: { display: false }
        }
      }
    }
  });
}

function renderCategoryAccuracyChart(clfMetrics) {
  const ctx = document.getElementById('categoryAccuracyChart')?.getContext('2d');
  if (!ctx || !clfMetrics) return;

  if (categoryChartInstance) categoryChartInstance.destroy();

  const classes = clfMetrics.classes;
  // Sum of correctly predicted diagonal vs false positives
  const cm = clfMetrics.confusion_matrix;
  const correctCounts = classes.map((_, i) => cm[i][i]);

  categoryChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: classes,
      datasets: [{
        data: correctCounts,
        backgroundColor: ['#10b981', '#f59e0b', '#ef4444', '#84cc16'],
        borderWidth: 2,
        borderColor: '#111827'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'right',
          labels: { color: '#9ca3af', font: { family: 'Plus Jakarta Sans', size: 11 } }
        }
      }
    }
  });
}

/**
 * Simulator Controller
 */
function initSimulator() {
  updateSimulator();
}

let simDebounceTimer = null;
function updateSimulator() {
  const traffic = parseFloat(document.getElementById('simTraffic').value);
  const ind = parseFloat(document.getElementById('simInd').value);
  const rain = parseFloat(document.getElementById('simRain').value);
  const wind = parseFloat(document.getElementById('simWind').value);

  document.getElementById('trafficSliderVal').textContent = `${traffic > 0 ? '+' : ''}${traffic}%`;
  document.getElementById('indSliderVal').textContent = `${ind > 0 ? '+' : ''}${ind}%`;
  document.getElementById('rainSliderVal').textContent = `${rain} mm`;
  document.getElementById('windSliderVal').textContent = `${wind > 0 ? '+' : ''}${wind} km/h`;

  clearTimeout(simDebounceTimer);
  simDebounceTimer = setTimeout(async () => {
    try {
      const res = await fetch('/api/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          traffic_change_pct: traffic,
          industrial_change_pct: ind,
          rain_increase_mm: rain,
          wind_increase_kmh: wind
        })
      });

      const data = await res.json();
      if (data.success) {
        document.getElementById('simBaseVal').textContent = data.baseline_aqi;
        document.getElementById('simOutcomeVal').textContent = data.simulated_aqi;
        document.getElementById('simOutcomeVal').style.color = data.color;

        const sign = data.pct_change > 0 ? '+' : '';
        const pctLabel = `${sign}${data.pct_change}% pollution change`;
        document.getElementById('simImpactPct').textContent = pctLabel;
        document.getElementById('simImpactPct').style.color = data.pct_change <= 0 ? '#34d399' : '#f87171';

        document.getElementById('simCategoryBadge').textContent = `${data.category} Air Quality`;
        document.getElementById('simCategoryBadge').style.color = data.color;
        document.getElementById('simAdvisoryText').textContent = data.advisory;

        renderSimulatorChart(data.baseline_aqi, data.simulated_aqi, data.color);
      }
    } catch (err) {
      console.error("Simulation error:", err);
    }
  }, 120);
}

function resetSimulator() {
  document.getElementById('simTraffic').value = 0;
  document.getElementById('simInd').value = 0;
  document.getElementById('simRain').value = 0;
  document.getElementById('simWind').value = 0;
  updateSimulator();
}

function renderSimulatorChart(base, simulated, simColor) {
  const ctx = document.getElementById('simulatorBarChart')?.getContext('2d');
  if (!ctx) return;

  if (simulatorChartInstance) simulatorChartInstance.destroy();

  simulatorChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Baseline (Status Quo)', 'Simulated Scenario'],
      datasets: [{
        label: 'AQI Index',
        data: [base, simulated],
        backgroundColor: ['#64748b', simColor || '#10b981'],
        borderRadius: 8
      }]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        x: {
          ticks: { color: '#9ca3af' },
          grid: { color: 'rgba(255, 255, 255, 0.05)' },
          suggestedMax: 200
        },
        y: {
          ticks: { color: '#9ca3af' },
          grid: { display: false }
        }
      }
    }
  });
}

/**
 * Hassan Dataset Explorer Controller
 */
async function loadDatasetPage(offset = 0) {
  currentDatasetOffset = offset;
  const station = document.getElementById('datasetStationFilter')?.value || 'All';
  const season = document.getElementById('datasetSeasonFilter')?.value || 'All';

  try {
    const res = await fetch(`/api/dataset-preview?station=${station}&season=${season}&limit=${DATASET_LIMIT}&offset=${offset}`);
    const json = await res.json();
    if (!json.success) return;

    totalDatasetRecords = json.total;
    const records = json.records;
    const tbody = document.getElementById('datasetTableBody');
    tbody.innerHTML = '';

    records.forEach(r => {
      const tr = document.createElement('tr');
      const catColor = CATEGORY_COLORS[r.aqi_category] || '#10b981';

      tr.innerHTML = `
        <td>${r.date}</td>
        <td><strong>${r.station_name}</strong></td>
        <td>${r.season}</td>
        <td>${r.pm2_5}</td>
        <td>${r.pm10}</td>
        <td>${r.no2}</td>
        <td>${r.so2}</td>
        <td>${r.co}</td>
        <td>${r.temperature_c}</td>
        <td><strong style="color: ${catColor};">${r.aqi}</strong></td>
        <td>
          <span style="background: ${catColor}20; color: ${catColor}; border: 1px solid ${catColor}; padding: 2px 6px; border-radius: 6px; font-weight: 700; font-size: 10px;">
            ${r.aqi_category}
          </span>
        </td>
      `;
      tbody.appendChild(tr);
    });

    // Update Pagination Labels
    const currentPage = Math.floor(offset / DATASET_LIMIT) + 1;
    const totalPages = Math.ceil(totalDatasetRecords / DATASET_LIMIT) || 1;
    document.getElementById('pageIndicator').textContent = `Page ${currentPage} of ${totalPages}`;
    document.getElementById('datasetStatsLabel').textContent = 
      `Filtered Records: ${json.stats.filtered_records} | Avg AQI: ${json.stats.avg_aqi}`;

    document.getElementById('prevPageBtn').disabled = offset <= 0;
    document.getElementById('nextPageBtn').disabled = offset + DATASET_LIMIT >= totalDatasetRecords;

  } catch (err) {
    console.error("Dataset load error:", err);
  }
}

function prevDatasetPage() {
  if (currentDatasetOffset >= DATASET_LIMIT) {
    loadDatasetPage(currentDatasetOffset - DATASET_LIMIT);
  }
}

function nextDatasetPage() {
  if (currentDatasetOffset + DATASET_LIMIT < totalDatasetRecords) {
    loadDatasetPage(currentDatasetOffset + DATASET_LIMIT);
  }
}

/**
 * Print / Export Official Hassan AQI Report
 */
function exportReport() {
  window.print();
}
