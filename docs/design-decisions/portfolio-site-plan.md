# Make the portfolio the website

## Decision

Put the portfolio at `/`, the complete work index at `/work/`, and each example at `/work/{slug}/`. The homepage presents the collection, and the catalog drives shared cards and detail pages for varied artifacts. Inquiry is an entry at `/work/inquiry/`. Its proposed live route is `/work/inquiry/demo/`, with the existing access gate and same-origin API endpoints. Provide a visible link from the new root for people who bookmarked the current workspace there.

Keep Inquiry's audience prompts and walkthrough inside its detail page. Support examples with still images, diagrams, or interactive demonstrations, with optional live links. Verify that a different, unpublished fixture can use the same catalog and templates. These changes update the plan in `docs/design-decisions/le-portfolio-plan.md`. The routes and templates are proposed implementation work.

## Research and rationale

- Use consistent navigation from the homepage, work index, and detail pages so a reader can enter through an individual example and still find the collection. [W3C guidance on consistent navigation](https://www.w3.org/WAI/WCAG22/Understanding/consistent-navigation.html)
- Keep the collection and examples independently shareable within the current Vite site. Verify that direct visits and refreshes work as the catalog expands. [Vite multi-page build guide](https://vite.dev/guide/build.html#multi-page-app)
