# Customer accounts

Customer login: `/customer-login`. Signed-in welcome area: `/customer-account`.

Anyone may request an account with their name/email. WordPress creates a customer with no staff capabilities and pending status. Requests require the existing reCAPTCHA v3 verification and explicit account consent. Rob reviews requests in **WordPress → Tools → Customer accounts**. Approval sends a single-use WordPress password-setup link to the customer's email. Completing that link verifies their email. Pending and suspended accounts cannot log in. Approval can be suspended immediately.

This release provides account request, approval, email verification, password setup/recovery, sign-in and sign-out. **It does not automatically attach or expose existing enquiries or documents, and it is not a case-management portal.** Customers can use the existing enquiry and private upload flow. Linking files and customer downloads is a separate feature requiring explicit file ownership checks.

The existing Gravity Forms server credential authenticates server-to-server calls under `gf/v2/fournier-accounts/`; all bridge routes require `manage_options`. There is no public WordPress registration endpoint or privileged credential in browser code. WordPress handles password hashes and native session tokens. The website stores the session in a 12-hour `__Host-` Secure/HttpOnly/SameSite=Strict cookie. No browser localStorage tokens. Account writes require an exact same-origin JSON request; no redirect destinations come from user input. Password reset grants use a URL fragment, scrubbed on load. Account pages use no-store/noindex/no-referrer headers and are excluded from the sitemap and Analytics allowlist.

Install the `wordpress/fournier-customer-accounts` plugin after a verified production backup. Activation leaves accounts disabled. Confirm the bridge via `/api/customer-account` (`available:true`, `enabled:false`), then enable through Tools → Customer accounts. Reuse existing website GF/reCAPTCHA environment settings; no new app or service required. Disable in WordPress for rollback, revoke sessions if necessary, then revert the website commit. Do not remove users or documents as a rollback shortcut.

Verification: isolated WordPress tests in `wordpress/tests/customer-accounts.php`; run with the existing local Playground runner mounting the plugin as `/plugin` and tests as `/tests/tests.php`. All test emails must be intercepted. Frontend functional tests use mocked responses. Do not create real customer accounts or send test approval emails without authorization.
