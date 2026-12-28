# Portfolio administration

The current Supabase project has the verified-owner policy and draft and published rows in portfolio_content. The contact and media migrations in this folder follow that baseline. The browser uses a publishable key and authenticated sessions. No privileged key belongs in the frontend.

At /admin/ choose first visit and verify the owner email before signing in. Ensure the Supabase Auth site URL points to the approved site before rollout. A draft stays private until the owner selects Preview, Publish changes and Confirm publication. Publishing changes the shared Supabase content read by connected builds. Each new session requires sign-in. Uploaded files remain private unless their paths appear in the published site record.

The contact form stores submissions in the owner inbox. The optional email relay is not deployed. It requires a configured Resend account, a verified sender, explicit approval for external message delivery and Vault secrets named portfolio_resend_key and portfolio_sender. Test delivery separately. Stored messages remain available independently of mail status.

Run tests/smoke.py and tests/review.py against the static export using BASE_URL with a trailing slash and CHROME_PATH. The browser fixtures intercept Supabase requests. They do not prove live auth, email delivery, storage or publication.
