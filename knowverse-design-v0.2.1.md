# Knowverse — UI/UX Design Direction

**Version:** v0.2.1  
**Updated:** 7 November 2026  
**Status:** Working visual direction; not a pixel-perfect specification.

---

## 1. Design Intent

The user likes the visual direction of the existing interactive HTML prototype. That prototype should remain the primary visual reference for the next design discussions.

Knowverse should feel like a quiet personal space for knowledge: modern, cosmic, editorial, and focused. The interface must support the core experience without feeling crowded or turning the dashboard into a complicated productivity console.

## 2. Visual Identity

### Overall direction

- Cosmic-inspired dark appearance with deep charcoal and muted purple.
- Light appearance using ivory or soft white surfaces with restrained purple accents.
- Subtle gradients and glow may be used sparingly.
- Keep typography, spacing, and hierarchy clean; avoid excessive decoration.
- Dark and light modes should share the same layout and component structure. Only color, contrast, and surfaces should change.

### Typography candidates

These are recommendations, not final decisions:

- **Plus Jakarta Sans** for navigation, interface labels, headings, and metadata.
- **Source Serif 4** for book reading, quotations, and longer interpretations.

## 3. Main Navigation Reference

The current HTML prototype explores a left sidebar with:

- Dashboard
- My Books
- Quotes
- Connections
- AI Assistant
- Tags
- Appearance (dark/light mode)

This navigation is a useful starting point, not an irrevocable requirement. Keep the primary destinations easy to understand and avoid adding sections just to fill the sidebar.

## 4. Landing Page

The landing page should be minimal and accessible without login.

Initial content direction:

- A central quotation.
- A short explanation of what Knowverse is.
- Logged-out state: `Sign in` and `Create account`.
- Logged-in state: `Go to Dashboard`.

The exact quotation, copy, and composition are still open.

## 5. Dashboard and Discovery

The dashboard should communicate the idea of a personal second mind and make rediscovery feel inviting.

Agreed Discovery direction:

- A **hybrid** of intelligent, random, and guided discovery.
- A calm, minimal surface by default.
- More detailed exploration is available when the user chooses to go deeper.

The existing HTML prototype provides a useful layout reference:

- A short hero/introduction, such as “Rediscover what you know.”
- A featured saved Quote or thought worth revisiting.
- Modest collection statistics, if they help orientation.
- Clear access to Books, Quotes, Connections, and AI Assistant.
- A small number of discovery entry points, such as related ideas, forgotten Quotes, or exploring by Tags.

Do not force a complicated Discovery Feed structure. Detailed feed modes, timelines, trails, notification preferences, and other additional systems have not been approved. Keep the dashboard focused; add detail only when it improves the user's ability to rediscover saved knowledge.

## 6. Books Experience

The Books area should make it easy to:

- View the user's book collection.
- Add a book using Metadata Only or Full Book Upload.
- Enter metadata manually or retrieve it automatically when a supported identifier such as ISBN is available.
- Review and edit automatically retrieved metadata before saving.
- Open a Book detail page containing metadata and its Quotes.
- Open the web reader only when a digital file is linked.

A book without an uploaded file must still look and behave like a valid Book record. Do not make upload appear mandatory.

## 7. Quotes Experience

Quotes should be readable and source-aware. A Quote view/card should make the following information easy to recognize:

- Quote text.
- Source Book and page, when available.
- The user's single Explanation.
- Tags.
- Visibility state or publishing controls where relevant.

The user should be able to edit the Explanation. AI assistance should be presented as optional help, not as the owner of the interpretation.

When saved from the reader, the selected text should become a Quote and retain its source location where possible.

## 8. Connections Experience

The Connections area should offer a clear way to open Graph View.

Graph View is envisioned as an interactive network of saved Quotes/ideas. The user should be able to select a node, inspect the source Quote, and understand why a connection exists. Navigation back to the original Quote or Book should be straightforward.

The exact graph layout, edge interaction, filtering, and clustering are not finalized. Avoid designing elaborate graph controls before the core interaction is clear.

## 9. AI Assistant Experience

AI Assistant is a distinct destination from Global Search.

Its interface should feel like a focused conversation about the user's saved knowledge. Answers should show the actual Quotes and Book/page sources used. The interface must distinguish grounded results from any general explanation and must not imply that sample/demo answers are connected to real user data.

## 10. Theme and Responsive Behavior

- Provide dark and light modes.
- Preserve layout and component hierarchy across themes.
- Keep text contrast and focus states clear in both modes.
- Make the sidebar/navigation usable on narrow screens; the precise mobile navigation pattern remains open.
- Keep book reading comfortable on different screen sizes.

## 11. Existing HTML Prototype

The existing file `knowverse-prototype.html` is an illustrative, client-side prototype. It contains sample data and simulated interactions for Dashboard/Discovery, My Books, Quotes, Connections, AI Assistant, Tags, and theme switching.

It is a visual and interaction reference only. It is not connected to Supabase, Google Drive, a real book reader, or a production AI service. Sample counts and generated responses must not be treated as real product data.

## 12. Design Decisions Still Open

- Final palette, typography, spacing scale, and component details.
- Final responsive navigation behavior.
- Exact landing-page quote and copy.
- Dashboard composition details, while keeping the agreed calm Discovery direction.
- Book detail and reader interactions for PDF/EPUB.
- Quote numbering presentation and behavior.
- Graph View layout and interaction details.
- Public profile/Bookshelf presentation and publishing controls.

---

**Version note:** v0.2.0 records the current design direction and preserves the liked HTML prototype as the reference. It intentionally avoids treating unapproved feature expansions as requirements.
