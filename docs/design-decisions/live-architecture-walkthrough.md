# Live Architecture Walkthrough

## Decision

Put the real coaching workspace beside the architecture in a same-origin frame. Build the frame HTML from the same Vite entry as the full workspace, so both use the same React components, draft and review workflows, signed session, and authenticated coaching API. Keep the full workspace link. Actual AI requests continue to start only when a visitor asks for feedback.

Open the walkthrough with fictional Grade 5 work A and C from the same fixtures used by the workspace. Ask what a teacher would ask next after seeing two different explanations of 0.12. Draw a single round trip between Educator, Coaching Tool, and AI Integration with four labeled arrows in reading order. Use the larger pane for the real workspace. Show who owns the decision and explain that accepting copies a suggestion into the editable draft, while confirmation is separate. Keep the service boundary, input checks, and limits of citation validation in one expandable data explanation.

Hover, keyboard focus, and touch hold temporarily highlight the corresponding request button, evidence and draft, feedback panel, or educator decision controls. Clearing the interaction clears the highlight. Keep the entire explanation readable at rest. Provide an explicit Go to Feedback link that focuses the real feedback heading even in the initial empty state. Use the same deep-blue outline and teal accent throughout, respect reduced motion, and keep diagram exploration independent of any request or draft edit.

Allow framing only on the dedicated embed URL by the app’s own origin. Keep the default framing protections and validate both the message origin and its window. Messages select a known highlight or propagate a successful session lock. They do not request model output or transmit credentials or drafts.

## Research and rationale

- Start with a real instructional question about two fictional explanations and foreground educator judgment. [Leading Educators’ VATT framework](https://leadingeducators.org/vatt/)
- Use people and systems for the overview, and place each action label beside its arrow. This applies system context and spatial contiguity to a diagram that has to work during a live demonstration. [C4 system context](https://c4model.com/diagrams/system-context) · [Mayer and Moreno on cognitive load](https://faculty.washington.edu/farkas/HCDE510-Fall2012/MayerMoreno9WaysToReduceCognitiveLoad.pdf)
- Make the distinction between AI output and educator confirmation visible before interaction. Use the real empty, guided, and populated feedback states. [Microsoft Research on human-AI interaction](https://www.microsoft.com/en-us/research/publication/guidelines-for-human-ai-interaction/) · [GOV.UK on interface writing](https://www.gov.uk/service-manual/design/writing-for-user-interfaces)

- Scope the diagram to a single request and validated response. Give each direction a label, name each runtime boundary, and explain the notation without requiring a presenter. [C4 dynamic diagrams](https://c4model.com/diagrams/dynamic) · [C4 review checklist](https://c4model.com/diagrams/checklist)
- Put explanatory content next to a usable example, then move detailed help to the place people look for it. Use neutral surfaces and reserve accent color for active targets. [Storybook component examples](https://storybook.js.org/docs/writing-stories/args) · [Nielsen Norman Group on complex applications](https://www.nngroup.com/articles/complex-application-design/) · [IBM Carbon color guidance](https://www.carbondesignsystem.com/building-blocks/data-visualization/color-palettes)
- Distinguish a highlighted region with an outline and accent as well as tint, and respect the user's motion preference for transitions and scrolling. Keep the browser and educator decisions visually distinct from the external service. [W3C non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) · [W3C animation from interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) · [Leading Educators’ instruction-first approach](https://leadingeducators.org/ai-at-le/)
- Set a narrow framing policy on the dedicated URL and validate the source window and exact origin used by the diagram and frame. [MDN frame-ancestors](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors) · [MDN postMessage](https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage) · [Vercel static routing headers](https://vercel.com/docs/project-configuration/vercel-json#headers)

## Verification

Clean main at `b3fb79b` passed typecheck, lint, all 202 tests, and the build. Verify the protected iframe, standalone workspace, API request path, and provider response with fictional data. Check each arrow with mouse, keyboard, and touch, including release and exit without a pinned state. Check the lock flow, reduced motion, visual contrast, and layout on desktop, mobile, and at 200% zoom.

For formative research, show the diagram at rest to a teacher, instructional coach, and school leader. Ask what reaches the AI and what happens on acceptance. Then ask each participant to locate a source and change the draft before confirmation. These are proposed participant sessions. Browser automation separately verifies focus transfer, transient highlights, source navigation, editable acceptance, rejection, and separate confirmation. [GOV.UK moderated usability testing](https://www.gov.uk/service-manual/user-research/using-moderated-usability-testing)
