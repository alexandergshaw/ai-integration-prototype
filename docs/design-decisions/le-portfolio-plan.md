# Selected work for Leading Educators conversations

## Decision

Build a small work collection around real artifacts that give educators, instructional coaches, and school leaders something concrete to discuss. Start with **Inquiry: From student evidence to a PLC rehearsal**. The opening should answer what someone is deciding, why it matters for instruction, and what they can try. Lead with the work itself, then explain the design and its limits.

### What each colleague should be able to see

| Colleague | Put this in front of them | Ask during the demo |
| --- | --- | --- |
| Teacher or teacher leader | The fictional student explanation, area model, and editable interpretation | What would you ask the student next to test this interpretation? |
| Instructional coach | A proposed PLC question, the decision to revise or reject it, and the short rehearsal | Which part would help you facilitate the discussion? What would you change? |
| School or system leader | The teacher's confirmation points, the evidence boundary, and the guided fallback | What would need to be true before a team could use this during planning? |

Use these prompts as hypotheses for the first conversations. Confirm which parts of the work matter to the actual colleagues before adding more material.

### Collection and case study

- Make `/work/` the presentation entry point and `/work/inquiry/` the first case study. Keep the existing Inquiry URL and access gate working. Use the current React, TypeScript, and Vite structure, the Leading Educators palette and Poppins scale, and the shared diagram component. Add a small typed catalog of approved items so the next illustration can reuse the same layout.
- Lead the collection with one generously sized figure drawn from the actual Inquiry work. Show the title, teaching decision, and one clear **Explore Inquiry** link. Add further work only when there is a concrete artifact and a reason it belongs. Keep the project cover and case-study URL stable enough to send directly after a conversation.
- Open the case study with a short overview, project status, and an accurate description of your contribution. Then present **Student evidence**, **Educator judgment**, and **PLC rehearsal** as three visual moments. Put the architecture diagram beside the app view and give each highlight a one-sentence caption that names the decision it illuminates. The case study should make sense with the figures and captions alone. Put technical details, citations, and verification notes below the walkthrough.
- Offer two paths. **Walk through the example** pairs approved static states with an excerpt from the built-in guide rendered in the case study. It works with a locked session or an unavailable model. **Open the live workspace** opens the existing protected app. Only use fictional student work or separately approved assets in the collection. Confirm who can view it before making it public.

### Visual direction

Use the existing deep blue for titles and primary actions, warm off-white for groupings, white for figures, and teal for the active diagram marker. Use an outline and label as well as color for interaction feedback. Give figures a consistent aspect ratio, border, caption, and ample whitespace. Favor a crisp area-model illustration and cropped workspace states that still read on a projected screen. Keep screenshots focused on the evidence or decision they show. Allow keyboard focus and tap to reveal the same relationship as hover, provide a text equivalent for each complex diagram, and keep motion optional.

Suggested opening copy is **Selected work for instructional practice**. For Inquiry, try **From student evidence to a PLC rehearsal** and use **A fictional Grade 5 walkthrough of how a teacher can examine evidence, refine a planning question, and decide what to bring to the team.** Keep the independent prototype status and attribution visible. Label the evidence as fictional and describe observed demo behavior separately from any unmeasured classroom outcome.

### First live walkthrough

1. Open directly to Inquiry and show one fictional student response and the area model. Ask what the evidence supports and what remains unknown.
2. Open the optional built-in example from guided planning. Name it as a built-in example and show the teacher accepting and editing its suggested draft, or rejecting it and keeping their own interpretation. Confirm the educator's decision separately.
3. Highlight the rehearsal step in the paired diagram. Show the draft activity and name what colleagues could look for in subsequent student work. End by asking which decision the audience would change or investigate further.

Rehearse that path as a 90-second overview. Leave the rest of the meeting for discussion. Keep the static walkthrough ready in the same tab and carry a local copy of the same three states for an offline meeting.

### Build sequence and acceptance

1. **Inventory and edit.** Choose the actual cover image, three captioned states, one example walkthrough, and correct contribution credit. Record title, audience question, supported artifact type, source or owner, publication permission, text equivalent, date, project status, and optional live target for each item. Obtain the approved LE logo if the owner wants it used. The existing text treatment works for the first review.
2. **Build one complete path.** Implement the collection and one case study with shared components, stable links, and a direct way back to the collection. Reuse the diagram and app demonstration pairing. Make the first version usable with one project and one data file, then add the next approved illustration to confirm reuse.
3. **Rehearse and refine.** Check 1280 × 720 screen sharing, a narrow phone, 200% zoom, keyboard-only use, reduced motion, and the locked or unavailable-demo path. Confirm that a colleague can find the example from the first work card, describe the teaching decision and who controls it, and replay the story without prior explanation. Ask an instructional coach and a teacher leader or school leader to try it, then revise the first point where they hesitate.

## Research and rationale

- Lead with the teaching decision and student thinking because LE frames technology decisions in terms of instructional value and educator judgment. The rehearsal is a useful concrete endpoint because LE describes curriculum-based professional learning as practice embedded in teachers' work. [Leading Educators VATT](https://leadingeducators.org/vatt/) · [Leading Educators curriculum-based professional learning](https://leadingeducators.org/our-work/curriculum-based-professional-learning/)
- Borrow the case-study structure from Nielsen Norman Group's research with UX hiring professionals. Its findings support making the problem, role, constraints, and iteration easy to scan. Applying that structure to collaboration demos is a proposed adaptation to test with LE colleagues. [NN/g portfolio research](https://www.nngroup.com/articles/ux-design-portfolios/)
- Tie each visual to one takeaway and let the audience actively examine the relationship between diagram and workspace. The Pudding's visual-storytelling guidance pairs individual takeaways with a visual, and Bret Victor's examples show how interaction can make a system concrete. [The Pudding on visual storytelling](https://pudding.cool/process/how-to-make-dope-shit-part-3/) · [Explorable Explanations](https://worrydream.com/ExplorableExplanations/)
- Use realistic interaction for the moments that benefit from it and keep a simpler equivalent for discussion. Provide a text explanation that preserves what a diagram communicates. [GOV.UK Service Manual on prototypes](https://www.gov.uk/service-manual/design/making-prototypes) · [W3C guidance on complex images](https://www.w3.org/WAI/tutorials/images/complex/)
