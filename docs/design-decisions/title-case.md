# Title Case, Projects, and Portfolio Sign-In

## Decision

Use title case for authored page titles, headings, links, controls, labels, and named statuses. Keep prose, instructions, quotations, and educator or model text in their original case. Apply capitalization in the copy so visible text and accessible names agree. The landing page heading and document title are both Projects.

Put a shared sign-in screen before Projects, the work index, example pages, the live Inquiry workspace, and the diagram demonstration. Reuse the existing signed session and same-origin session endpoints. Keep the requested URL through login, add a portfolio Sign Out control, and recheck the session when the browser restores a cached page. Keep server-side authorization for coaching requests. The portfolio continues to ship approved demonstration material in static assets.

## Research and rationale

- Capitalize major words and preserve lowercase articles and short prepositions and conjunctions where appropriate. Author the label directly for the same copy in visible and assistive interfaces. [APA title case](https://apastyle.apa.org/style-grammar-guidelines/capitalization/title-case)
- Keep one shared UI gate across the existing HTML entry points. Recheck restored pages because a back-forward cache restore may reuse the original document and in-memory UI. [Vite multi-page builds](https://vite.dev/guide/build.html#multi-page-app) · [MDN pageshow event](https://developer.mozilla.org/en-US/docs/Web/API/Window/pageshow_event)
