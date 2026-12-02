# Portfolio Visual Polish

## Decision

Use the current Leading Educators palette and self-hosted Poppins. Restore the four shared text sizes on the portfolio and align page width, spacing, surfaces, borders, and primary actions across the collection and Inquiry. Keep the existing portfolio title and identity. Use the existing area model as the featured illustration and show Inquiry once on Projects, with one primary route into its case study and a secondary link to the live workspace.

Use the catalog to share the same cover and story structure across projects. Show more project cards only when the collection has more than one example. Lead the Inquiry case study with its instructional question and a fictional student response, then offer the interactive walkthrough, discussion prompts, and sources and limits. Use the same source excerpt in the case study and walkthrough. Outline the overlapping cells and label the quantity so the illustration does not depend on color alone. Keep the built-in example and educator confirmation separate. Use the current linked DiagramDemo behavior for pointer, keyboard, and touch. Keep the existing sign-in, routes, and API integrations.

## Research and rationale

- Leading Educators connects technology to classroom practice and educator judgment. Put the student evidence and teaching decision ahead of the description of the software. [Leading Educators’ instruction-first AI strategy](https://leadingeducators.org/ai-at-le/) · [Value Add of Technology on Teaching](https://leadingeducators.org/vatt/)
- Keep navigation in a consistent order across detail and catalog routes. Use a single primary action at each entry point so the visitor can go from browsing to a case study and then to the workspace. [W3C consistent navigation guidance](https://www.w3.org/WAI/WCAG22/Understanding/consistent-navigation.html)
- A long title, two-column artifact, and dense workspace all need to work at narrow widths and zoom. Preserve contrast, visible focus, and interaction without hover. [WCAG 2.2](https://www.w3.org/TR/WCAG22/)

## Verification

The clean branch at `12e0da8` passed typecheck, lint, all 202 tests, and the build. Verify the complete Projects to Inquiry to live workspace and back path, a direct detail link, another artifact shape through the collection fixture, the diagram’s mouse and keyboard highlighting and touch selection, and sign-in regression. Check 1366 px and 390 px viewports, 200% browser zoom, contrast, focus, and the longest content on the case study and live workspace. Review the exact PR preview on Vercel.
