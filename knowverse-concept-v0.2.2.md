# Knowverse — Product Concept

**Version:** v0.2.2  
**Updated:** 7 November 2026  
**Status:** Working concept; decisions are recorded as confirmed, proposed, or open.

---

## 1. Product Identity

**Knowverse** combines *Knowledge* and *Universe*: a personal universe of knowledge built from books, meaningful quotations, personal interpretations, and connections between ideas.

**Working tagline:** *Build your second mind.*

Knowverse is not simply a book tracker or a place to collect quotations. Its central purpose is to help people preserve what they discover while reading, record what they understand, and rediscover those ideas later.

## 2. Core Experience

The intended experience is deliberately simple:

1. **Read** — a user reads a physical book or a digital book.
2. **Capture** — the user saves a meaningful passage as a Quote and records its source book and page.
3. **Understand** — the user writes an Explanation describing their interpretation. AI may assist, but the user's understanding remains central.
4. **Rediscover** — the user searches, revisits, and explores relationships between ideas they have saved.

The product should support this loop without turning into an overloaded productivity platform.

## 3. Books

A user can add a book in either of two modes:

- **Metadata Only:** save the book's bibliographic information without uploading a digital copy. This supports physical books and books whose files the user does not have.
- **Full Book Upload:** add the book's metadata and upload a PDF or EPUB to the user's Google Drive so it can be read through the Knowverse web reader.

A Book does not require an uploaded file. Every Quote must be associated with a Book, but that Book may be Metadata Only.

### Book metadata

Metadata may include title, author, publisher, publication year, ISBN, genre/category, cover, and description. Users can provide metadata manually or use an automatic lookup when an ISBN is available.

The intended metadata workflow is hybrid:

1. The user enters an ISBN or other supported lookup key.
2. Knowverse attempts to retrieve matching book metadata from an external source.
3. The user reviews and can edit the retrieved values.
4. If lookup is unavailable, incomplete, or inaccurate, the user can enter or correct the information manually.

The metadata provider and lookup implementation have not been selected yet. ISBN lookup is optional, not a requirement for adding a book.

Each Book has a detail page showing its metadata and its saved Quotes. If a digital file is linked, the user can open it in the web reader.

## 4. Quotes and Explanations

A Quote represents a passage the user wants to preserve from a Book.

A Quote should support:

- Original quote text.
- A required relationship to one Book.
- Page number when known.
- A source-location reference that can help return to the passage in a digital book.
- One Explanation written by the user and editable later.
- Optional AI assistance to draft or improve the Explanation.
- Multiple manually assigned Tags.
- Private/public visibility, with private as the default.

The Explanation is the user's interpretation of the quote. AI-generated text must remain editable; it should not replace the user's own thinking.

When a quote is captured from the web reader, selecting text should make it possible to save that selection as a Quote. The reader should preserve enough location information to help the user return to it. Page number alone may not be sufficient for every EPUB layout, so a more stable source-location reference may also be needed.

### Quote numbering and display order

Each Quote receives an automatically generated sequence number based on the order in which it is saved within its Book. For example, the first saved Quote receives `Quote #01`, the next receives `Quote #02`, and so on. Users do not enter this number manually.

The sequence number records save order; it is separate from the Quote's position in the list. Changing the display order must not change a Quote's assigned number.

The default display order within a Book is based on page number, ascending. This allows a Quote saved later from an earlier page to appear in the correct reading order. Quotes without a known page number need a fallback placement rule, which remains open.

Users can also manually rearrange Quotes through drag and drop. When a user changes the order manually, Knowverse must save that custom order and retain it after the user leaves and reopens the Book. The system must not automatically replace a saved manual order with page-number sorting.

The exact interaction for explicitly returning to page-number sorting, as well as the behavior of sequence numbers after a Quote is deleted, remains open. Existing Quote numbers should not be silently recalculated when the display order changes.

## 5. Tags

Tags help users group Quotes by topic or theme.

- Users create, rename, and manage Tags manually.
- A Quote can have multiple Tags.
- The same Tag can be reused on multiple Quotes, including Quotes from different Books.
- Automatic AI tagging is not part of the current concept.

Examples: `Psychology`, `Money`, `Decision Making`.

## 6. Search and AI Assistant

### Global Search

Global Search is conventional, non-AI search. It searches the user's saved records, such as:

- Book titles and authors.
- Quote text.
- Page numbers.
- Tags.
- Quote Explanations.

Global Search should not depend on an AI model.

### AI Assistant

The AI Assistant is a separate feature and interface. It lets users ask natural-language questions about their own saved knowledge, for example:

- Finding a quote the user remembers by its meaning.
- Finding saved ideas about a topic.
- Comparing or exploring relationships between saved Quotes.

