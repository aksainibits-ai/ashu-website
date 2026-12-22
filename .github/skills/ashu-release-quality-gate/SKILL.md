---
name: ashu-release-quality-gate
description: Mandatory workflow for every Ashu Website code change, CI failure, release, or deployment. Diagnose failures from evidence, avoid redundant Actions runs, and never claim success without verification.
---

# Ashu Website Release Quality Gate

## Purpose
One complete, evidence-based release with minimal CI noise and no speculative commits. Vercel READY is not proof that application workflows or production smoke tests pass.

## Before changing code
1. Inspect current main SHA, PRs, branches, production deployment and SHA, Supabase schema/migrations when relevant, and every workflow under .github/workflows.
2. For every failed Actions run, retrieve run metadata, jobs, steps and logs. Record run URL, event, branch, SHA, job, failing step and error.
3. Classify the root cause: code defect, brittle assertion, missing configuration, permissions, external outage, concurrency/cancellation, or infrastructure.
4. Map every workflow trigger (push, pull_request, schedule, workflow_dispatch, deployment). Identify duplicate checks and Vercel/GitHub overlap.
5. Do not guess when logs are inaccessible. Report the exact evidence gap and do not label a run fixed.

## CI design
1. Keep one authoritative PR quality gate for typecheck, tests, build, security and required regression checks.
2. Keep production monitoring separate from PR CI; run it on a low-noise schedule and manual dispatch, not every main push.
3. Avoid duplicate workflows that repeat the same typecheck/build on both PR and push.
4. Use concurrency cancellation for superseded PR runs, but do not cancel unrelated production checks.
5. Use pinned third-party action SHAs where practical and least-privilege permissions.
6. Smoke tests should validate stable contracts (status, content type, valid JSON schema, essential route response), not fragile exact page copy.
7. Use bounded timeouts and actionable failure output. Never hide failures with continue-on-error, broad || true, or skipped tests.

## Release
1. Work in one release branch; batch changes rather than pushing speculative commits.
2. Run the complete affected checks before opening the PR.
3. Verify the PR's actual checks and review the diff.
4. Merge once after required gates pass; deploy once.
5. Verify production deployment ID, READY state, deployed commit SHA, aliases, runtime errors, and critical public/API journeys.
6. A live endpoint is verified only after an actual request and recorded response.

## Notifications
- Repository changes can reduce avoidable failed-run emails, but cannot control GitHub account email preferences.
- Never claim to have changed account-wide notification settings without the user's explicit account action.
- Do not disable correctness/security gates merely to silence notifications.

## Final report
State main SHA, PR and merge status, production deployment ID/state/SHA, CI results with links, smoke results, relevant migration status, remaining blockers, and anything not tested.

## Stop condition
Do not say "all done", "fully working", or "successfully deployed" without observable evidence for every mandatory gate. A READY deployment with a failed workflow is a deployed artifact, not a verified release.
