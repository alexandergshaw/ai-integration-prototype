# Link architecture diagrams to app demonstrations

## Decision

Pair a caller-provided diagram and demonstration with a shared, typed region ID. Use native diagram buttons for hover, keyboard focus, and a persistent tap or click selection. Focus and hover preview a region without changing demo state. The app view renders its own targets, so several elements can share an ID and the highlight adds no overlay over controls. Stack both panels when the component's container becomes narrow.

Offer an opt-in adapter for frame-based demos. It sends only the current region ID to the frame's exact origin. A cooperating child checks the parent origin, source window, and allowed IDs before highlighting. Use an inline fictional example for the hosted preview so Inquiry's existing framing policy stays in effect.

## Research and rationale

- Native buttons give keyboard users Enter and Space activation. Keep each label stable and use `aria-pressed` for the pinned state, separate from transient focus and hover. [W3C ARIA button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/button/)
- Stack the diagram and demonstration in document order when their container is too narrow for readable columns. The demonstration retains its controls when users enlarge the page. [W3C reflow guidance](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html)
- Use an exact message target origin and validate both the sender and payload. This supports cooperating previews across origins without reaching into their DOM. [MDN Window.postMessage guidance](https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage#security_concerns)
- Build the example as a separate HTML entry so it can be opened directly for preview testing. The existing workspace keeps its original entry and authentication. [Vite multi-page build guide](https://vite.dev/guide/build.html#multi-page-app)
