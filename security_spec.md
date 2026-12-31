# Security Specification — Aura Web Studios Portfolio

## 1. Data Invariants

1. **Public Read Isolation**: Unauthenticated visitors and non-admin signed-in users may ONLY `get` or `list` documents in `/projects/{projectId}` where `resource.data.status == 'published'`.
2. **Draft Confidentiality**: Any document with `status == 'draft'` is unreadable via both `get` and `list` unless the caller is verified admin (`request.auth.token.email == 'aurawebstudio.team@gmail.com'` AND `request.auth.token.email_verified == true`).
3. **Strict Admin-Only Writes**: `create`, `update`, and `delete` operations on `/projects/{projectId}` strictly require `isAdmin()`.
4. **No Client Role Escalation**: Admin identity is verified exclusively from the Google-verified auth token email (`email_verified == true`); there is no user-editable `role` or `isAdmin` field anywhere in Firestore.
5. **Immutable Audit & Identity Fields**: `authorId` must equal `request.auth.uid` on create and remain unchanged on update. `createdAt` must equal `request.time` on create and remain unchanged on update. `updatedAt` must equal `request.time` on create and update.
6. **Strict Schema & Bounds**: Unknown/ghost keys are rejected via `keys().hasOnly(...)` on create and action-scoped `diff(existing()).affectedKeys().hasOnly(...)` on update. Every string and list enforces length/size limits.
7. **Safe URL Protocols**: `videoUrl` and `thumbnailUrl` accept only empty string, single-slash root-relative path (`/...`, blocking `//`), or `https://...`. `websiteUrl` accepts only empty string or `https://...`.
8. **Path Variable Hardening**: Single-document operations (`get`, `create`, `update`, `delete`) require `isValidId(projectId)` matching `^[a-zA-Z0-9_\-]+$` with length `<= 128`.
9. **Default-Deny Catch-All**: All paths other than `/projects/{projectId}` deny all reads and writes.

## 2. The "Dirty Dozen" Adversarial Payloads

| # | Attack | Expected Result |
|---|---|---|
| 1 | Unauthenticated `get` on a `status: 'draft'` project | `PERMISSION_DENIED` |
| 2 | Unauthenticated `list` without `where('status', '==', 'published')` | `PERMISSION_DENIED` |
| 3 | Signed-in non-admin `get`/`list` of a `status: 'draft'` project | `PERMISSION_DENIED` |
| 4 | Spoofed admin email with `email_verified: false` attempting `create` | `PERMISSION_DENIED` |
| 5 | Non-admin user attempting `create`, `update`, or `delete` | `PERMISSION_DENIED` |
| 6 | Admin `create` with a ghost field (`isVerified: true`) | `PERMISSION_DENIED` |
| 7 | Admin `create` with forged `authorId != request.auth.uid` | `PERMISSION_DENIED` |
| 8 | Admin `create` with client-forged `createdAt` != `request.time` | `PERMISSION_DENIED` |
| 9 | Admin `update` modifying immutable `createdAt` or `authorId` | `PERMISSION_DENIED` |
| 10 | Admin `create`/`update` with `javascript:alert(1)` in `websiteUrl` or `videoUrl` | `PERMISSION_DENIED` |
| 11 | Admin `create` with oversized `title` (> 120 chars) or `techStack` (> 12 items) | `PERMISSION_DENIED` |
| 12 | Admin `create` with poisoned `projectId` (`bad id/with$chars` or > 128 chars) | `PERMISSION_DENIED` |

## 3. Verification Matrix

- All 12 adversarial payloads are enforced by the rule expressions in `firestore.rules`.
- ESLint `@firebase/eslint-plugin-security-rules` checks static security patterns against `DRAFT_firestore.rules` before promotion to `firestore.rules`.
