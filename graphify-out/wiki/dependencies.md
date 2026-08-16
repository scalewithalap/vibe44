# dependencies

> 21 nodes · cohesion 0.21

## Key Concepts

- **invoices/index.ts** (26 connections) — `lib/invoices/index.ts`
- **service.ts** (18 connections) — `lib/invoices/service.ts`
- **download/route.ts** (16 connections) — `app/api/invoices/[id]/download/route.ts`
- **pdf.tsx** (9 connections) — `lib/invoices/pdf.tsx`
- **GET()** (8 connections) — `app/api/invoices/[id]/download/route.ts`
- **invoices/types.ts** (6 connections) — `lib/invoices/types.ts`
- **generateInvoicePDF()** (4 connections) — `lib/invoices/pdf.tsx`
- **buildInvoiceData()** (4 connections) — `lib/invoices/service.ts`
- **getInvoiceWithUser()** (4 connections) — `lib/invoices/service.ts`
- **getUserInvoices()** (4 connections) — `lib/invoices/service.ts`
- **InvoiceData** (4 connections) — `lib/invoices/types.ts`
- **InvoiceLineItem** (4 connections) — `lib/invoices/types.ts`
- **InvoicePDF()** (3 connections) — `lib/invoices/pdf.tsx`
- **createInvoice()** (3 connections) — `lib/invoices/service.ts`
- **CreateInvoiceParams** (3 connections) — `lib/invoices/types.ts`
- **formatCurrency()** (2 connections) — `lib/invoices/pdf.tsx`
- **formatDate()** (2 connections) — `lib/invoices/pdf.tsx`
- **generateInvoiceNumber()** (2 connections) — `lib/invoices/service.ts`
- **getInvoice()** (2 connections) — `lib/invoices/service.ts`
- **dynamic** (1 connections) — `app/api/invoices/[id]/download/route.ts`
- **styles** (1 connections) — `lib/invoices/pdf.tsx`

## Relationships

- [captureError](captureError.md) (12 shared connections)
- [app.ts](app.ts.md) (8 shared connections)
- [getEffectiveUserId](getEffectiveUserId.md) (5 shared connections)
- [getDefaultTierId](getDefaultTierId.md) (4 shared connections)
- [app/layout.tsx](app-layout.tsx.md) (2 shared connections)
- [sidebar.tsx](sidebar.tsx.md) (1 shared connections)
- [Steps](Steps.md) (1 shared connections)
- [logger.ts](logger.ts.md) (1 shared connections)
- [Plans & Billing](Plans_&_Billing.md) (1 shared connections)
- [schema.ts](schema.ts.md) (1 shared connections)

## Source Files

- `app/api/invoices/[id]/download/route.ts`
- `lib/invoices/index.ts`
- `lib/invoices/pdf.tsx`
- `lib/invoices/service.ts`
- `lib/invoices/types.ts`

## Audit Trail

- EXTRACTED: 81 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*