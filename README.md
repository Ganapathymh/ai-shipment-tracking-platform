# AI Shipment Tracking & Logistics Operations Platform

An end-to-end logistics platform built for a trading company: it tracks ocean shipments automatically, alerts the team when something changes, manages purchase orders and project worksheets, sends clients branded progress updates with an AI-generated status image, and includes an **AI assistant** that answers shipment and procedure questions using **tool calling and RAG**.

It runs in production on a self-hosted **n8n** workflow (≈300 nodes, 22 webhook endpoints, 3 schedules) with a single-page web dashboard as the front end.

> **Note:** this is a sanitized public copy. Company names, client data, server addresses, e-mail addresses, logos and credentials have been replaced with placeholders (e.g. `Acme Trading`, `your-n8n-host.example.com`). No real shipment or customer data is included.

---

## The problem

- Shipment status was checked by hand on carrier websites, one B/L at a time.
- There was no early warning when an ETA slipped or a vessel changed.
- Clients chased the sales team by phone and e-mail for updates.
- PO progress, line items and documents lived in scattered spreadsheets.

## The solution

| Area | What it does |
|---|---|
| **Live tracking** | Track by B/L or container number. Shipments are registered with the **Portcast API**; status, ETA, vessel, delays and transshipments refresh **every 10 minutes**, plus Portcast **push webhooks** for real-time events. |
| **Change alerts** | Compares each update with the stored record and e-mails the team when the status, ETA or vessel changes. Daily overdue check at 09:00. |
| **Client updates** | One-click client update page (secured with a random share key) and a branded e-mail. An **OpenAI Images** call generates a progress image from the shipment data; the prompt is built in code and can be reviewed and rewritten before sending. |
| **PO & project management** | Imports, exports and projects; purchase orders with line items; delivery tracking (container and break-bulk); PO progress report page. |
| **Worksheets & Excel** | Project worksheets with Excel upload, validation and download; bulk vendor/client import. |
| **Secure access** | E-mail one-time-code sign-in (crypto-random codes and session tokens), section-based permissions per user, user administration and an activity log. |
| **AI assistant (RAG + tool calling)** | Staff ask questions in plain English. Shipment questions use LLM **tool calling** over PostgreSQL; procedure questions use a **RAG pipeline** (chunking, OpenAI embeddings, semantic search, grounded answers with sources). Includes retrieval evaluation and 24 unit tests. See [assistant/](assistant/). |
| **Unsubscribe** | Clients can opt out of update e-mails through a signed link. |

## Architecture

```mermaid
flowchart LR
    U[Team dashboard<br/>single-page app] -- HTTPS / JSON --> W
    C[Client update page] -- share key --> W
    subgraph N8N[Self-hosted n8n]
        W[22 webhook endpoints] --> L[Code nodes<br/>validation, shaping, rules]
        L --> D[(n8n Data Tables)]
        S1[Every 10 min sync] --> P
        S2[Daily 02:00 sync] --> P
        S3[Daily 09:00 overdue check] --> D
        P[Portcast API client] --> D
        PW[Portcast push webhook<br/>401 on bad signature] --> D
        L --> AI[OpenAI Images]
        L --> M[Microsoft 365 / Outlook<br/>alerts, codes, client e-mails]
    end
    P <--> PC[(Portcast<br/>tracking provider)]
    U -- questions --> A
    subgraph AST[AI Logistics Assistant - FastAPI]
        A[Agent<br/>OpenAI Responses API] -- tool calls --> DB[(PostgreSQL<br/>shipments)]
        A -- RAG --> R[Embeddings index<br/>policy documents]
    end
```

More detail on each workflow section: [docs/architecture.md](docs/architecture.md).

## Repository layout

```
assistant/                  AI Logistics Assistant: tool calling + RAG (Python, FastAPI)
  api.py, main.py           API endpoints and tool-calling agent
  read_documents.py         Ingestion and chunking
  semantic_search.py        Embeddings and semantic search
  policy_index.py           Saved embeddings index
  evaluation/, tests/       Retrieval evaluation and 24 unit tests
frontend/
  shipment-tracker.html     Single-page dashboard (vanilla JS, no build step)
n8n/
  code-nodes/               Selected n8n Code-node logic (JavaScript)
    build-client-update.js    Builds the client update page and e-mail
    build-image-prompt.js     Turns shipment data into an image prompt
    build-po-report-page.js   PO progress report (lines, delivery dates, status)
    manage-users.js           Users, permissions and activity log
    parse-trade-save.js       Validates and saves imports / exports / projects
    parse-ws-save.js          Validates and saves project worksheets
    shape-ops-list.js         Shapes inventory / distribution lists for the UI
    shape-worksheet.js        Shapes worksheet data for the UI
docs/
  architecture.md           Workflow sections, endpoints, schedules, data model
sample-data/
  sample-shipment.json      Made-up example record
```

## Tech stack

Python · FastAPI · Pydantic · OpenAI (Responses API, embeddings, Images) · PostgreSQL · pytest · n8n (self-hosted) · JavaScript (n8n Code nodes, vanilla JS front end) · n8n Data Tables · Portcast API (REST + push webhooks) · OpenAI Images API · Microsoft 365 / Outlook · Vercel (front-end hosting) · DigitalOcean + Caddy (n8n hosting)

## Engineering notes

- **Change detection:** each sync compares the incoming status, ETA and vessel with the stored row, and only alerts on real changes, so the team is not spammed.
- **Webhook security:** the Portcast push endpoint checks the request and returns `401` for unauthorised calls; it acknowledges valid pushes with `202` and processes them asynchronously.
- **Auth:** sign-in codes, session tokens and share keys are generated with n8n's crypto node; sessions are checked on every API call, and sign-out invalidates the session.
- **Least privilege:** permissions are section-based, so a user only sees the parts of the dashboard they need.
- **Human in the loop:** AI image prompts are shown before generation and can be rewritten; client e-mails are sent only after a user confirms.

## Running your own copy

1. Import the workflow into n8n and create the Data Tables listed in `docs/architecture.md`.
2. Add credentials for Portcast, OpenAI and Microsoft Outlook in n8n.
3. Replace `your-n8n-host.example.com` in `frontend/shipment-tracker.html` with your n8n URL.
4. Host the front end on any static host (for example Vercel).

---

Built by **Ganapathy M H**. [LinkedIn](https://www.linkedin.com/in/ganapathy-mh-665238334/)
