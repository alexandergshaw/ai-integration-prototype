# AI Integrated Coaching Tool

## Decision

Use **AI Integrated Coaching Tool** as the portfolio project name and the live workspace title. Keep **From Student Evidence to a PLC Rehearsal** as the case-study headline. Keep `/work/inquiry/` and `/work/inquiry/demo/` addressable. Continue to use “inquiry” for the educator’s question and the existing workflow and data fields. Update browser titles, project labels, and guide references. No sign-in behavior or API changes are required.

## Research and rationale

- Leading Educators frames AI around the instructional value it adds and the judgment educators retain. Keeping the existing case-study headline describes the educator’s work, while the new project name describes the tool. [Leading Educators’ Value Add of Technology on Teaching](https://leadingeducators.org/vatt/)
- Preserving the route keeps bookmarks, preview links, and the demo script usable. Follow the portfolio’s existing Vite multi-page generation and catalog rather than introducing redirects or duplicating the page. [Vite multi-page build guide](https://vite.dev/guide/build.html#multi-page-app)

## Proposed walkthrough and architecture pairing

Place **How the Tool Works** immediately after the case study’s fictional student response and instructional question. On desktop, put a labeled, left-to-right system diagram beside the inline app walkthrough. Stack the panels on mobile and give visitors a direct link to the matching demonstration. Use the existing `DiagramDemo` component for hover and keyboard previews, tap or click to pin a step, and Escape to clear it.

| Diagram Node | Corresponding Walkthrough View |
| --- | --- |
| Educator Workspace | The fictional response, approved evidence, and editable educator draft |
| Coaching API | A short explanation of how the service checks access and reconstructs approved sources when the educator requests feedback |
| Gemini | The returned suggestion and citations, clearly labeled as a sample when using the walkthrough |
| Educator Review in the Workspace | The visitor accepts or rejects the suggestion, edits the draft, then confirms it separately |

Show built-in guidance as a separate path in the workspace. Use plain-language action labels on arrows and distinguish the external Gemini service with a labeled boundary. Show Gemini’s response returning through the Coaching API for output and citation validation before it reaches the workspace. Put educator review inside the workspace as a human decision. Keep data details such as request fields, source validation, and response checks in expandable notes. Provide the same explanation as readable text and show where one node maps to several view regions. Keep the inline walkthrough deterministic and provide a separate **Open the Live Workspace** action for real requests.

Start with the fictional Grade 5 case. Verify that keyboard focus, pointer hover, and touch reach the same mapped regions and that the explanation works in reading order at 200% zoom. Exercise the mapping with a second example fixture before promoting it as a generic project pattern. These are proposed changes for a later feature.

The diagram should describe its scope and make the system boundaries and relationship verbs legible. Every visual relationship should also have an equivalent in text. [C4 diagram notation](https://c4model.com/diagrams/notation) · [W3C complex images guidance](https://www.w3.org/WAI/tutorials/images/complex/)
