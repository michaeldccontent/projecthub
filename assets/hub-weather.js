"use strict";
(() => {
  const { getJSON, info, risky, weatherTake } = window.WeatherDesk;
  const find = (name) => document.getElementById("hub-weather-" + name);
  const status = find("status"), choices = find("choices"), locate = find("locate"), again = find("again");
  let sequence = 0;
  let current, previous = "";
  function take() {
    previous = weatherTake(current,previous);
    find("take").textContent = previous;
  }
  async function load(place, ticket) {
    choices.hidden = true;
    status.textContent = "Loading the local forecast…";
    const unit = place.country === "US" || (place.device && navigator.language === "en-US") ? "fahrenheit" : "celsius";
    const request = new URLSearchParams({
      latitude:place.latitude.toFixed(3),longitude:place.longitude.toFixed(3),timezone:"auto",
      temperature_unit:unit,current:"temperature_2m,weather_code",
      daily:"temperature_2m_max,temperature_2m_min",forecast_days:1
    });
    const alertCheck = place.country === "US" || place.device
      ? getJSON("https://api.weather.gov/alerts/active?point=" + request.get("latitude") + "," + request.get("longitude")).catch(() => null) : null;
    try {
      const data = await getJSON("https://api.open-meteo.com/v1/forecast?" + request);
      if (ticket !== sequence) return;
      if (!Number.isFinite(data.current?.temperature_2m) || !data.daily) throw new Error("Forecast incomplete");
      const degrees = unit === "fahrenheit" ? "°F" : "°C";
      const fmt = (value) => Number.isFinite(value) ? Math.round(value) + degrees : "—";
      current = {
        ...data.current,
        temperature_2m:unit === "fahrenheit" ? (data.current.temperature_2m - 32) * 5/9 : data.current.temperature_2m
      };
      previous = "";
      find("place").textContent = place.name;
      find("reading").textContent = fmt(data.current.temperature_2m) + " · " + info(current.weather_code)[0];
      find("range").textContent = "Today · High " + fmt(data.daily.temperature_2m_max[0]) + " · Low " + fmt(data.daily.temperature_2m_min[0]);
      find("data").hidden = false;
      find("data").parentElement.classList.add("has-forecast");
      find("alert").hidden = true;
      find("take").hidden = true;
      again.hidden = true;
      status.textContent = "";
      const official = await alertCheck;
      if (ticket !== sequence) return;
      const alerts = official?.features || [];
      const quiet = risky.has(current.weather_code) || alerts.length > 0;
      if (alerts.length) {
        find("alert").textContent = "Official U.S. alert · " + alerts.map(({properties}) => properties.event).join(" · ");
        find("alert").hidden = false;
      }
      find("take").hidden = false;
      if (quiet) find("take").textContent = "The anchor is keeping this one straightforward. Follow official local guidance.";
      else { take(); again.hidden = false; }
    } catch {
      if (ticket === sequence) status.textContent = "Could not load the forecast. Try again or choose another city.";
    }
  }
  again.addEventListener("click",take);
  locate.addEventListener("click",() => {
    const ticket = ++sequence;
    choices.hidden = true;
    if (!navigator.geolocation) {
      status.textContent = "Location is unavailable in this browser. Choose a city instead.";
      return;
    }
    locate.disabled = true;
    status.textContent = "Waiting for location permission…";
    navigator.geolocation.getCurrentPosition(({coords}) => {
      locate.disabled = false;
      if (ticket === sequence) load({ latitude:coords.latitude,longitude:coords.longitude,name:"Your location",device:true },ticket);
    },() => {
      locate.disabled = false;
      if (ticket === sequence) status.textContent = "Could not get your location. Choose a city instead.";
    },{ timeout:10000,maximumAge:300000 });
  });
  find("search").addEventListener("submit",async (event) => {
    event.preventDefault();
    const name = find("city").value.trim();
    if (name.length < 2) return;
    const ticket = ++sequence;
    choices.hidden = true;
    status.textContent = "Searching…";
    try {
      const data = await getJSON("https://geocoding-api.open-meteo.com/v1/search?" + new URLSearchParams({name,count:5,language:"en"}));
      if (ticket !== sequence) return;
      if (!data.results?.length) {
        status.textContent = "No matches. Try the city name without its state or country.";
        return;
      }
      choices.replaceChildren(...data.results.map((city) => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = [...new Set([city.name,city.admin1,city.country].filter(Boolean))].join(", ");
        button.onclick = () => load({ ...city,name:button.textContent,country:city.country_code },++sequence);
        return button;
      }));
      choices.hidden = false;
      status.textContent = "Choose a matching place.";
      choices.firstElementChild.focus();
    } catch {
      if (ticket === sequence) status.textContent = "City search is unavailable right now.";
    }
  });
})();
