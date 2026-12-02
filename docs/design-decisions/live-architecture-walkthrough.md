# Live Architecture Walkthrough

## Decision

Put the real coaching workspace beside the architecture in a same-origin frame. Build the frame HTML from the same Vite entry as the full workspace, so both use the same React components, draft and review workflows, signed session, and authenticated coaching API. Keep the full workspace link. Actual AI requests continue to start only when a visitor asks for feedback.

Give each arrow a button and map its direction to the actual screen regions involved. Request Feedback highlights the request controls. Send Approved Context highlights evidence and the current educator context. The two return arrows highlight where the response appears and where the educator reviews it. Each node and arrow can preview on hover or focus and pin on selection. Scroll within the frame to a relevant target when needed. The link below the architecture moves focus to the embedded workspace.

Allow framing only on the dedicated embed URL by the app’s own origin. Keep the default framing protections and validate both the message origin and its window. Messages select a known highlight or propagate a successful session lock. They do not request model output or transmit credentials or drafts.

## Research and rationale

- Give each arrow an action label that describes what moves between boundaries. Use the same labels for the actual controls and outcomes the arrows highlight. [C4 diagram notation](https://c4model.com/diagrams/notation)
- Set a narrow framing policy on the dedicated URL and validate the source window and exact origin used by the diagram and frame. [MDN frame-ancestors](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors) · [MDN postMessage](https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage) · [Vercel static routing headers](https://vercel.com/docs/project-configuration/vercel-json#headers)

## Verification

Clean main at `b3fb79b` passed typecheck, lint, all 202 tests, and the build. Verify the protected iframe, standalone workspace, API request path, and provider response with fictional data; check each arrow with mouse, keyboard, and touch, the lock flow, and layout on desktop, mobile, and at 200% zoom.
