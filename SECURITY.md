# Security

## Reporting a vulnerability

Please **don't open a public issue**. Email the club at naqaabfilms.mit@manipal.edu with the subject "Security", or message the project lead directly. Include the page/endpoint, steps to reproduce and the impact. We aim to reply within 3 days.

## What we protect

- **Personal data** from the waitlist and event registrations (name, email, phone, college). It lives in Supabase, accessed only server-side with the secret key. Never log it, never expose it to the browser, never commit exports.
- **Member accounts.** Only the fields the site needs are stored. Passwords are hashed with scrypt, five wrong tries lock an account for 15 minutes, and changing a password signs out other devices. The club spreadsheet and `.data/` must never be committed.
- **Secrets:** `AUTH_SECRET`, `SUPABASE_SECRET_KEY`. Only in the host's environment variables and local `.env.local`. Rotate immediately if one is ever committed or shared.
- **Member sessions:** HMAC-signed cookies; `httpOnly`, `secure` in production, `sameSite=lax`.
- **The Studio** can change the whole site. [STUDIO.md](STUDIO.md#giving-and-removing-access) explains its sign-in, its permanent log and the log's one limit.
- **Demo accounts** are refused in production unless `ALLOW_DEMO_LOGIN=true`, which must never be set on the live site.

## Practices

- Validate every input on the server; return field-level errors, never stack traces.
- Dependabot alerts and security updates stay enabled; review them weekly.
- Access is least-privilege: give people the lowest role that lets them do their job; Supabase keys are shared only with maintainers.
