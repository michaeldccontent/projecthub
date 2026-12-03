"use strict";
const byId = (id) => document.getElementById(id);
const { getJSON, info, pick, risky, weatherTake } = window.WeatherDesk;
const state = { data: null, place: null, unit: localStorage.getItem("weather-desk-unit") === "c" ? "c" : "f", request: 0, search: 0, take: "", world: [], alerts: [] };
const worldTakes = [
  "The satellite got the photo. It declined to come down for an interview.",
  "The planet continues to ignore our calendar invites.",
  "Our field correspondent is a satellite. It works remotely and refuses to elaborate."
];
const US = "US";
const forecastURL = "https://api.open-meteo.com/v1/forecast";
const eventsURL = "https://eonet.gsfc.nasa.gov/api/v3/events?category=severeStorms,snow,seaLakeIce,dustHaze,tempExtremes,floods&status=all&days=90&limit=45";
const fallback = { latitude:42.65258, longitude:-73.75623, name:"Albany, New York", country:US, example:true };
const formatDate = new Intl.DateTimeFormat("en-US", { month:"short", day:"numeric", year:"numeric", timeZone:"UTC" });
function node(tag, text, className) {
  const el = document.createElement(tag);
  if (text != null) el.textContent = text;
  if (className) el.className = className;
  return el;
}
function safeURL(value) {
  try { const url = new URL(value); return url.protocol === "https:" ? url.href : null; }
  catch { return null; }
}
function link(url, text) {
  const a = node("a", text);
  a.href = url;
  return a;
}
function temperature(c, unit = state.unit) {
  return Number.isFinite(c) ? Math.round(unit === "f" ? c * 9 / 5 + 32 : c) + "°" : "—";
}
function clock(value) {
  const hour = Number(value.slice(11,13));
  return (hour % 12 || 12) + ":" + value.slice(14,16) + (hour < 12 ? " AM" : " PM");
}
function weekday(value) {
  return new Intl.DateTimeFormat("en-US",{weekday:"short",timeZone:"UTC"}).format(new Date(value + "T12:00:00Z"));
}
function alertPoint(place) {
  return place.latitude.toFixed(4) + "," + place.longitude.toFixed(4);
}
async function loadWeather(place) {
  const request = ++state.request;
  const status = byId("location-status");
  const search = byId("choices");
  search.hidden = true;
  status.textContent = "Loading weather for " + place.name + "…";
  const args = new URLSearchParams({
    latitude:place.latitude, longitude:place.longitude, timezone:"auto", forecast_days:6,
    current:"temperature_2m,apparent_temperature,weather_code",
    hourly:"temperature_2m,precipitation_probability,weather_code",
    daily:"temperature_2m_max,temperature_2m_min,weather_code"
  });
  const weather = getJSON(forecastURL + "?" + args);
  const alerts = place.country !== US && !place.device ? Promise.resolve({ features:null })
    : getJSON("https://api.weather.gov/alerts/active?point=" + alertPoint(place)).catch(() => ({ features:undefined }));
  try {
    const data = await weather;
    if (request !== state.request) return;
    if (!Number.isFinite(data.current?.temperature_2m) || !data.hourly?.time || !data.daily?.time) throw new Error("Forecast incomplete");
    state.data = data;
    state.place = place;
    state.alerts = undefined;
    state.waitingAlerts = place.country === US || !!place.device;
    state.take = "";
    status.textContent = place.example ? "Showing Albany as a starting city. Choose your own location for a local forecast." : "";
    renderWeather();
    const official = await alerts;
    if (request !== state.request) return;
    state.alerts = official.features;
    state.waitingAlerts = false;
    renderAlerts();
    renderTake(true);
  } catch {
    if (request !== state.request) return;
    status.textContent = "Could not load the forecast for " + place.name + ". " + (state.data ? "The forecast below is for the last location loaded." : "Try searching again.");
  }
}
function renderWeather() {
  const { current, daily, hourly } = state.data;
  const age = current.time.slice(0,10);
  byId("place").textContent = state.place.name;
  byId("temperature").hidden = false;
  byId("temperature").textContent = temperature(current.temperature_2m) + state.unit.toUpperCase();
  byId("conditions").textContent = info(current.weather_code)[0];
  byId("range").hidden = false;
  byId("range").textContent = "Feels like " + temperature(current.apparent_temperature) + "  ·  High " + temperature(daily.temperature_2m_max[0]) + "  ·  Low " + temperature(daily.temperature_2m_min[0]);
  byId("forecast-time").textContent = "Forecast data for " + formatDate.format(new Date(age + "T12:00:00Z")) + ", " + clock(current.time) + " local time";
  byId("forecast-detail").hidden = false;
  const first = hourly.time.findIndex((time) => time >= current.time);
  const hours = first < 0 ? [] : hourly.time.slice(first,first+24).filter((_,i) => i % 4 === 0).map((time,i) => {
    const index = first+i*4;
    const item = node("li");
    const label = node("time",clock(time));
    label.dateTime = time;
    const symbol = node("span",info(hourly.weather_code[index])[1],"symbol");
    symbol.setAttribute("aria-label",info(hourly.weather_code[index])[0]);
    const chance = hourly.precipitation_probability[index];
    item.append(label,symbol,node("strong",temperature(hourly.temperature_2m[index])),node("span",Number.isFinite(chance) ? chance + "% precip." : "—","rain"));
    return item;
  });
  byId("hours").replaceChildren(...hours);
  byId("days").replaceChildren(...daily.time.slice(0,5).map((date,index) => {
    const item = node("li");
    item.append(node("strong",index ? weekday(date) : "Today"),node("span",info(daily.weather_code[index])[0]),node("strong",temperature(daily.temperature_2m_max[index]) + " / " + temperature(daily.temperature_2m_min[index]),"daily-temp"));
    return item;
  }));
  byId("units").setAttribute("aria-label",state.unit === "f" ? "Show temperatures in Celsius" : "Show temperatures in Fahrenheit");
  renderAlerts();
  renderTake(false);
}
function renderAlerts() {
  const status = byId("alert-status"), list = byId("alert-list");
  const alerts = state.alerts;
  status.hidden = alerts !== undefined || state.place.country !== US;
  status.textContent = "Official U.S. alerts are loading or unavailable. Check the National Weather Service for alerts.";
  list.hidden = !Array.isArray(alerts) || !alerts.length;
  list.replaceChildren(...(Array.isArray(alerts) ? alerts.map(({ properties }) => {
    const description = node("p");
    description.append(node("strong",properties.event + " · "),document.createTextNode(properties.headline || properties.areaDesc || "National Weather Service alert."));
    const url = safeURL(properties.web) || "https://www.weather.gov/";
    description.append(document.createTextNode(" "),link(url,"Official alerts"));
    return description;
  }) : []));
}
function renderTake(renew) {
  const caution = risky.has(state.data.current.weather_code) || (Array.isArray(state.alerts) && state.alerts.length);
  byId("anchor").hidden = !!state.waitingAlerts;
  byId("another").hidden = !!caution;
  if (caution) {
    byId("take").textContent = "The anchor is keeping this one straightforward. Follow official local guidance.";
    return;
  }
  if (renew || !state.take) state.take = weatherTake(state.data.current,state.take);
  byId("take").textContent = state.take;
}
byId("another").addEventListener("click",() => renderTake(true));
byId("units").addEventListener("click",() => {
  state.unit = state.unit === "f" ? "c" : "f";
  localStorage.setItem("weather-desk-unit",state.unit);
  if (state.data) renderWeather();
});
byId("search").addEventListener("submit",async (event) => {
  event.preventDefault();
  const request = ++state.search;
  ++state.request;
  const term = byId("city").value.trim();
  const choices = byId("choices"), status = byId("location-status");
  if (term.length < 2) return;
  choices.hidden = true;
  status.textContent = "Searching for " + term + "…";
  try {
    const data = await getJSON("https://geocoding-api.open-meteo.com/v1/search?" + new URLSearchParams({ name:term, count:6, language:"en" }));
    if (request !== state.search) return;
    if (!data.results?.length) {
      status.textContent = "No matches. Try the city name without its state or country.";
      return;
    }
    choices.replaceChildren(...data.results.map((city) => {
      const name = [...new Set([city.name,city.admin1,city.country].filter(Boolean))].join(", ");
      const button = node("button",name);
      button.type = "button";
      button.addEventListener("click",() => loadWeather({ latitude:city.latitude,longitude:city.longitude,name,country:city.country_code }));
      return button;
    }));
    choices.hidden = false;
    status.textContent = "Choose a matching place.";
    choices.firstElementChild.focus();
  } catch {
    if (request === state.search) status.textContent = "City search is unavailable. Try again in a moment.";
  }
});
byId("locate").addEventListener("click",() => {
  const status = byId("location-status"), button = byId("locate");
  if (!navigator.geolocation) {
    status.textContent = "Location is unavailable here. Try city search.";
    return;
  }
  button.disabled = true;
  const request = ++state.search;
  ++state.request;
  status.textContent = "Waiting for your location…";
  navigator.geolocation.getCurrentPosition(({coords}) => {
    button.disabled = false;
    if (request !== state.search) return;
    loadWeather({ latitude:coords.latitude,longitude:coords.longitude,name:"Your location",device:true });
  }, () => {
    button.disabled = false;
    if (request === state.search) status.textContent = "Could not get your location. Try city search.";
  },{ timeout:10000,maximumAge:300000 });
});
async function loadStories() {
  const button = byId("refresh"), status = byId("world-status");
  button.disabled = true;
  status.textContent = "Checking NASA’s weather event tracker…";
  try {
    const data = await getJSON(eventsURL);
    const today = Date.now();
    const stories = (data.events || []).map((event) => {
      const times = (event.geometry || []).map(({date}) => Date.parse(date)).filter((time) => Number.isFinite(time) && time <= today);
      return { ...event,date:times.length ? Math.max(...times) : null };
    }).filter((event) => event.date != null)
      .sort((a,b) => b.date-a.date);
    const selected = [];
    const categories = new Set();
    const titles = new Set();
    for (const event of stories) {
      const kind = event.categories?.[0]?.id;
      if (categories.has(kind) || titles.has(event.title)) continue;
      selected.push(event); categories.add(kind); titles.add(event.title);
      if (selected.length === 3) break;
    }
    for (const event of stories) {
      if (selected.length === 3) break;
      if (!titles.has(event.title)) { selected.push(event); titles.add(event.title); }
    }
    state.world = selected;
    byId("stories").replaceChildren(...selected.map(renderStory));
    status.textContent = selected.length ? "Recent real-world weather events reported by NASA EONET. Dates show the latest observation available." : "No recent weather reports were available.";
  } catch {
    status.textContent = state.world.length ? "Could not refresh reports. Earlier results are still shown." : "World reports are temporarily unavailable. Try Refresh reports.";
  } finally { button.disabled = false; }
}
function renderStory(event) {
  const article = node("article",null,"story");
  const category = event.categories?.[0];
  const url = safeURL(event.sources?.[0]?.url) || safeURL(event.link) || "https://eonet.gsfc.nasa.gov/";
  const heading = (event.title || "Weather event").replace(/^(Flood in .+?)\s+\d{5,}$/i,"$1");
  article.append(node("p",category?.title || "Weather event","kind"),node("h3",heading),node("p","Observed " + formatDate.format(event.date) + " · NASA EONET","metadata"));
  if (event.description) article.append(node("p",event.description));
  if (category?.id === "seaLakeIce" && /iceberg/i.test(heading)) article.append(node("p",pick(worldTakes),"world-take"));
  article.append(link(url,"Source report"));
  return article;
}
byId("refresh").addEventListener("click",loadStories);
loadWeather(fallback);
loadStories();
