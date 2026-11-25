---
phase: 1
title: "Preflight & Branch"
status: pending
priority: P0
effort: "0.25h"
dependencies: []
---

# Phase 1: Preflight & Branch

## Goal

Start from a clean, up-to-date `main` and create the `chore/scaffold` branch without touching any file.

## Files to Create / Modify

- None. Git state only.

## Tasks & Steps

1. Confirm the working tree is clean. If the docs edits are uncommitted, commit them first.
   ```bash
   git status
   git checkout main
   git pull
   ```
2. Confirm there is no app yet. If `package.json` exists, **stop** — another scaffold already landed; re-scope instead of overwriting.
   ```powershell
   Test-Path package.json   # must be False
   ```
3. Record the toolchain. Target Node 22 LTS.
   ```bash
   node -v
   npm -v
   git log -1 --oneline
   ```
4. Create the branch.
   ```bash
   git checkout -b chore/scaffold
   ```
5. Confirm the preserved baseline exists: `AGENTS.md`, `README.md`, `docs/`, `.github/`, `plans/`.
6. Do not create, move, or delete files in this phase.

## Verification

```bash
git branch --show-current        # chore/scaffold
git status --short               # empty
```

- [x] On `chore/scaffold`, clean tree.
- [x] `package.json` does not exist.
- [x] `node -v` is 20+ (22 preferred).

## Risks

- Uncommitted doc edits would leak into the scaffold commit. Commit or stash first.
- Running on an old Node breaks Next 15.5/Once UI; upgrade before Phase 2.