Responses must be grounded in real saved records and show the relevant Book and page references where available. The assistant must not invent Quotes, sources, or citations.

## 7. Connections

Connections helps users discover relationships between ideas saved in different Quotes and Books.

The Connections area should include an option to open a **Graph View**:

- Nodes represent saved Quotes or ideas.
- Edges represent relationships between them.
- Selecting a node lets the user inspect the Quote, its Book, page, Explanation, and Tags.
- Inspecting a connection should explain why the ideas were linked.
- Users can navigate from a graph item back to its original Quote or Book.
- Users should be able to flag an inaccurate suggested connection.

The intended generation approach is hybrid: the system may analyze new Quotes and the existing collection in the background, store potential connections, and present them when the user explores Connections. Detailed graph layout and interaction rules remain open.

## 8. Discovery

Discovery is a way to help users rediscover knowledge they have already saved. It is not intended to become a complex recommendation or notification system.

The agreed direction is hybrid:

- **Intelligent Discovery:** surface potentially related ideas from the user's saved collection.
- **Random Discovery:** bring back saved Quotes the user may have forgotten.
- **Guided Discovery:** let the user explore through Books, Tags, or topics.

The experience should feel calm and minimal at first. Deeper exploration and more pathways should be available when the user chooses to explore. Avoid adding unnecessary feed modes, trails, notification systems, or other complexity without a clear user need.

## 9. Accounts, Privacy, and Public Presence

Knowverse is intended to be a public-facing website with private personal libraries.

- The landing page can be visited without signing in.
- Google Sign-in is the intended authentication method.
- Each user has an isolated personal library.
- Books, Quotes, and Explanations are private by default.
- Users may explicitly publish selected content to a public profile or Bookshelf.
- A full-book file must never become public automatically.

Google Sign-in and Google Drive authorization are separate permissions. Signing in with Google does not, by itself, grant Knowverse access to Drive files.

## 10. Storage and Data Platform

### Confirmed technology direction

- **Next.js** is the selected web framework.
- **Supabase** is the selected backend platform, including PostgreSQL, authentication, and Row Level Security (RLS).
- The user intends to have an AI coding agent implement the application later. The concept and design documents should therefore be clear enough to guide the agent, without prematurely turning every open question into a fixed implementation decision.

### Google Drive file storage

Full book files are intended to live in each user's own Google Drive rather than Supabase Storage. A dedicated folder is envisioned:

```text
Google Drive/
└── Knowverse/
    └── Books/
```

Supabase should store the Book metadata and the Drive file reference, not the book file itself.

The Drive integration must use an appropriately limited OAuth permission scope. The exact scope, consent flow, verification requirements, and token lifecycle remain to be confirmed. Access tokens and refresh tokens must never be exposed to the browser or committed to source control; server-side storage and handling must be designed securely.

Removing a Book from the Knowverse library must not automatically delete its original Drive file. Deleting the Drive file should be a separate, explicit action with confirmation.

### Privacy and authorization safeguards

- Apply Supabase RLS so users can access only their own private records.
- Keep service-role keys and OAuth secrets on the server.
- Enforce publication explicitly; private content must not leak through public queries or APIs.
- Treat Google Drive file IDs as references, not proof that a user is authorized to access a file.
- Plan for revoked OAuth access, moved/deleted Drive files, and recovery behavior before production release.

## 11. Conceptual Data Model (Not Final Schema)

The main concepts currently identified are:

- **Users** own their personal libraries.
- **Books** belong to a user and may or may not have a linked digital file.
- **Quotes** belong to a Book and to its owner. A Quote cannot exist without a Book.
- **Tags** belong to a user and can be reused across Quotes.
- **Quote–Tag relationships** connect Quotes to multiple Tags.
- **Connections** relate saved Quotes or ideas.

A preliminary Books record may contain an ID, user ID, bibliographic metadata, a source type (`metadata_only` or `full_book`), an optional Drive file ID, and timestamps.

A preliminary Quotes record may contain an ID, Book ID, owner ID, quote text, optional page number, one Explanation, optional source-location data, visibility, a save-order sequence number, a persisted display-order value, and timestamps.

The save-order sequence number and display-order value serve different purposes: the former identifies the Quote's position in the save sequence, while the latter controls its position in the Book's displayed list. These are conceptual fields, not an approved SQL schema. Constraints, ownership rules, ordering behavior, indexes, and exact types must be designed before implementation.

## 12. Product Principle

> Knowverse is not about how many features it has. It is about how meaningfully users can preserve and rediscover what they have learned.

When choosing between a new feature and a simpler experience, prefer the simpler experience unless the feature clearly supports the core loop: Read → Capture → Understand → Rediscover.

---

**Version note:** v0.2.2 incorporates the confirmed Quote display-order behavior discussed on 7 November 2026. It is a working concept, not a final PRD or database specification.
