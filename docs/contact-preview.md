# Contact preview

Astro builds the static pages. Cloudflare serves matching files first and routes /api/contact to worker.js. GET checks configuration presence only. POST requires the exact HTTPS feature preview, the matching Origin and a single-use Turnstile token for action contact. The rate limit is five attempts per IP per minute per Cloudflare location, not a global quota. Siteverify and delivery errors never echo form data.

Run npm ci, npm run build and node --test. The tests use mocks. Astro dev alone does not serve the Worker.

Use Workers Builds with the non-production branch command npx wrangler preview. Confirm the Preview name in Cloudflare before setting secrets. The previews block supplies CONTACT_LIMIT and CONTACT_EMAIL. Keep production and Base secrets untouched. Confirm the fixed destination is Verified in Email Service and the sending domain is active. From this checkout run the following, substituting the actual preview name if different.

    npx wrangler preview secret put TURNSTILE_SECRET_KEY --name feature-contact-form

Enter the matching widget secret only at the hidden prompt. Check /api/contact on the feature hostname for HTTP 200, then submit one sample from /contact/. Confirm inbox receipt, sender, Reply-To and authentication before considering production. A successful response means acceptance only. To disable sending remove the individual Preview secret with wrangler preview secret delete using the same name. Never promote this preview configuration to production without review.
