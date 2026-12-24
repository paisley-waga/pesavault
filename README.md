# PesaVault

A digital wallet and savings app inspired by everyday money use in Kenya.

**Live demo:** https://pesavault.vercel.app

> **Demo project.** M-Pesa, Paybill, Till and Visa features are simulated. No real money moves, and there is no Safaricom Daraja integration. Please don't enter real personal or payment details.

## Two modes

| | Live demo | Database mode (local) |
|---|---|---|
| Data stored in | Browser `localStorage` | PostgreSQL |
| Accounts and login | No | Yes |
| Balances checked by | Browser, plus a simulated transfer route | Server and database |

## Features

- Wallet balance with a KES / USD view and balance hiding
- Send money, Till and Paybill payments (simulated)
- Savings vaults with goals, locking, PIN-confirmed unlocking and illustrative interest rates
- Virtual Visa card with PIN reveal and freeze (simulated)
- Activity feed with digital receipts and CSV export
- Spending analytics

The demo PIN is `2540`. It is checked in the browser and is **not** a security control.

### Database mode

- Registration and login, with passwords hashed using `scrypt`
- Sessions stored in the database and sent in `HttpOnly` cookies
- Vaults, payments and transaction history scoped to the logged-in user
- Money stored as whole cents (`BigInt`)
- Balance changes and their transaction records saved in one database transaction
- Idempotency keys so a repeated request doesn't move money twice

## Tech stack

Next.js (App Router), React, TypeScript, Tailwind CSS, PostgreSQL, Prisma 6, Vitest, Vercel.

## Run it locally

You need Node.js 22 and PostgreSQL.

1. Install the packages:

   ```bash
   git clone https://github.com/paisley-waga/pesavault.git
   cd pesavault
   npm install
   ```

2. Create a `.env` file with your own database details:

   ```env
   DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/pesavault?schema=public"
   ```

3. Create a `.env.local` file to turn on database mode:

   ```env
   NEXT_PUBLIC_USE_DB=1
   ```

4. Create the tables and start the app:

   ```bash
   npx prisma migrate dev
   npm run dev
   ```

5. Open http://localhost:3000/login and create a demo account. A new wallet starts at KES 0, so set a test balance with `npx prisma studio` (values are in cents).

## Tests

```bash
npm test
```

Unit tests cover vault calculations, password hashing and payment validation. The API routes and screens have been checked by hand only.

## Known limitations

- The authentication and money routes are switched off in production.
- There is no hosted database yet.
- Money in (payday and receiving) is simulated, with no payment verification.
- Login attempt limits are held in memory, and registration has no rate limit.
- There is no double-entry ledger, email verification or password reset.
- Vault lock terms are labels and don't yet enforce a lock date.
- The project has not had a security review.

## License

MIT
