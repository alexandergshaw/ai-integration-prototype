# AI Integration and the Coaching Walkthrough

## Decision

Replace the provider name in the reader-facing architecture plan with **AI Integration**. Show the system architecture beside the existing inline coaching walkthrough on the case-study page. Keep the case study and live workspace on their current URLs. The diagram describes the browser workspace, coaching API, external AI integration, and educator review within the workspace. Show a labeled request and return path between each technical boundary, including the API's validation step before the response reaches the browser.

Use the shared DiagramDemo component for hover and keyboard previews, selection that pins the highlight, and Escape to clear it. Give the diagram a jump link to the corresponding walkthrough region so the pairing works when panels stack on mobile. Keep the walkthrough deterministic, with a sample response and citation, editable drafts, a separate confirmation, and built-in guidance. The live workspace link remains available for actual AI requests.

## Research and rationale

- Keep the architecture legible to educators with explicit boundaries, descriptive node names, and labeled arrows in both directions. Inside the available diagram column, a top-to-bottom layout gives the arrows and explanations room to wrap at presentation widths. [C4 diagram notation](https://c4model.com/diagrams/notation)
- Show the equivalent relationship in adjacent text and offer an ordinary anchor to the active region. The existing diagram panel supports focus, pointer, and touch with the same targets. [W3C complex images guidance](https://www.w3.org/WAI/tutorials/images/complex/)
- Follow the fictional evidence example through the response, educator revision, and confirmation. Attribute the decision to the educator and identify the sample as part of the walkthrough. [Leading Educators’ Value Add of Technology on Teaching](https://leadingeducators.org/vatt/)

## Verification

Clean main at `b3fb79b` passed typecheck, lint, all 202 tests, and the build. Verify all diagram nodes against their matching regions, including two workspace highlights, the request and return explanation, mobile jump and Escape, and the educator’s draft workflow without a model request. Exercise a second artifact through the generic portfolio layout. Check the preview at desktop and mobile widths and at 200% browser zoom.
