# Security Specification — CareerPath AI Firestore Rules

## 1. Data Invariants
1. **Strict Owner Isolation**: Every user document and subcollection (`/users/{userId}/...`) is readable and writable exclusively by the authenticated user whose `request.auth.uid == userId`.
2. **Verified Email Mandate**: All write operations (`create`, `update`, `delete`) require `request.auth.token.email_verified == true`.
3. **PII Split Collection**: PII (`email`, `fullName`, `academicPerformance`) is stored exclusively in `/users/{userId}/private/profile`, separated from `/users/{userId}` workspace metadata.
4. **Immutable Identity & Creation Time**: `uid` and `createdAt` cannot be modified after creation. `createdAt` and `updatedAt` must equal `request.time`.
5. **Bounded Arrays & Strings**: Every string field has strict `.size()` bounds; every array (`technicalSkills`, `softSkills`, `interests`, `hobbies`, `completedMilestones`, `subjects`) has strict `.size()` caps and element-type validation.
6. **Path ID Hardening**: All path parameters (`userId`, `docId`, `assessmentId`, `careerId`, `courseId`, `messageId`, `termId`) must satisfy `^[a-zA-Z0-9_\-]+$` and length `<= 128`.
7. **Zero Unauthenticated or Cross-Tenant Lists**: Subcollection `list` operations evaluate `resource.data.uid == request.auth.uid`.

## 2. Adversarial Test Matrix ("Dirty Dozen" Payloads)
1. **Cross-Tenant Read**: User B attempts `get(/users/userA/private/profile)` -> `PERMISSION_DENIED`.
2. **Cross-Tenant Write**: User B attempts `set(/users/userA/assessments/a1, ...)` -> `PERMISSION_DENIED`.
3. **UID Spoofing**: User A attempts `create(/users/userA/assessments/a1, { uid: "userB", ... })` -> `PERMISSION_DENIED`.
4. **Shadow / Ghost Field Injection**: User A attempts `create(/users/userA, { ..., isAdmin: true })` -> `PERMISSION_DENIED` (`hasOnly` blocks unknown keys).
5. **Unverified Email Write**: User A with `email_verified: false` attempts profile write -> `PERMISSION_DENIED`.
6. **Oversized String Poisoning**: User A submits `careerGoals` with 5,000 characters -> `PERMISSION_DENIED` (`size() <= 800`).
7. **Unbounded Array Exhaustion**: User A submits `technicalSkills` with 100 items or `subjects` with 40 items -> `PERMISSION_DENIED` (`size() <= 30` / `25`).
8. **Invalid Array Element Type**: User A submits `technicalSkills: [12345]` -> `PERMISSION_DENIED`.
9. **Client Timestamp Forgery**: User A submits `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time` -> `PERMISSION_DENIED`.
10. **Immortal Field Mutation**: User A updates `/users/userA` attempting to change `createdAt` or `uid` -> `PERMISSION_DENIED`.
11. **Invalid Document ID Injection**: User A writes `/users/userA/roadmaps/bad$id` or `/users/userA/academics/bad$term` -> `PERMISSION_DENIED`.
12. **Out-of-Range Course Progress / Grading System**: User A writes `courseProgress` with `progressPercent: 150` or `academics` with `gradingSystem: "hacked"` -> `PERMISSION_DENIED`.
