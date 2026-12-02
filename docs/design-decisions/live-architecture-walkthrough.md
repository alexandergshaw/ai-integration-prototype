# Live Architecture Walkthrough

## Decision

Put the real coaching workspace beside the architecture in a same-origin frame. Build the frame HTML from the same Vite entry as the full workspace, so both use the same React components, draft and review workflows, signed session, and authenticated coaching API. Keep the full workspace link. Actual AI requests continue to start only when a visitor asks for feedback.

Draw a separate labeled connector for each direction and map it to the actual workspace regions. Request Feedback highlights the request controls. Send Approved Context highlights evidence and the current educator context. Return arrows highlight the response and review areas. Hover and keyboard focus preview a region, and touching a control previews it while held. The walkthrough clears the preview when that interaction ends. Use a deep blue outline, a teal accent, and a tinted background for the corresponding controls, with brief visual transitions and reduced-motion support. Scroll within the frame when an off-screen highlight needs to be revealed. Use an embed-specific workspace shell to keep its heading, evidence, editor, and support panel legible at the available width.

Present the diagram and workspace as one two-pane surface. Give the live workspace the larger area. Draw the browser roles as rows inside one boundary, distinguish the application service and the external AI service visually, and explain the notation in a single expandable legend. Keep supporting workspace controls and data within their normal sections so the primary editor and feedback area lead the demo.

Allow framing only on the dedicated embed URL by the app’s own origin. Keep the default framing protections and validate both the message origin and its window. Messages select a known highlight or propagate a successful session lock. They do not request model output or transmit credentials or drafts.

## Research and rationale

- Scope the diagram to a single request and validated response. Give each direction a label, name each runtime boundary, and explain the notation without requiring a presenter. [C4 dynamic diagrams](https://c4model.com/diagrams/dynamic) · [C4 review checklist](https://c4model.com/diagrams/checklist)
- Put explanatory content next to a usable example, then move detailed help to the place people look for it. Use neutral surfaces and reserve accent color for active targets. [Storybook component examples](https://storybook.js.org/docs/writing-stories/args) · [Nielsen Norman Group on complex applications](https://www.nngroup.com/articles/complex-application-design/) · [IBM Carbon color guidance](https://www.carbondesignsystem.com/building-blocks/data-visualization/color-palettes)
- Distinguish a highlighted region with an outline and accent as well as tint, and respect the user's motion preference for transitions and scrolling. Keep the browser and educator decisions visually distinct from the external service. [W3C non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) · [W3C animation from interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) · [Leading Educators’ instruction-first approach](https://leadingeducators.org/ai-at-le/)
- Set a narrow framing policy on the dedicated URL and validate the source window and exact origin used by the diagram and frame. [MDN frame-ancestors](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors) · [MDN postMessage](https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage) · [Vercel static routing headers](https://vercel.com/docs/project-configuration/vercel-json#headers)

## Verification

Clean main at `b3fb79b` passed typecheck, lint, all 202 tests, and the build. Verify the protected iframe, standalone workspace, API request path, and provider response with fictional data. Check each arrow with mouse, keyboard, and touch, including release and exit without a pinned state. Check the lock flow, reduced motion, visual contrast, and layout on desktop, mobile, and at 200% zoom.
