# Portfolio of instructional practice examples

## Decision

Make the website the home for a growing collection of work about instructional practice. The homepage introduces the collection and helps educators, instructional coaches, and school leaders choose an example relevant to their work. Each example answers what someone is deciding, why it matters for instruction, and what they can explore. **Inquiry: From student evidence to a PLC rehearsal** is one entry in the collection and can be the first one published.

### Site structure and publishing

| Route | Purpose |
| --- | --- |
| `/` | Portfolio home with a short introduction, selected examples, and a link to all work. |
| `/work/` | Complete collection of published examples. Use the same card layout for each item and add filters only when they help visitors find relevant work. |
| `/work/{slug}/` | Shareable detail page for one example. Include the instructional question, audience, your contribution, artifacts, sources, and a way back to the collection. |
| `/work/inquiry/demo/` | Proposed location for the live, access-gated Inquiry workspace. Link to it from the Inquiry detail page. |

Use the existing React, TypeScript, and Vite setup and a typed catalog as the source for cards and detail pages. Give each entry a stable slug, title, instructional question, audience, cover, contribution credit, publication status and permissions, and source and accessibility information. Let an entry include still images, annotated diagrams, or interactive demonstrations. A live demo link is optional. Reuse the same page layout and navigation across entries, and use the diagram-and-demo component where the artifact calls for it. Publish approved work with a concrete instructional purpose.

When the root becomes the portfolio home, give visitors returning through the old root URL a visible **Open Inquiry workspace** link to the gated demo. Keep the demo on the same origin with the existing session and API endpoints. Verify the access gate and session behavior after the move. Check publication permissions for every example and use fictional or separately approved student material.

### Example entry: Inquiry

At `/work/inquiry/`, show **Student evidence**, **Educator judgment**, and **PLC rehearsal** as three visual moments. Use the area model and cropped workspace views to show what the educator is deciding. Pair the diagram with the app view and caption the decision each highlight illustrates. Put technical details, citations, and verification notes below the walkthrough. **Walk through the example** displays approved static states and a built-in guide excerpt on the detail page. **Open the live workspace** opens the protected demo.

#### What each colleague should be able to see in Inquiry

| Colleague | Put this in front of them | Ask during the demo |
| --- | --- | --- |
| Teacher or teacher leader | The fictional student explanation, area model, and editable interpretation | What would you ask the student next to test this interpretation? |
| Instructional coach | A proposed PLC question, the decision to revise or reject it, and the short rehearsal | Which part would help you facilitate the discussion? What would you change? |
| School or system leader | The teacher's confirmation points, the evidence boundary, and the guided fallback | What would need to be true before a team could use this during planning? |

Use these prompts as hypotheses for the first conversations. Confirm which parts of the work matter to the actual colleagues before adding more material.

Keep Inquiry’s independent prototype status and attribution visible. Label its Grade 5 evidence as fictional and describe observed demo behavior separately from any unmeasured classroom outcome.

#### Inquiry walkthrough

1. Open directly to Inquiry and show one fictional student response and the area model. Ask what the evidence supports and what remains unknown.
2. Open the optional built-in example from guided planning. Name it as a built-in example and show the teacher accepting and editing its suggested draft, or rejecting it and keeping their own interpretation. Confirm the educator's decision separately.
3. Highlight the rehearsal step in the paired diagram. Show the draft activity and name what colleagues could look for in subsequent student work. End by asking which decision the audience would change or investigate further.

Rehearse that path as a 90-second overview. Leave the rest of the meeting for discussion. Keep the static walkthrough ready in the same tab and carry a local copy of the same three states for an offline meeting.

### Visual direction

Use **Selected work for instructional practice** as the portfolio opening. Give covers and figures a consistent aspect ratio, caption, and ample whitespace. Keep the Leading Educators palette and Poppins type scale. Use deep blue for titles and actions, warm off-white for groupings, and teal with an outline or label for active diagram elements. Keep figures readable on a projected screen. Support keyboard focus and tap where hover reveals a relationship, give complex diagrams a text equivalent, and keep motion optional.

### Build sequence and acceptance

1. **Define the collection.** Inventory approved artifacts, write collection-wide homepage copy, and define the initial card and detail fields. Prepare the Inquiry cover, captioned states, walkthrough, and contribution credit. Obtain the approved LE logo if the owner wants it used. The existing text treatment works for the first review.
2. **Build and prove reuse.** Build the landing page, index, and shared detail template. Add Inquiry from the catalog, then use an unpublished test entry of a different kind, such as a static illustration with no live demo. Verify that both produce a card and a direct detail URL using the same template in a test or protected preview. In production, the fixture must be absent from the catalog and unavailable by direct URL. Verify navigation, direct loads and refreshes, and access to the live Inquiry workspace from the old root URL.
3. **Rehearse and refine.** Check 1280 × 720 screen sharing, a narrow phone, 200% zoom, keyboard-only use, reduced motion, and the locked or unavailable-demo path. Confirm that a colleague can find a relevant example, open and share it directly, return to the collection, and describe the teaching decision it illustrates. Ask an instructional coach and a teacher leader or school leader to try it, then revise the first point where they hesitate.

## Research and rationale

- Lead with the teaching decision and student thinking because LE frames technology decisions in terms of instructional value and educator judgment. The rehearsal is a useful concrete endpoint because LE describes curriculum-based professional learning as practice embedded in teachers' work. [Leading Educators VATT](https://leadingeducators.org/vatt/) · [Leading Educators curriculum-based professional learning](https://leadingeducators.org/our-work/curriculum-based-professional-learning/)
- Borrow the case-study structure from Nielsen Norman Group's research with UX hiring professionals. Its findings support making the problem, role, constraints, and iteration easy to scan. Applying that structure to collaboration demos is a proposed adaptation to test with LE colleagues. [NN/g portfolio research](https://www.nngroup.com/articles/ux-design-portfolios/)
- Tie each visual to one takeaway and let the audience actively examine the relationship between diagram and workspace. The Pudding's visual-storytelling guidance pairs individual takeaways with a visual, and Bret Victor's examples show how interaction can make a system concrete. [The Pudding on visual storytelling](https://pudding.cool/process/how-to-make-dope-shit-part-3/) · [Explorable Explanations](https://worrydream.com/ExplorableExplanations/)
- Use realistic interaction for the moments that benefit from it and keep a simpler equivalent for discussion. Provide a text explanation that preserves what a diagram communicates. [GOV.UK Service Manual on prototypes](https://www.gov.uk/service-manual/design/making-prototypes) · [W3C guidance on complex images](https://www.w3.org/WAI/tutorials/images/complex/)
- Keep navigation predictable as the collection grows and test that individual examples load directly under the same site. [W3C guidance on consistent navigation](https://www.w3.org/WAI/WCAG22/Understanding/consistent-navigation.html) · [Vite multi-page build guide](https://vite.dev/guide/build.html#multi-page-app)
