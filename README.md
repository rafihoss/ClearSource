# ClearSource MVP

ClearSource is an MVP web app for ingredient verification workflows where users upload product packaging photos, the app checks a verified product knowledge base first, and only drafts a manufacturer inquiry when the product still needs clarification.

## Current Workflow

1. User uploads 1-3 product images and submits a case.
2. The app runs mocked extraction to pull product name, brand, ingredients, UPC, and visible contact info.
3. The app runs a retrieval step against the verified product knowledge base.
4. If a verified match is found, the user sees the matched status and supporting evidence.
5. If no verified match is found, the app:
   - flags doubtful ingredients with explanations
   - discovers contact email options
   - drafts a manufacturer inquiry email
   - gives the user send-it-yourself tools (`copy`, `mailto`, Gmail compose link)
6. The user pastes the manufacturer reply back into the app.
7. Admin reviews the case and sets the final verdict.

Important rules:
- The app does not auto-approve or auto-disapprove products.
- The app does not auto-send manufacturer emails.
- Final verdict is always human/admin.

## Tech Stack

- Next.js 16 App Router
- TypeScript
- Tailwind CSS
- Prisma ORM + PostgreSQL
- Clerk authentication
- Mocked extraction, contact lookup, retrieval scoring, and reply summarization

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create environment file:
```bash
cp .env.example .env
```

3. Configure `.env`:
- `DATABASE_URL`
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
- `CLERK_SECRET_KEY`
- Optional local fallback: `DEMO_USER_EMAIL`

4. Generate Prisma client and run migrations:
```bash
npm run prisma:generate
npm run prisma:migrate -- --name init
```

5. Seed sample data and knowledge base entries:
```bash
npm run prisma:seed
```

6. Start the app:
```bash
npm run dev
```

## Verified Product Data

Source files:
- PDF source: `data/products-status.pdf`
- Parsed import file: `data/verified_products.json`

The JSON file contains normalized verified product and policy-rule records with:
- product metadata
- approved/disapproved/conditional/unknown status
- notes
- evidence snippets
- tags

The seed script imports `data/verified_products.json` into the database as `KnowledgeBaseEntry` records.

## RAG Design

This MVP uses a retrieval service interface with deterministic matching rather than embeddings.

Current matching order:
- exact UPC match when available
- fuzzy overlap on product name
- fuzzy overlap on brand
- overlap on ingredient/tags/notes

The app stores top retrieval matches per submission so the UI can show:
- matched knowledge base entry
- score
- why it matched
- evidence snippets and sources

The schema also includes a knowledge-base embedding model so embeddings/pgvector can be added later without changing the surrounding workflow.

## Main App Surfaces

- `/` landing page
- `/dashboard` user dashboard
- `/submissions/new` new submission
- `/submissions/[id]` submission detail
- `/admin` admin dashboard
- `/admin/submissions/[id]` admin review

## Current Status Model

- `received`
- `extracted`
- `rag_checked`
- `verified_match_found`
- `needs_inquiry`
- `inquiry_drafted`
- `awaiting_user_send`
- `awaiting_reply`
- `under_review`
- `verdict_set`
- `failed`

## Seeded Demo Cases

- verified cheese case with enzyme ambiguity and KB evidence
- no-match case that generates a user-sent inquiry draft
- conditional processed-cheese rule
- disapproved snack examples
- admin-review case with pasted manufacturer reply

## What Is Still Mocked

- OCR / vision extraction
- contact lookup
- similarity retrieval scoring
- embeddings / pgvector search
- reply summarization
- persistent image storage
- inbound email parsing

## Documentation

- ADRs: `docs/decisions/`
- Reflections: `docs/reflections/`
