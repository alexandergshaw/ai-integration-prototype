# AI Integrated Coaching Tool

## Decision

Use **AI Integrated Coaching Tool** as the portfolio project name and the live workspace title. Keep **From Student Evidence to a PLC Rehearsal** as the case-study headline. Keep `/work/inquiry/` and `/work/inquiry/demo/` addressable. Continue to use “inquiry” for the educator’s question and the existing workflow and data fields. Update browser titles, project labels, and guide references. No sign-in behavior or API changes are required.

## Research and rationale

- Leading Educators frames AI around the instructional value it adds and the judgment educators retain. Keeping the existing case-study headline describes the educator’s work, while the new project name describes the tool. [Leading Educators’ Value Add of Technology on Teaching](https://leadingeducators.org/vatt/)
- Preserving the route keeps bookmarks, preview links, and the demo script usable. Follow the portfolio’s existing Vite multi-page generation and catalog rather than introducing redirects or duplicating the page. [Vite multi-page build guide](https://vite.dev/guide/build.html#multi-page-app)

## Walkthrough and architecture pairing

The case study now opens the walkthrough with two fictional responses and a coaching question. A three-participant diagram traces the request, the draft and evidence, the returned suggestion, and the educator’s decision. Each arrow previews a corresponding part of the live workspace. The educator can jump directly to the real feedback panel. The service details are available under **How the Tool Handles Data**. See the [live walkthrough decision](live-architecture-walkthrough.md) for the current mapping and research.

Start with the fictional Grade 5 case. Verify that keyboard focus, pointer hover, and touch reach the same mapped regions and that the explanation works in reading order at 200% zoom. Exercise the mapping with a second example fixture before promoting it as a generic project pattern.

The diagram should describe its scope and make the system boundaries and relationship verbs legible. Every visual relationship should also have an equivalent in text. [C4 diagram notation](https://c4model.com/diagrams/notation) · [W3C complex images guidance](https://www.w3.org/WAI/tutorials/images/complex/)
