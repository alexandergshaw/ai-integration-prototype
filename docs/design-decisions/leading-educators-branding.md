# Leading Educators branding for Inquiry

## Decision

Apply the supplied palette and four-size Poppins scale through Inquiry's global stylesheet. Use its shared component stylesheet for the access form, step navigation, support panels, evidence, and decision trail. Use the Leading Educators name as text in the shared brand component until an approved logo is supplied. Retain Inquiry's prototype label and endorsement disclaimer.

On narrow screens, use a single-column reading and keyboard order with the evidence disclosure initially collapsed. Source links still open and focus the relevant evidence. Keep the full title size and let it wrap. Anchor tooltips directly to their triggers, constrain them to the viewport, and preserve keyboard and pointer dismissal.

Keep one feature in flight with a shared Git ref. Preserve this decision in Markdown and in the PR description. The feature stays active through preview verification and PR logging.

## Research and rationale

- Use local Regular, SemiBold, and Bold files to apply the requested Poppins typography without a third-party font request at runtime. Ship the license alongside the fonts. [Google Fonts Poppins distribution and license](https://github.com/google/fonts/tree/main/ofl/poppins)
- Let content wrap in narrow columns and keep the source links and controls available at enlarged text sizes. Check tooltip access with both focus and continuous pointer movement, and support Escape dismissal. [W3C reflow guidance](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) · [W3C hover and focus guidance](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html)
- Use a direct-child commit and a non-force push for each lock change. Git's fast-forward rule prevents competing updates from advancing the same lease tip. Disable Vercel Git deployments on the lock ref so bookkeeping never needs a preview. [Git push documentation](https://git-scm.com/docs/git-push) · [Vercel Git configuration](https://vercel.com/docs/project-configuration/git-configuration)
