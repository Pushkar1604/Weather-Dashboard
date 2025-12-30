// weather.js - client-only fetch using OpenWeather API
// if you run server/server.js (proxy) set USE_PROXY=true and configure PROXY_URL accordingly.
const USE_PROXY = false; // set true if you use the optional Node proxy server
const PROXY_URL = '/api/weather?q='; // if using proxy, server exposes /api/weather?q=City

const form = document.getElementById('searchForm');
const cityInput = document.getElementById('cityInput');
const result = document.getElementById('result');
const errorEl = document.getElementById('error');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const city = cityInput.value.trim();
  if (!city) return;
  await loadWeather(city);
});

function showError(msg){
  errorEl.textContent = msg;
  errorEl.classList.remove('hidden');
  result.classList.add('hidden');
}

function clearError(){
  errorEl.classList.add('hidden');
  errorEl.textContent = '';
}

async function loadWeather(city){
  clearError();
  try {
    let url;
    if (USE_PROXY) {
      // fetch via your own server to hide API key
      url = `${PROXY_URL}${encodeURIComponent(city)}`;
    } else {
      if (!OPENWEATHER_API_KEY || OPENWEATHER_API_KEY === 'PASTE_YOUR_API_KEY_HERE') {
        showError('Set your API key in js/config.js or run the proxy server.');
        return;
      }
      url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&appid=${OPENWEATHER_API_KEY}`;
    }

    const resp = await fetch(url);
    if (!resp.ok) {
      const body = await resp.json().catch(()=>({}));
      const msg = body.message || resp.statusText;
      showError(`API error: ${msg}`);
      return;
    }
    const data = await resp.json();
    renderWeather(data);
  } catch (err) {
    showError('Network error: ' + err.message);
  }
}

function renderWeather(d){
  document.getElementById('loc').textContent = `${d.name}, ${d.sys?.country || ''}`;
  document.getElementById('desc').textContent = d.weather && d.weather[0] ? capitalize(d.weather[0].description) : '';
  document.getElementById('temp').textContent = Math.round(d.main.temp) + '°C';
  document.getElementById('feels').textContent = `Feels like ${Math.round(d.main.feels_like)}°C`;
  document.getElementById('humidity').textContent = d.main.humidity;
  document.getElementById('wind').textContent = d.wind.speed;
  document.getElementById('pressure').textContent = d.main.pressure;
  result.classList.remove('hidden');
}

function capitalize(s){ return s && s[0].toUpperCase() + s.slice(1) }
