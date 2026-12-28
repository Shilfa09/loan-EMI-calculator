# LoanWise — Loan and EMI Calculator

A responsive, offline-first finance calculator built with **HTML5, CSS3 and vanilla JavaScript ES modules**. No framework, CSS framework, server, database or API is required.

## Live links
- Netlify: Add your deployed URL here.
- Vercel: Add your deployed URL here.

## Team
| Member | Responsibility |
|---|---|
| Member 1 | EMI formula, amortisation and testing |
| Member 2 | Interface, responsive styling and accessibility |
| Member 3 (if applicable) | Prepayment, comparison, documentation and QA |

Replace the placeholders with your actual team details and work split.

## Features
- Reducing-balance EMI calculator, including 0% interest.
- Linked tenure in years and months; input validation.
- Month-wise amortisation with final-payment adjustment and year-wise summary.
- Principal/interest doughnut visualisation drawn with the Canvas API.
- Prepayment simulator for monthly extras and a one-time lump sum.
- Interest and month savings, plus cumulative interest comparison.
- Three-offer comparison with total cost and approximate annualised cost.
- FOIR-based eligibility estimate and maximum affordable loan.
- CSV schedule export, browser print/PDF and localStorage saved scenarios.
- Mobile-first layout with responsive styles for narrow and wide screens.

## Folder structure
```text
loan-emi-calculator/
├── index.html
├── css/
│   ├── style.css
│   └── responsive.css
├── js/
│   ├── app.js
│   ├── storage.js
│   └── ui.js
├── assets/
│   ├── images/
│   ├── icons/
│   └── fonts/
├── data/
│   └── seed.json
├── README.md
├── .gitignore
├── netlify.toml
└── vercel.json
```

## How to run
1. Download or clone this folder.
2. Open the folder in VS Code.
3. Run with the VS Code **Live Server** extension (recommended), or use `python -m http.server 5500` and visit `http://localhost:5500`.
4. Internet is not needed. The project uses system fonts and performs all calculations in the browser.

## Formula and rounding
For principal `P`, monthly rate `r = annualRate / 1200`, and number of instalments `n`:

`EMI = P × r × (1+r)^n / ((1+r)^n − 1)`

For 0% interest, `EMI = P / n`. The regular EMI is rounded to the nearest rupee. Each month's interest is rounded to the nearest rupee; the final payment is adjusted to the exact remaining principal plus that month's interest, so the closing balance becomes ₹0. The schedule loop caps at `n + 480` months as a safety limit.

## Worked example / test cases
- ₹10,00,000 at 9% p.a. for 60 months: EMI is approximately ₹20,758. The schedule should end at ₹0.
- 0% rate: principal is divided evenly across the selected months, with the last instalment adjusted for rounding.
- 1-month tenure: final payment clears principal and interest in one row.
- Prepayment: extra monthly and lump-sum payments reduce principal and shorten the payoff period.
- Oversized lump sum: principal repayment is capped at the outstanding balance.
- Validation: amount > ₹0, annual rate 0–36%, tenure 1–480 whole months, fees and insurance non-negative.

## Export and print
Use **Export CSV** to download the current amortisation schedule. Use **Print schedule** or the header's **Print plan** button and select “Save as PDF” in the browser print dialog.

## Deployment
### Netlify
Deploy the project folder as a static site (or connect its Git repository). The included `netlify.toml` publishes the root directory.

### Vercel
Import the Git repository or run `vercel` from the project folder. The included `vercel.json` configures a static deployment.

## Git workflow
Use a shared repository, feature branches and pull requests. Commit continuously with meaningful messages, for example:
- `feat: add EMI calculation and input validation`
- `feat: generate amortisation schedule`
- `feat: add prepayment simulator`
- `style: make calculator responsive`
- `docs: add formula and test cases`

Each team member should make at least two meaningful commits per week as required by the brief.

## Screenshots
Add your own screenshots here after running the project:
- `assets/images/calculator-screen.png`
- `assets/images/schedule-screen.png`

## Important note
This is an educational estimate, not a lender quote or financial advice. Actual EMI, fees, insurance, taxes, rounding and prepayment conditions vary by lender and loan agreement. Verify all figures with the lender.
