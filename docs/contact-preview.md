# Contact preview

Astro builds the static pages. Cloudflare serves matching files first and routes /api/contact to worker.js. GET checks configuration presence only. POST requires an exact HTTPS hostname from the current environment’s CONTACT_HOSTS, the matching Origin and a single-use Turnstile token for action contact. The rate limit is five attempts per IP per minute per Cloudflare location, not a global quota. Siteverify and delivery errors never echo form data.

Run npm ci, npm run build and node --test. The tests use mocks. Astro dev alone does not serve the Worker.

Use Workers Builds with the non-production branch command npx wrangler preview. Confirm the Preview name in Cloudflare before setting secrets. The previews block supplies CONTACT_LIMIT and CONTACT_EMAIL. Keep production and Base secrets untouched. Confirm the fixed destination is Verified in Email Service and the sending domain is active. From this checkout run the following, substituting the actual preview name if different.

    npx wrangler preview secret put TURNSTILE_SECRET_KEY --name feature/contact-form

Enter the matching widget secret only at the hidden prompt. Check /api/contact on the feature hostname for HTTP 200, then submit one sample from /contact/. Confirm inbox receipt, sender, Reply-To and authentication before considering production. A successful response means acceptance only. To disable sending remove the individual Preview secret with wrangler preview secret delete using the same name. Never promote this preview configuration to production without review.

## Production launch checklist

1. Keep the feature preview secret separate. In Turnstile confirm the widget allows personal-site.simon-jackson01.workers.dev, sjackson.co.uk and www.sjackson.co.uk. Keep preview access during review.
2. Run npm run build, node --test and npx wrangler deploy --dry-run. Review the top-level CONTACT_HOSTS, CONTACT_EMAIL and CONTACT_LIMIT. The preview has its own hostname and rate limit namespace.
3. After approval, deploy the reviewed Worker with its static assets. Set TURNSTILE_SECRET_KEY for production through Cloudflare’s encrypted secret prompt. If using npx wrangler secret put TURNSTILE_SECRET_KEY --name personal-site, coordinate with the release because it can deploy a new version. Until the secret is present, sending remains disabled.
4. Check the Workers address first. Confirm GET /api/contact returns HTTP 200 and the widget enables Send. Attach both custom domains to personal-site and replace the existing LinkedIn redirects only during the approved cutover. Preserve mail DNS, MXroute, DMARC and unrelated redirects.
5. Check all three HTTPS addresses for navigation, /contact/ and /api/contact. Confirm an authorised sample arrives in the inbox. If needed, restore the previous Worker deployment and original web redirects. Removing the production secret disables submissions.
