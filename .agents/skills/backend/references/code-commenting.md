# Code Commenting Policy

Every `.ts`/`.tsx` file follows a **4-layer commenting hierarchy** optimized for human readability and AI agent context.

## Layer Hierarchy

| Layer                         | Format                | When to Use                                     | AI Benefit                                       |
| :---------------------------- | :-------------------- | :---------------------------------------------- | :----------------------------------------------- |
| **L1 — File Header**          | `/** ... */` block    | Every file — module purpose, usage, `@see` refs | Full context before AI reads any code            |
| **L2 — Section Separator**    | `// ===...===` banner | Group related exports/logic within a file       | Module boundary signals for AI                   |
| **L3 — Declaration Doc**      | `/** ... */` TSDoc    | Every exported function, type, table, constant  | Direct context for inline suggestions            |
| **L4 — Inline Clarification** | `// ...` single-line  | Non-obvious logic, edge cases, business rules   | Prevents AI from removing intentional complexity |

## L1 — File Header Template

````typescript
/**
 * =============================================================================
 * MODULE NAME
 * =============================================================================
 *
 * Brief description of what this module does and WHY it exists.
 *
 * USAGE:
 * ```ts
 * import { thing } from '@/lib/module';
 * const result = thing();
 * ```
 *
 * @see https://relevant-docs-link.com
 * =============================================================================
 */
````

## L3 — Declaration Doc Examples

**Server Action:**

```typescript
/**
 * Updates a user's subscription tier after successful payment.
 *
 * Called by payment webhook handlers after checkout completion.
 * Validates ownership before mutating — users can only update their own profile.
 *
 * @param userId - The authenticated user's ID from requireUser() / verifyAdmin()
 * @param tier - Target tier: 'free' | 'starter' | 'pro'
 * @returns ActionResult with updated profile or error message
 * @throws Never — errors are caught and returned as ActionResult
 *
 * @see getPaymentProvider() for checkout flow
 * @see lib/config/pricing.ts PRICING_TIERS for tier definitions
 */
```

## Key Principles

> [!IMPORTANT]
>
> 1. **WHY over WHAT** — NEVER restate what code does; explain _why_ it exists
> 2. **TSDoc tags** — use `@param`, `@returns`, `@example`, `@see`, `@throws` on all exports
> 3. **Section separators are mandatory** — every logical group uses the `// ===` banner
> 4. **File headers are mandatory** — every `.ts`/`.tsx` file gets an L1 header block
> 5. **No noise comments** — NEVER write `// increment counter` or `// return the result`
> 6. **Comments do not waive standards** — fix weak typing, raw `.select()`, or missing validation instead of documenting around it
> 7. **Reference drift is a bug** — if comments mention test totals, table counts, payment fallback behavior, or workflow inventory, update the corresponding docs and `.agents` references in the same change
> 8. **Security helper contracts need failure comments** — helpers such as redirect allowlists, query parsers, and CSRF validators should document what returns `null`/failure and what the caller must do with it
