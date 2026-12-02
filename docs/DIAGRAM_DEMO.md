# Diagram and app demonstration

Open `/diagram-demo.html` for an example. The layout shows two panels when the component has room and stacks them on narrower screens. Each marked diagram element previews its matching region on hover or focus. Click, tap, or activate a diagram button to pin the region. Activate it again to clear the pin. Escape also clears it when focus is in the containing page.

Import `DiagramDemo` from `src/components/DiagramDemo.tsx` and `diagramDemoTarget` from `src/components/diagram-demo-helpers.ts`. Give each region a stable string ID. Spread `hotspot(id)` on the native diagram button and `diagramDemoTarget(id, activeRegion)` on each corresponding view element. Use the same ID for every element that should highlight together. The slots accept HTML, React components, or diagram artwork with native HTML buttons overlaid for the interactive points.

```tsx
type Region = 'review' | 'practice'

<DiagramDemo<Region> diagramTitle="Workflow" viewTitle="Demonstration"
  renderDiagram={hotspot => <>
    <button {...hotspot('review')}>Review</button>
    <button {...hotspot('practice')}>Practice</button>
  </>}
  renderView={active => <>
    <article {...diagramDemoTarget<Region>('review', active)}>Review notes</article>
    <article {...diagramDemoTarget<Region>('practice', active)}>Practice notes</article>
  </>} />
```

For a framed app, render `DiagramDemoFrame` in the view slot and pass the `activeRegion` to it. In the embedded app, call `useDiagramDemoFrameHighlight` from `diagram-demo-helpers.ts` with the exact parent origin and a type guard for supported region IDs. Use the returned active region to mark targets. Both sites must permit the embedding. An unrelated external page needs its own compatible receiver to respond to the diagram.

The hosted example uses an inline view. For the local Vite example with a frame, open `/diagram-demo.html?view=iframe`.

For an inline walkthrough, pass one target ID or a space-separated list of target IDs as the second argument to `hotspot` when the individual destinations are known. The second argument to `renderDiagram` is the pinned region, which can drive a link to the walkthrough without depending on transient focus or hover. Use `headingLevel="h3"` when the diagram sits inside an existing section.

The case study uses the real coaching workspace at `/work/inquiry/embedded.html`. Vite emits that URL from the standalone workspace entry. Vercel permits only same-origin framing on the embedded URL. The case study uses `interaction="preview"` so its four arrows highlight on hover, keyboard focus, or touch hold and clear when that interaction ends. A named frame allows the Go to Feedback link to navigate to the real workspace heading. The educator can review the four steps and the data explanation at rest. Model requests use the normal coaching endpoint and start from a workspace button. A successful lock is reported to the parent from the matching iframe and origin.

For a preview with linked activities, the third argument to `renderDiagram` is `linkHotspot`. Spread its props on a native anchor, set its `target` to the iframe name, and use an in-frame fragment for the activity. The link previews on hover or keyboard focus and follows on activation. A return link in the embedded app points to the current parent URL and the originating link’s ID. Reuse the same human-readable label and region ID on both sides. In the coaching case study the review link moves to the decision buttons while a suggestion is awaiting review.

An embedded activity can send `framePreviewMessage` with a region, an input of `pointer` or `focus`, and an active boolean to its known parent origin. `DiagramDemoFrame` verifies the sender and origin. Validate the region in `onActivityPreview`, track hover and focus independently, then pass the current match as `relatedRegion` to the diagram. Pass the second argument of `renderView` through to the frame's `reveal` prop. Reverse previews mark the corresponding arrow without scrolling the parent or issuing an app action.
