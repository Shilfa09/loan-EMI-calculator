const SCENARIO_KEY = "emi:scenarios";
const SETTINGS_KEY = "emi:settings";

export function getScenarios() {
  try { return JSON.parse(localStorage.getItem(SCENARIO_KEY)) || []; }
  catch { return []; }
}
export function saveScenario(scenario) {
  const scenarios = getScenarios();
  scenarios.unshift({ ...scenario, id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()), savedAt: new Date().toISOString() });
  localStorage.setItem(SCENARIO_KEY, JSON.stringify(scenarios));
  return scenarios;
}
export function getScenario(id) { return getScenarios().find(item => item.id === id); }
export function getSettings() {
  try { return JSON.parse(localStorage.getItem(SETTINGS_KEY)) || { foir: 40, currency: "INR", roundMode: "nearest-rupee" }; }
  catch { return { foir: 40, currency: "INR", roundMode: "nearest-rupee" }; }
}
export function saveSettings(settings) { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); }
