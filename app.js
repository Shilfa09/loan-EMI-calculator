import { getScenarios, saveScenario, getScenario, getSettings, saveSettings } from "./storage.js";
import { money, compactMoney, drawDoughnut, drawLineChart, renderRows } from "./ui.js";

const $ = id => document.getElementById(id);
const PAGE_SIZE = 12;
let baseSchedule = [], prepaySchedule = [], currentPage = 1, currentState = {};
const round = n => Math.round(n);
const number = id => Number($(id).value) || 0;

export function emiFor(P, annualRate, n) {
  const r = annualRate / 1200;
  if (r === 0) return round(P / n);
  const factor = Math.pow(1 + r, n);
  return round(P * r * factor / (factor - 1));
}
export function schedule(P, annualRate, n, emi = emiFor(P, annualRate, n), prepay = {}) {
  const r = annualRate / 1200, rows = [];
  let balance = P, interestTotal = 0, totalPaid = 0;
  for (let month = 1; month <= n + 480 && balance > 0; month++) {
    const opening = balance, interest = round(opening * r);
    const extra = Math.max(0, Number(prepay.monthly) || 0) + (month === Number(prepay.lumpMonth) ? Math.max(0, Number(prepay.lump) || 0) : 0);
    const regularPrincipal = Math.max(0, emi - interest);
    const principal = month >= n ? balance : Math.min(balance, regularPrincipal + extra);
    const actualPayment = Math.min(balance + interest, interest + principal);
    balance = Math.max(0, opening - principal);
    interestTotal += interest; totalPaid += actualPayment;
    rows.push({ month, opening, emi: actualPayment, interest, principal, closing: balance, extra: Math.min(extra, Math.max(0, principal - Math.min(balance + principal, regularPrincipal))) });
    if (month >= n && balance > 0 && regularPrincipal <= 0 && extra <= 0) break;
  }
  return { rows, months: rows.length, interestTotal, totalPaid, emi };
}
export function affordableLoan(maxEmi, annualRate, n) {
  const r = annualRate / 1200;
  if (r === 0) return round(maxEmi * n);
  return round(maxEmi * (Math.pow(1 + r, n) - 1) / (r * Math.pow(1 + r, n)));
}
function readInputs() {
  return { principal:number("loan-amount-number"), rate:number("interest-rate"), months:number("tenure-months"), fee:number("processing-fee"), insurance:number("insurance") };
}
function valid(s) {
  if (s.principal <= 0) return "Loan amount must be greater than zero.";
  if (s.rate < 0 || s.rate > 36) return "Interest rate must be between 0% and 36%.";
  if (!Number.isInteger(s.months) || s.months < 1 || s.months > 480) return "Tenure must be between 1 and 480 whole months.";
  if (s.fee < 0 || s.insurance < 0) return "Fees and insurance cannot be negative.";
  return "";
}
function updateTenure(source) {
  if (source === "years") $("tenure-months").value = Math.round(number("tenure-years") * 12);
  else $("tenure-years").value = (number("tenure-months") / 12).toFixed(2).replace(/\.?0+$/, "");
  if (number("tenure-months") > 480) $("tenure-months").value = 480;
  if (number("tenure-months") < 1 && $("tenure-months").value !== "") $("tenure-months").value = 1;
}
function updateMain() {
  const s = readInputs(), error = valid(s); $("validation-message").textContent = error;
  if (error) return;
  currentState = s;
  const emi = emiFor(s.principal, s.rate, s.months);
  baseSchedule = schedule(s.principal, s.rate, s.months, emi);
  const interest = baseSchedule.interestTotal, total = baseSchedule.totalPaid;
  $("amount-label").textContent = money(s.principal);
  $("emi-result").textContent = money(emi); $("hero-emi").textContent = money(emi);
  $("principal-result").textContent = money(s.principal); $("interest-result").textContent = money(interest);
  $("total-result").textContent = money(total); $("ratio-result").textContent = `${(interest / s.principal * 100).toFixed(2)}%`;
  $("effective-result").textContent = money(total + s.fee + s.insurance);
  $("footer-total").textContent = money(total + s.fee + s.insurance);
  $("chart-interest").textContent = compactMoney(interest);
  $("legend-principal").textContent = `${(s.principal/(s.principal+interest)*100).toFixed(1)}%`;
  $("legend-interest").textContent = `${(interest/(s.principal+interest)*100).toFixed(1)}%`;
  drawDoughnut($("repayment-chart"), s.principal, interest);
  renderYearSummary(baseSchedule.rows);
  currentPage = 1; renderSchedule();
  updatePrepayment(); updateEligibility(); updateOffers();
}
function renderYearSummary(rows) {
  const years = {};
  rows.forEach(row => { const y = Math.ceil(row.month / 12); years[y] ||= { principal:0, interest:0 }; years[y].principal += row.principal; years[y].interest += row.interest; });
  $("year-summary").innerHTML = "";
  Object.entries(years).forEach(([year, values]) => {
    const tr = document.createElement("tr");
    [ `Year ${year}`, money(values.principal), money(values.interest) ].forEach(value => { const td=document.createElement("td");td.textContent=value;tr.append(td); });
    $("year-summary").append(tr);
  });
}
function renderSchedule() {
  const pages = Math.max(1, Math.ceil(baseSchedule.rows.length / PAGE_SIZE));
  currentPage = Math.min(currentPage, pages);
  renderRows($("schedule-body"), baseSchedule.rows, currentPage, PAGE_SIZE);
  $("schedule-count").textContent = `${baseSchedule.months} monthly payments`;
  $("page-label").textContent = `Page ${currentPage} of ${pages}`;
  $("prev-page").disabled = currentPage === 1; $("next-page").disabled = currentPage === pages;
}
function updatePrepayment() {
  const extra = Math.max(0, number("extra-monthly")), lump = Math.max(0, number("lump-sum")), lumpMonth = Math.max(1, number("lump-month"));
  prepaySchedule = schedule(currentState.principal, currentState.rate, currentState.months, emiFor(currentState.principal,currentState.rate,currentState.months), {monthly:extra,lump,lumpMonth});
  const saved = Math.max(0, baseSchedule.interestTotal - prepaySchedule.interestTotal);
  $("interest-saved").textContent = money(saved); $("months-saved").textContent = Math.max(0,baseSchedule.months-prepaySchedule.months);
  $("new-tenure").textContent = `${prepaySchedule.months} months`;
  drawLineChart($("prepay-chart"), baseSchedule.rows, prepaySchedule.rows);
}
function updateEligibility() {
  const income = Math.max(0,number("monthly-income")), existing = Math.max(0,number("existing-emi")), foir = number("foir");
  const maxEmi = Math.max(0, income * foir / 100 - existing), loan = affordableLoan(maxEmi,currentState.rate,currentState.months);
  $("foir-label").textContent = `${foir}%`; $("max-emi").textContent = money(maxEmi); $("max-loan").textContent = money(loan);
  $("emi-ratio").textContent = income ? `${(existing/income*100).toFixed(1)}%` : "—";
  $("foir-bar").style.width = `${Math.min(100,foir)}%`;
  $("eligibility-note").textContent = income ? `Maximum total EMI budget is ${money(income*foir/100)} per month, including existing EMIs.` : "Enter a monthly income greater than zero to estimate eligibility.";
}
function effectiveAnnualCost(principal, fee, emi, months) {
  const net = principal - fee;
  if (net <= 0) return 0;
  let low=0, high=1;
  for(let i=0;i<100;i++){const mid=(low+high)/2;let pv=0;for(let m=1;m<=months;m++)pv+=emi/Math.pow(1+mid,m);if(pv>net)low=mid;else high=mid;}
  return (Math.pow(1+(low+high)/2,12)-1)*100;
}
function updateOffers() {
  const offers = [0,1,2].map(i => {
    const get = key => document.querySelector(`[data-offer="${i}"][data-key="${key}"]`).value;
    return {bank:get("bank").trim()||`Offer ${i+1}`,amount:Number(get("amount")),rate:Number(get("rate")),tenure:Number(get("tenure")),fee:Number(get("fee"))};
  }).filter(o => o.amount>0 && o.rate>=0 && o.rate<=36 && o.tenure>=1 && o.tenure<=480 && o.fee>=0);
  const results=offers.map(o=>{const e=emiFor(o.amount,o.rate,o.tenure),sch=schedule(o.amount,o.rate,o.tenure,e);return {...o,emi:e,interest:sch.interestTotal,cost:sch.totalPaid+o.fee,annual:effectiveAnnualCost(o.amount,o.fee,e,o.tenure)};});
  const cheapest=Math.min(...results.map(x=>x.cost));$("offer-results").innerHTML="";
  results.forEach(o=>{const tr=document.createElement("tr");if(o.cost===cheapest)tr.className="best-offer";[o.bank,money(o.emi),money(o.interest),money(o.cost),`${o.annual.toFixed(2)}% ${o.cost===cheapest?" · BEST COST":""}`].forEach((v,i)=>{const td=document.createElement("td");td.textContent=v; if(i===4&&o.cost===cheapest)td.className="best-tag";tr.append(td);});$("offer-results").append(tr);});
}
function exportCSV() {
  const headings=["Month","Opening Balance","EMI Paid","Interest","Principal","Closing Balance"];
  const lines=[headings.join(","),...baseSchedule.rows.map(r=>[r.month,r.opening,r.emi,r.interest,r.principal,r.closing].join(","))];
  const blob=new Blob([lines.join("\n")],{type:"text/csv;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download="loan-amortisation-schedule.csv";a.click();URL.revokeObjectURL(url);
}
function refreshSavedList() {
  const select=$("saved-scenarios"),old=select.value;select.innerHTML='<option value="">Load a saved scenario...</option>';
  getScenarios().forEach(s=>{const option=document.createElement("option");option.value=s.id;option.textContent=s.name;select.append(option);});
  if(old)select.value=old;
}
function saveCurrentScenario() {
  const name=$("scenario-name").value.trim();if(!name){$("save-message").textContent="Please enter a name for this scenario.";return;}
  const s=readInputs(),scenario={name,...s,income:number("monthly-income"),existingEmi:number("existing-emi"),foir:number("foir"),prepay:{monthly:number("extra-monthly"),lump:number("lump-sum"),lumpMonth:number("lump-month")}};
  saveScenario(scenario);refreshSavedList();$("save-message").textContent="Scenario saved in this browser.";
}
function loadCurrentScenario() {
  const s=getScenario($("saved-scenarios").value);if(!s)return;
  $("loan-amount-number").value=s.principal;$("loan-amount").value=Math.min(10000000,Math.max(10000,s.principal));
  $("interest-rate").value=s.rate;$("tenure-months").value=s.months;$("tenure-years").value=(s.months/12).toFixed(2);
  $("processing-fee").value=s.fee;$("insurance").value=s.insurance||0;$("monthly-income").value=s.income;$("existing-emi").value=s.existingEmi;$("foir").value=s.foir||getSettings().foir;
  $("extra-monthly").value=s.prepay?.monthly||0;$("lump-sum").value=s.prepay?.lump||0;$("lump-month").value=s.prepay?.lumpMonth||1;updateMain();
  $("save-message").textContent=`Loaded "${s.name}".`;
}
function init() {
  const settings=getSettings();$("foir").value=settings.foir;
  $("loan-amount").addEventListener("input",()=>{$("loan-amount-number").value=$("loan-amount").value;updateMain();});
  $("loan-amount-number").addEventListener("input",()=>{$("loan-amount").value=Math.min(10000000,Math.max(10000,number("loan-amount-number")));updateMain();});
  ["interest-rate","processing-fee","insurance"].forEach(id=>$(id).addEventListener("input",updateMain));
  $("tenure-years").addEventListener("input",()=>{updateTenure("years");updateMain();});
  $("tenure-months").addEventListener("input",()=>{updateTenure("months");updateMain();});
  ["extra-monthly","lump-sum","lump-month"].forEach(id=>$(id).addEventListener("input",updatePrepayment));
  ["monthly-income","existing-emi","foir"].forEach(id=>$(id).addEventListener("input",()=>{if(id==="foir")saveSettings({foir:number("foir"),currency:"INR",roundMode:"nearest-rupee"});updateEligibility();}));
  $("offer-inputs").addEventListener("input",updateOffers);
  $("prev-page").addEventListener("click",()=>{currentPage--;renderSchedule();});
  $("next-page").addEventListener("click",()=>{currentPage++;renderSchedule();});
  $("csv-button").addEventListener("click",exportCSV);
  $("print-button").addEventListener("click",()=>window.print());$("print-top").addEventListener("click",()=>window.print());
  $("save-scenario").addEventListener("click",saveCurrentScenario);$("load-scenario").addEventListener("click",loadCurrentScenario);
  refreshSavedList();updateMain();
}
init();
