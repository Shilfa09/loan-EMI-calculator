export const money = value => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Math.round(value || 0));
export const compactMoney = value => {
  const n = Math.round(value);
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(2)}Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(2)}L`;
  return money(n);
};
export function drawDoughnut(canvas, principal, interest) {
  const ctx = canvas.getContext("2d"), dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth || 340, h = 220;
  canvas.width = w * dpr; canvas.height = h * dpr; ctx.scale(dpr, dpr);
  const total = principal + interest || 1, cx = w / 2, cy = h / 2, radius = 82;
  let start = -Math.PI / 2;
  [[principal, "#0e8b78"], [interest, "#efb85c"]].forEach(([value, color]) => {
    const end = start + value / total * Math.PI * 2;
    ctx.beginPath(); ctx.arc(cx, cy, radius, start, end); ctx.arc(cx, cy, radius - 23, end, start, true);
    ctx.closePath(); ctx.fillStyle = color; ctx.fill(); start = end;
  });
}
export function drawLineChart(canvas, baseRows, extraRows) {
  const ctx = canvas.getContext("2d"), dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth || 600, h = 150;
  canvas.width = w * dpr; canvas.height = h * dpr; ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);
  const max = Math.max(1, baseRows.at(-1)?.interestTotal || baseRows.reduce((s,r)=>s+r.interest,0));
  const series = [{rows:baseRows,color:"#a8b5bc"},{rows:extraRows,color:"#0e8b78"}];
  series.forEach(({rows,color}) => {
    let total = 0; const points = rows.map((r,i)=>{total+=r.interest;return [12+(i/Math.max(rows.length-1,1))*(w-24),h-12-(total/max)*(h-28)];});
    if (!points.length) return;
    ctx.beginPath(); points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y)); ctx.strokeStyle=color;ctx.lineWidth=2.5;ctx.stroke();
  });
  ctx.strokeStyle="#dfe7e8";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(10,h-12);ctx.lineTo(w-8,h-12);ctx.stroke();
}
export function renderRows(tbody, rows, page, pageSize) {
  tbody.innerHTML = "";
  const start = (page - 1) * pageSize;
  rows.slice(start, start + pageSize).forEach(row => {
    const tr = document.createElement("tr");
    [row.month, money(row.opening), money(row.emi), money(row.interest), money(row.principal), money(row.closing)].forEach(value => {
      const td = document.createElement("td"); td.textContent = value; tr.append(td);
    });
    tbody.append(tr);
  });
}
