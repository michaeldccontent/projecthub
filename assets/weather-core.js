"use strict";
(() => {
const conditionsByCode = {
  0:["Clear","☀"], 1:["Mostly clear","☀"], 2:["Partly cloudy","⛅"], 3:["Overcast","☁"],
  45:["Fog","≋"], 48:["Freezing fog","≋"], 51:["Light drizzle","☂"], 53:["Drizzle","☂"], 55:["Heavy drizzle","☂"],
  56:["Freezing drizzle","❄"], 57:["Freezing drizzle","❄"], 61:["Light rain","☂"], 63:["Rain","☂"], 65:["Heavy rain","☂"],
  66:["Freezing rain","❄"], 67:["Freezing rain","❄"], 71:["Light snow","❄"], 73:["Snow","❄"], 75:["Heavy snow","❄"],
  77:["Snow grains","❄"], 80:["Light showers","☂"], 81:["Showers","☂"], 82:["Heavy showers","☂"],
  85:["Snow showers","❄"], 86:["Heavy snow showers","❄"], 95:["Thunderstorms","⚡"], 96:["Thunderstorms with hail","⚡"], 99:["Thunderstorms with hail","⚡"]
};
const takes = {
  fog: ["Visibility is mostly a rumor.", "The horizon has asked to remain anonymous.", "Outside looks like the universe forgot to render.", "If the fog starts whispering your name, that’s between you and the fog."],
  wet: ["The sky has sprung a leak. Management is aware.", "Your umbrella is still at work, where it has established residency.", "The sidewalk is now a slip-and-slide with paperwork.", "Welcome to the part of the day where socks go to die.", "The sky is pissing itself again. Wear the good boots."],
  snow: ["The sky is shredding its paperwork directly onto your driveway.", "Everything looks peaceful until you remember you own a shovel.", "The driveway is getting a fresh coat of unpaid labor.", "The snow is pretty. So was your spine before you bought a shovel."],
  heat: ["The air has the texture of a used bath mat.", "The sun has chosen violence against anyone in denim.", "It's a great day to stare into the fridge and call it self-care.", "Today's dress code is whatever won't fuse to your ass."],
  cold: ["The wind is charging rent for every inch of exposed skin.", "Dress like you’re smuggling an entire laundry basket.", "Your toes have already filed a missing-person report.", "It’s cold enough for your ass to turn in its two weeks’ notice."],
  clear: ["The sky finally got its shit together. Rare footage.", "A perfectly good day to cancel plans and feel guilty about it.", "The sun showed up. It would like a round of applause.", "Beautiful out. A real shame about all those errands you lied about doing."],
  cloud: ["The sky looks like an HR email with no subject line.", "The sun called out. The clouds are covering its shift.", "It’s giving damp cardboard and unresolved tension.", "The sky is buffering. Nobody touch the router.", "The clouds are here for an intervention. The sun has refused to attend."]
};
async function getJSON(url) {
  const response = await fetch(url, { signal:AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error("Service unavailable");
  return response.json();
}
function info(code) { return conditionsByCode[code] || ["Conditions unavailable","—"]; }
function pick(list, previous) {
  const choices = list.filter((item) => item !== previous);
  return choices[Math.floor(Math.random() * choices.length)] || list[0];
}
function comedyGroup(c) {
  if (c.weather_code === 45 || c.weather_code === 48) return "fog";
  if ([71,73,75,77,85,86].includes(c.weather_code)) return "snow";
  if (c.weather_code >= 51) return "wet";
  if (c.temperature_2m >= 29) return "heat";
  if (c.temperature_2m <= 1) return "cold";
  return c.weather_code <= 1 ? "clear" : "cloud";
}
const risky = new Set([56,57,65,66,67,75,82,86,95,96,99]);
function weatherTake(current, previous) { return pick(takes[comedyGroup(current)], previous); }
window.WeatherDesk = Object.freeze({ getJSON, info, pick, risky, weatherTake });
})();
