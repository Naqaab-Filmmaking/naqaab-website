/**
 * `npm run dev:test`: the site on this computer without the live database.
 * Use it to try the Studio. Everything is saved in `.data/`, never on the live site or in its permanent log.
 */
Object.assign(process.env, { SUPABASE_URL: "", SUPABASE_SECRET_KEY: "" });
process.argv = [process.argv[0], "next", "dev", ...process.argv.slice(2)];
await import("../node_modules/next/dist/bin/next");
