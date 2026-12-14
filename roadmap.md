# Roadmap

- [x] Polish text, cards, number updates and daily/weekly habit animations; signed-in daily tick flow verified on desktop and phones, with no page overflow or runtime errors; 5 smoke tests pass.

- [x] Fix Cloudflare dependency installation and static deployment configuration; npm/Bun installation checks, 9 tests, browser routes, and Wrangler configuration dry-run pass. Actual Cloudflare deployment awaits the user's retry.
- [x] Address supplied Wrangler log: bypass automatic Vite rewriting, match existing `xroutine` Worker, and build assets before the deploy-only command; custom-build hook dry-run passes with a temporary fixture.

- [x] Align dashboard habit ticks and graph across browser sizes; verify real signed-in flow.
- [ ] Send Razorpay USD recurring request — blocked until an email sending account is connected.
- [ ] Verify monthly/yearly renewal after charge — requires Razorpay USD recurring approval and real renewal events.
- [ ] Send expiry reminders with payment links — requires owned sender domain setup.

- [x] Today's Plan & Focus = daily completion tasks
- [x] New To-Do tab with calendar view (working)
- [x] PDF: full website structure & how it works
- [x] Refer & Earn: invite friends, commission on their paid plan, wallet balance, payout requests (tested)
- [x] Admin panel: all users, charges, plans, referrals, balances, payout requests, live overview
- [x] Real online checkout (Razorpay) — ₹49 for 1 month of Pro, verified on server
- [x] USD pricing: monthly, yearly, student (admin-approved), lifetime (capped 100)
- [x] Admin Revenue tab + Razorpay missed-payment sync; landing Pricing section; sidebar Go Pro card for free/trial users
- [x] Admin panel redesign to match reference (sidebar, stat cards w/ sparklines, page views chart, traffic sources, top pages, recent users/payments)
- [x] Google sign-in keys in admin panel — declined (cannot work), user told to use Cloud auth settings
