# 📦 Supply Chain Security

> Dependency governance, vulnerability response SLAs, and build integrity controls.

## Dependency Governance

### Approval Process

1. **New deps** — review: package size, maintenance status, license (MIT/Apache 2.0/ISC), download count, CVEs
2. **Security-critical** (auth, crypto, payment SDKs) — pinned to exact versions, no `^` or `~`
3. **Transitive risks** — `npm run security:audit` in CI + weekly Dependabot scans

### Approved Packages

| Category    | Packages                                                   | Version Policy    |
| :---------- | :--------------------------------------------------------- | :---------------- |
| Auth/Crypto | `@supabase/ssr`, `@supabase/supabase-js`                   | Exact pin         |
| Payments    | `stripe`, `@polar-sh/sdk`, `@lemonsqueezy/lemonsqueezy.js` | Exact pin         |
| Database    | `drizzle-orm`, `drizzle-kit`, `postgres`                   | Exact pin         |
| Framework   | `next`, `react`, `react-dom`                               | Minor range (`~`) |
| UI          | `@radix-ui/*`, `shadcn` components                         | Patch range       |
| Dev tools   | `vitest`, `eslint`, `typescript`                           | Latest minor      |

---

## ⏱️ Vulnerability Response SLA

| Severity                  | Response    | Action                 |
| :------------------------ | :---------- | :--------------------- |
| **Critical** (CVSS 9.0+)  | 24 hours    | Patch, rebuild, deploy |
| **High** (CVSS 7.0–8.9)   | 7 days      | Patch in next release  |
| **Medium** (CVSS 4.0–6.9) | 30 days     | Patch when convenient  |
| **Low** (CVSS 0.1–3.9)    | Next sprint | Evaluate and patch     |

---

## 🤖 Automated Controls

| Control            | Tool                            | Trigger                         |
| :----------------- | :------------------------------ | :------------------------------ |
| Vulnerability scan | `npm run security:audit`        | Every CI run                    |
| SBOM generation    | `@cyclonedx/cyclonedx-npm`      | Every CI run (90-day retention) |
| Dependency updates | Dependabot                      | Weekly PRs                      |
| Lockfile integrity | `npm ci` (not `npm install`)    | Every CI run                    |
| Version pinning    | `.npmrc` (`engine-strict=true`) | Every install                   |

---

## 🔒 Lockfile Policy

- **CI/CD** — `npm ci` only. Fails if `package-lock.json` mismatches `package.json`.
- **Local dev** — `npm install` normally. Commit `package-lock.json` changes.
- **Never** — `npm install --force` or `--legacy-peer-deps` without documented justification.

---

## 📋 SBOM

Generated every CI run via CycloneDX (`@cyclonedx/cyclonedx-npm@^4.2.0` devDependency):

```bash
npm run sbom
# Equivalent to: cyclonedx-npm --output-file sbom.json --output-reproducible
```

- Format: CycloneDX JSON (reproducible output)
- Retention: 90 days (GitHub Actions artifact)
- Contents: all production + dev dependencies with versions and licenses
- Access: GitHub Actions → workflow run → Artifacts
- Local: `sbom.json` in project root (gitignored)

---

## 🚨 Incident Response

Critical dependency vulnerability discovered:

1. Check if vulnerable code path is reachable in our codebase
2. Reachable → patch immediately, deploy within 24 hours
3. Not reachable → document finding, patch within 7 days
4. Log in `auth_events` for audit trail

---

**_Built with_ ❤️ _by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
