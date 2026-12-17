# uae-kit

Validators and calculators for UAE-specific data, in TypeScript. Zero dependencies, fully typed, works in Node and the browser.

- **Emirates ID**: structure and check digit, with formatting
- **IBAN**: UAE format and the mod-97 check, with bank code and account number
- **TRN**: VAT registration number format
- **Mobile numbers**: accepts however people type them, returns E.164
- **End-of-service gratuity**: the Labour Law formula, including part years and the two-year cap
- **Working week**: weekends for the federal and Sharjah calendars, before and after the 2022 change

I kept writing these same checks in every business app I built in the UAE, so I put them in one place with tests.

## Install

```sh
npm install github:devxA7med/uae-kit
```

Requires Node 18 or newer. ESM only.

## Usage

Every `validate*` function returns `{ valid: true, ...parts }` or `{ valid: false, reason }`, so you can show the reason to a user or branch on it. Each has an `is*` shortcut that returns a boolean.

### Emirates ID

```ts
import { validateEmiratesId, isEmiratesId } from "uae-kit";

validateEmiratesId("784-1990-1234567-6");
// { valid: true, digits: "784199012345676", formatted: "784-1990-1234567-6", birthYear: 1990 }

validateEmiratesId("784-1990-1234567-7");
// { valid: false, reason: "check digit does not match" }

isEmiratesId("784199012345676"); // true
```

### IBAN

```ts
import { validateUaeIban } from "uae-kit";

validateUaeIban("ae07 0331 2345 6789 0123 456");
// {
//   valid: true,
//   iban: "AE070331234567890123456",
//   formatted: "AE07 0331 2345 6789 0123 456",
//   bankCode: "033",
//   accountNumber: "1234567890123456"
// }
```

### TRN

```ts
import { validateTrn } from "uae-kit";

validateTrn("100 1234 5678 9003");
// { valid: true, digits: "100123456789003", formatted: "100-1234-5678-9003" }
```

### Mobile numbers

```ts
import { validateUaeMobile } from "uae-kit";

validateUaeMobile("00971 50 123 4567");
// { valid: true, e164: "+971501234567", national: "050 123 4567", prefix: "50" }

validateUaeMobile("0401234567");
// { valid: false, reason: "40 is not a UAE mobile prefix" }
```

Accepted prefixes are `50, 52, 54, 55, 56, 58`. If a new range opens before this package catches up, pass your own: `validateUaeMobile(input, { prefixes: [...] })`.

### End-of-service gratuity

```ts
import { calculateGratuity } from "uae-kit";

calculateGratuity({
  basicMonthlySalary: 8000,
  startDate: new Date(2019, 2, 1),
  endDate: new Date(2026, 11, 16),
});
// {
//   eligible: true,
//   serviceDays: 2848,
//   serviceYears: 7.80,
//   dailyWage: 266.67,
//   amount: 50421.92,
//   capped: false
// }
```

The formula follows Article 51 of Federal Decree-Law No. 33 of 2021 for full-time private-sector employees:

- nothing before one full year of service
- 21 days of basic wage for each of the first five years
- 30 days of basic wage for each year after that
- part years pro rata
- capped at two years of basic wage
- unpaid leave (`unpaidLeaveDays`) does not count as service

### Working week

```ts
import { isUaeWeekend, addUaeWorkingDays } from "uae-kit";

isUaeWeekend(new Date("2026-12-19T12:00:00+04:00")); // true (Saturday)
isUaeWeekend(new Date("2026-12-18T12:00:00+04:00"), { rule: "sharjah" }); // true (Friday)

addUaeWorkingDays(new Date("2026-12-17T12:00:00+04:00"), 2);
// Monday 21 December: skips Saturday and Sunday
```

Days are read in UAE time (UTC+4) wherever your code runs. Dates before 1 January 2022 use the old Friday and Saturday weekend. Public holidays change every year, so pass them yourself with `{ holidays: [...] }`.

## What this does not do

- **It checks format, not existence.** A well-formed Emirates ID, IBAN or TRN may still never have been issued. Use the ICP, your bank or the Federal Tax Authority to verify a real one.
- **The gratuity figure is an estimate.** DIFC and ADGM have their own rules, and part-time work and individual contracts change the result. It is not legal advice.
- **Private companies set their own weekends.** The working-week helpers follow the government calendars.

## Development

```sh
pnpm install
pnpm typecheck
pnpm test
pnpm build
```

Found a number this rejects that it shouldn't, or a rule that has changed? Open an issue with the example and a source.

## License

MIT
