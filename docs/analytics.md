# Website enquiry measurement

The website uses the existing GA4 property `486987040`, web stream `10753961508`, measurement ID `G-SS8192TLL0`. No extra account, app connection or Tag Manager container is required.

## Events

- `icbc_enquiry_success`: form 8, service exactly `ICBC Total Loss Offer Review`, and backend `is_valid === true`. Registered as a GA4 key event, once per event, without a default monetary value. It fires in the submission response handler, never in a confirmation-render effect, on validation errors, on unknown network outcomes, or when resuming document uploads.
- `phone_click`: activation of a link to the company's public number, 778-908-2804. This measures a click, not a connected call. Keep it separate from successful enquiries.
- `page_view`: manual page view for a known public route, with fixed title, sanitized public URL and built-in `content_group`.

Use GA4 event reports for the two distinct actions. Use landing-page and traffic-acquisition reports to examine organic search visits and enquiry key events. A phone click and a form submission may be the same person; do not add them together as unique clients. Enquiries submitted by visitors who decline analytics or block the tag remain in WordPress but will not appear in Analytics.

## Privacy and visitor choice

The tag loads only after an affirmative optional analytics choice. Declining analytics does not affect forms, private uploads or telephone links. The footer's Analytics preferences control can change the choice. Do Not Track and Global Privacy Control prevent tracking. The preference is stored locally; optional GA cookies are cleared when analytics is declined.

No form values, customer names, email addresses, VINs, claim numbers, response dates, messages, document tokens, file names, extracted fields or enquiry references are passed as measurement parameters. Public routes and titles are allowlisted in `src/lib/analytics.ts`; URL query strings and fragments are excluded. Referrers are reduced to known public site paths or recognized search-engine origins. Advertising storage, ad user data, ad personalization and Google signals are not enabled.

**Keep enhanced measurement disabled for this stream.** Automatic form interactions, history page views, outbound links and file-download measurement can bypass the explicit data filter or miscount a form attempt as a successful enquiry. Google’s admin health tool flags this intentional setting as a diagnostic. Manual page views and explicit events are used instead. New public page families need an entry in the route allowlist if they should be measured.

## Verification

`tests/analytics.test.mjs` checks data filtering, strict success conditions and phone-link matching. The isolated browser checks under ignored `.qa/analytics/` intercept submissions and Analytics requests so synthetic tests do not create customer entries, send email or inflate conversions. Production checks should use interception for synthetic success events. A real consenting page visit may be used to verify delivery; never present a synthetic conversion as a customer lead.
