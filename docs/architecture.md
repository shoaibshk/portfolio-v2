# PORT-7 · Preview architecture and rollback

**Decision proposal** · Keep production on the existing GitHub Pages site throughout development. Use a separate preview URL for portfolio-v2. No DNS or hosting changes have been made.

## Options

| Option | Benefits | Constraints |
| --- | --- | --- |
| Static export on a separate Pages preview | Simple deployment and no application server | Public preview exposure depends on settings. Server features require another service. |
| Next.js and TypeScript on Vercel | Supports previews and later server routes | Confirm access controls, plan eligibility and usage limits before enabling. |
| Add Supabase for owner editing | Authenticated drafts and file storage | Adds permissions, backup and usage costs. Defer until editing needs justify it. |

Start with versioned project content, optimized images and a separate PDF. Generate the homepage and project routes from approved records. Keep the initial build independent of paid APIs. Review service limits before enabling paid features.

## Preview checks

1. Build a feature branch. Check types, broken links and missing project fields.
2. Deploy to an isolated preview with no production credentials or custom domain. Protect unpublished work with access controls.
3. Verify direct project URLs, mobile navigation, keyboard focus, PDF download and contact links. Record the tested commit and results.
4. Before launch, record existing DNS values, TTL, Pages domain configuration and last working commit privately. Confirm the owner’s launch decision.

## Recovery rehearsal

Deploy two revisions to staging. Restore the first and repeat the checks above. Record elapsed time and failures. Rehearsal pending.

If a release breaks HTTPS, project navigation, contact or résumé access, restore the last verified deployment. For a hosting migration failure, restore the saved DNS and original Pages domain configuration. Verify both apex and www over HTTPS after propagation. Record the incident and retest before attempting another launch.
