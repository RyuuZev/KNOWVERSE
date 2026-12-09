# Knowverse — Conversation Summary

**Updated:** 7 November 2026  
**Purpose:** A concise handoff of the product decisions and open questions discussed so far.

## 1. Product Idea

Knowverse is a personal “second brain” for knowledge discovered through reading. Its purpose is to help users save meaningful quotes from books, record their own interpretations, and rediscover those ideas later.

**Working tagline:** “Build your second mind.”

Core loop: **Read → Capture → Understand → Rediscover.**

The product should remain focused and simple. Avoid feature creep and complex dashboard systems that do not clearly support this loop.

## 2. Confirmed Product Decisions

### Books

- Users can add books as **Metadata Only** or **Full Book Upload**.
- Metadata Only books do not need a digital file.
- Full Book Upload supports PDF/EPUB reading through the website.
- Book metadata can be entered manually or retrieved automatically where possible (for example, using ISBN).
- The chosen metadata approach is **both automatic and manual**: retrieve when possible, then allow the user to review, edit, or fill in missing data.
- The metadata lookup provider has not been selected.

### Quotes

- Every Quote **must be linked to a Book**.
- A Book does **not** need an uploaded file to have Quotes.
- Quote data conceptually includes quote text, source Book, optional page number, source location, one Explanation, Tags, visibility, and timestamps.
- Each Quote has exactly **one editable Explanation**.
- The user writes the interpretation; AI can optionally help draft or improve it.
- The user can apply multiple Tags to a Quote.

### Tags

- Tags are created and managed manually by the user.
- A Tag can be reused across multiple Quotes and Books.
- AI auto-tagging is not part of the current concept.

### Search and AI

- Global Search is regular, non-AI search over Books, Quotes, page numbers, Tags, and Explanations.
- AI Assistant is separate and accepts natural-language questions about the user's saved collection.
- AI answers must refer to real saved Quotes and show their source Book/page where available. No fabricated quotes or references.

### Connections and Discovery

- Connections explores relationships between ideas/Quotes across Books.
- Connections should include a Graph View with selectable nodes and inspectable relationship explanations.
- The intended connection generation approach is hybrid: analyze new Quotes and existing records, store candidate links, and show them when the user explores Connections.
- Users can flag inaccurate connections.
- Dashboard Discovery is hybrid: intelligent, random, and guided.
- Discovery should look calm and minimal at first, with deeper exploration available by choice.
- The user objected when the design discussion became too complex. Ideas such as elaborate trails, several feed modes, and notification systems are not approved requirements.

### Privacy and sharing

- Knowverse is a public-facing website with private user libraries.
- All personal content is private by default.
- Users may explicitly publish selected Books/Quotes or interpretations to a public profile/Bookshelf.
- Uploaded full-book files must never become public automatically.

### Accounts and file storage

- Google Sign-in is the intended sign-in method.
- Google Sign-in does not automatically grant Google Drive access; Drive requires separate OAuth consent.
- Full book files are intended to be stored in each user's own Google Drive, in a Knowverse/Books folder.
- Supabase stores metadata and Drive file references, not the full book files.
- Removing a Book from Knowverse must not automatically delete the Drive file. Deletion from Drive should be a separate explicit action.
- Use the narrowest feasible Drive permissions. The exact OAuth scope, verification process, token handling, and recovery behavior remain open.

## 3. Confirmed Technology Direction

- **Next.js** — selected web framework.
- **Supabase** — selected backend platform (PostgreSQL, Auth, and RLS).
- The user plans to ask an **AI coding agent** to implement the application later.

No other frontend library, styling framework, AI provider, or deployment platform should be recorded as finalized unless the user confirms it.

## 4. Database Discussion So Far

### Conceptual entities

- Users
- Books
- Quotes
- Tags
- Quote–Tag join records
- Connections

### Books — preliminary fields discussed

`id`, `user_id`, `title`, `author`, `publisher`, `publication_year`, `isbn`, `description`, `cover_url`, `source_type`, `drive_file_id`, `created_at`.

The key rule is that `drive_file_id` is optional because a Metadata Only Book is valid. `source_type` was proposed to distinguish Metadata Only and Full Book Upload.

### Quotes — preliminary fields discussed

`id`, `book_id`, `user_id`, `content`, `page_number`, `explanation`, `source_location`, `visibility`, `created_at`.

The key rule is that `book_id` is required. These fields are a draft for discussion, not a finalized schema or SQL migration.

### Quote numbering

- Quote numbers are generated automatically.
- Numbering follows save order within each Book (`Quote #01`, `Quote #02`, etc.).
- Users do not need to enter the sequence number manually.
- Behavior after deletion or display-order changes remains open.

## 5. Design Direction

- The user likes the existing `knowverse-prototype.html` design and wants to retain it as the visual reference.
- Cosmic, modern, editorial visual identity.
- Dark mode: deep charcoal/cosmic purple with restrained glow.
- Light mode: ivory/soft white with muted purple accents.
- Same layout across themes.
- Landing page: central quote, short explanation, Sign in/Create account; signed-in users see Go to Dashboard.
- Prototype includes Dashboard/Discovery, My Books, Quotes, Connections, AI Assistant, Tags, and theme switching.
- Prototype is illustrative only, not connected to production backend, Drive, reader, or AI.

## 6. Current State of Discussion

The conversation has moved from concept and visual direction into the initial technology and database discussion.

The latest database topic was the `Quotes` table. The user confirmed automatic Quote numbering in save order within each Book. What should happen after a Quote is deleted or its display order changes remains open.

## 7. Open Questions (Do Not Assume Decisions)

- Final SQL schema, constraints, indexes, and RLS policies.
- Exact Quote numbering rule.
- Metadata lookup provider and matching behavior for ISBNs.
- Exact Google Drive OAuth scope, token lifecycle, app verification, and failure handling.
- PDF/EPUB reader implementation and stable source-location format.
- Final dashboard layout details and responsive navigation.
- Graph View layout and interaction details.
- Public Bookshelf and publishing controls.
- Backup/recovery strategy.
- AI provider/model and embedding/retrieval choices.

## 8. Collaboration Preference

The user owns the product concept. The assistant should act as a brainstorming partner and help develop the user's ideas, not take over product decisions or produce unsolicited large specifications. Move incrementally, distinguish confirmed decisions from suggestions, keep the experience simple, and ask one focused question at a time when needed.
