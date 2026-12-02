# Build the instructional practice portfolio

## Decision

Implement the collection at `/`, its full index at `/work/`, and shareable examples at `/work/{slug}/`. Generate only approved example URLs from the public catalog. Exercise the shared layout with a separate unpublished illustration with no live demo in tests. Direct requests for the fixture and unknown examples must return 404. Detail pages show the instructional question, audience, contribution, sources, and limits of what the example demonstrates.

Publish Inquiry at `/work/inquiry/` with an inline walkthrough of fictional student evidence, educator judgment, and rehearsal. Provide a visible link from the homepage and example to the existing access-gated workspace at `/work/inquiry/demo/`. Keep the coaching and session API URLs on the same origin. The public walkthrough presents built-in examples and sources with no model call or session requirement.

Verify the production-shaped routes by loading and refreshing them directly. Check hover, keyboard focus, touch, mobile, 200% zoom, reduced motion, and the login gate. Confirm that visitors can return from the live workspace to the example and collection.

## Research and rationale

- Emit static portfolio, example, and demo pages with Vite’s multi-page build. Keep unknown routes out of the application fallback so published URLs can be shared and refreshed independently. [Vite multi-page build guide](https://vite.dev/guide/build.html#multi-page-app)
- Use consistent navigation on the portfolio and example pages, and provide a text equivalent of the area model with the evidence it explains. Let the walkthrough reflow without hiding the teaching decisions. [W3C consistent navigation](https://www.w3.org/WAI/WCAG22/Understanding/consistent-navigation.html) · [W3C reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html)
- Make educator thinking and confirmation visible at each Inquiry step. Ground the demonstration in the instructional value of technology and the educator’s judgment. [Leading Educators VATT](https://leadingeducators.org/vatt/)
