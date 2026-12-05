# Lekhan (working title)

Multilingual **property legal drafting** web app. Enter the facts of a transaction once, then generate an editable, formatted **Marathi or English** DOCX deed from versioned templates, with a review trail, an audit log and a portal-ready data sheet.

> **Drafts only.** Generated documents must be reviewed by a qualified professional before execution or registration. This software does not provide legal advice and never states that a document is legally valid.

## Table of contents
- [Status](#status)
- [Why this exists](#why-this-exists)
- [Features](#features)
- [Architecture](#architecture)
- [Tech stack](#tech-stack)
- [Quick start](#quick-start)
- [Configuration](#configuration)
- [Testing and CI](#testing-and-ci)
- [Repository layout](#repository-layout)
- [Known limitations](#known-limitations)
- [Documentation](#documentation)
- [Principles](#principles)
- [Licence](#licence)

## Status

Implemented and documented; **not production-validated.**

| Area | State |
|---|---|
| Template library | 76 template folders: **1 approved** (`sale_deed_plot_mr`, still awaiting documented legal sign-off), **74 draft**, **1 broken source** (`version_seq_deed`). |
| Draft templates | Internal preview only, watermarked "DRAFT — INTERNAL REVIEW ONLY — NOT FOR EXECUTION"; blocked for the `drafter` role until approved. |
| Languages | Marathi and English language packs. A Hindi pack and 8 Hindi templates exist (all draft); Hindi UI is not built. |
| Verification | Several checks have not been run on the author's host (see [Known limitations](#known-limitations)). |

## Why this exists

Deeds were drafted by copying old, filled-in Word files. Most Marathi/Hindi files use the legacy **Kruti Dev** font (not Unicode), numbering is typed by hand, and the same details are retyped into a government registration portal. Lekhan replaces that with structured data, Unicode templates, automatic numbering, leftover-data checks and an audit trail.

## Features

- Wizard (language, property type, document type) and manifest-driven dynamic forms with repeaters (parties, instalments, witnesses, boundaries)
- DOCX generation from versioned templates through a background worker; idempotent, atomic writes; PDF copy via LibreOffice
- Amount in words (Marathi, English), dates, area/unit conversion
- Template platform: condition DSL, field dependency graph with cycle rejection, DOCX lint, leftover-data lint, sandboxed rendering, lifecycle (draft → review → approved → retired), immutable approved versions
- Kruti Dev/DevLys → Unicode converter (offline `corpus_tools/`)
- Review workflow, document history, automatic numbering, hash-chained audit log with verify/export
- Party and property reuse, portal data-entry sheet
- Advisory (non-blocking) compliance hints: Income Tax 194-IA TDS threshold, Form 60/PAN, Maharashtra Tenancy Act s.63 certificate, MahaRERA disclosure, 30-year title search
- Stamp-duty calculation module driven by a `fee_rules` table (`backend/app/units/stamp_duty.py`); rates must be company-verified
- Roles `admin`, `template_admin`, `reviewer`, `drafter`; server-side sessions, CSRF, login throttling, TOTP MFA (`ENFORCE_MFA`)
- PostgreSQL Row-Level Security with separate DB roles

Not built: Kruti Dev export, duplicate detection, AI drafting, e-signature. See `docs/FEATURES.md` for per-feature status.

## Architecture

Single FastAPI monolith, a separate worker process for generation, PostgreSQL for state, Caddy as reverse proxy in production. See `docs/ARCHITECTURE.md` and `docs/DOCX_GENERATION_FLOW.md`.

API groups under `/api/v1/`: `auth`, `admin`, `dashboard`, `drafts`, `documents`, `templates`, `parties`, `properties`, `pilot`, `advisory`. Details in `docs/API.md`.

## Tech stack

React 18, TypeScript, Vite, Tailwind | FastAPI, SQLAlchemy 2, Alembic | PostgreSQL 16 | docxtpl and LibreOffice (per `docs/SETUP.md`) | Docker Compose, Caddy | pytest, Hypothesis, mutmut, Schemathesis, Vitest, Playwright.

Python 3.12 and Node 22 are the supported versions.

## Quick start

Use Linux, macOS or WSL2 (the Makefile uses `. .venv/bin/activate`). Full guide: `docs/SETUP.md`.

```bash
make setup                              # venv, backend deps, frontend deps
cp backend/.env.example backend/.env    # fill in real random keys; never commit
make dev                                # starts PostgreSQL only
make migrate && make seed               # schema + dev seed data

# then, in three terminals:
cd backend  && uvicorn app.main:app --reload --port 8000
cd backend  && python -m app.worker
cd frontend && npm run dev              # http://localhost:5173
```

PDF export needs LibreOffice and Devanagari fonts (Noto Sans/Serif Devanagari). Production stack: `docker-compose.prod.yml` (db, migrator, api, worker, caddy; secrets via files, see `deploy/secrets.example/`).

## Configuration

Names only; set values in `backend/.env` (see `backend/.env.example`). Never commit secrets.

`ENV`, `DATABASE_URL`, `APP_DATABASE_URL`, `SECRET_KEY`, `MASTER_KEY`, `INDEX_KEY`, `STORAGE_PATH`, `SOFFICE_BIN`, `ALLOWED_ORIGINS`, `SESSION_IDLE_MINUTES`, `SESSION_ABSOLUTE_HOURS`, `ENFORCE_MFA`, `GENERATION_TIMEOUT_SECONDS`, `LIBREOFFICE_TIMEOUT_SECONDS`, `LIBREOFFICE_PROCESS_LIMIT`, `MAX_REQUEST_SIZE_BYTES`, `METRICS_TOKEN`, `METRICS_ALLOWED_IPS`, `TRUSTED_PROXIES`, `SMTP_*`, `SECRETS_DIR`.

## Testing and CI

```bash
make check          # ruff, mypy --strict, import-linter, pytest (cov ≥ 85%), eslint, tsc
make test-golden    # golden document tests
make test-property  # Hypothesis property tests
make test-mutation  # mutation gate (min score 80)
make e2e            # Playwright
```

The repository contains roughly 424 backend test functions in 83 files, 4 Vitest files and 4 Playwright specs (static counts; pass status is not asserted here). GitHub Actions (`.github/workflows/ci.yml`) runs Gitleaks, Ruff, mypy strict, Bandit, pip-audit, an Alembic up/down/up check, an RLS-enabled-and-forced check on tenant tables, unit and PostgreSQL integration tests, the frontend build, a production Docker build, and a nightly security attack harness (`lekhan_attack_harness/`).

## Repository layout

```text
backend/            FastAPI app (app/), migrations, scripts, tests
frontend/           React app (src/features, src/shared), Playwright e2e
corpus_tools/       Offline CLI: convert, scan, cluster (not shipped)
templates-library/  Template folders with manifests
conformance/        Shared DSL and Marathi-number test vectors
deploy/             Compose (dev), Caddyfile, secrets tooling
docs/               PRD, features, architecture, auth, runbook, audits
lekhan_attack_harness/  Security probes
```

## Known limitations

From `docs/KNOWN_LIMITATIONS.md`:

1. Only one template is approved; 74 are drafts; `version_seq_deed` is an invalid DOCX.
2. TypeScript, ESLint, Vitest, Vite build, `mypy --strict`, `import-linter`, PostgreSQL RLS integration tests, the prod Compose stack and headless PDF conversion had not been executed on the author's host.
3. Worker liveness uses a heartbeat file in `STORAGE_PATH`; multi-host deployments need a shared filesystem or a DB-backed heartbeat.
4. Some unit tests (auth matrix, MFA hardening, template lifecycle/immutability, audit action names) had known failures not yet remediated.

## Documentation

Start at `docs/README.md`. Contributors, human or agent, follow `AGENTS.md`; UI rules are in `DESIGN.md`. Security model: `docs/AUTH.md`. Report security issues privately to the maintainer; never include personal data in reports.

## Principles

1. No real personal data in the repository, tests, logs or screenshots.
2. Templates are legal artefacts: versioned, immutable once approved, signed off by a lawyer.
3. Marathi first, English equal; Hindi designed for, built later.
4. DOCX is the master; PDF is a convenience copy.
5. Correct before clever: no `eval`, no floats for money, no silent transliteration, no auto-approval of converted text.

## Licence

Not yet decided. Proprietary, all rights reserved, pending written agreement on code, template and data ownership.

## Credits

Design inspired by the Starbucks reference generated with `getdesign` (VoltAgent `awesome-design-md`). No Starbucks brand assets are used.
