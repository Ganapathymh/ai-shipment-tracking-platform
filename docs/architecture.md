# Architecture

The back end is one n8n workflow of roughly 300 nodes, organised into sections. Node mix: 88 Data Table operations, 63 Code nodes, 50 IF branches, 22 webhooks with 38 response nodes, 6 HTTP requests, 6 Outlook sends, 4 crypto nodes, 3 schedule triggers.

## Workflow sections

| Section | Trigger | What it does |
|---|---|---|
| Dashboard page | Webhook | Serves the dashboard HTML and logo. |
| Dashboard sign-in | Webhooks: code request, verify, sign-out | E-mails a one-time code (crypto-random), verifies it, issues and revokes session tokens. |
| Track API | Webhook | Validates a B/L or container number, registers it with Portcast, stores the shipment. |
| Shipment list | Webhook | Returns the shipments the signed-in user is allowed to see. |
| Portcast (live) | Schedule: every 10 minutes, daily 02:00 | Fetches shipment updates from Portcast and syncs them into Data Tables. |
| Portcast push (live) | Webhook | Receives real-time pushes; rejects unauthorised calls with 401, accepts valid ones with 202. |
| Portcast cache | Internal | Caches provider responses to limit API calls. |
| Change alerts | After each sync | Compares status, ETA and vessel with the stored row and e-mails the team on change. |
| Overdue check | Schedule: daily 09:00 | Finds overdue shipments and sends a summary e-mail. |
| E-mail on request | Webhook | Sends a status e-mail for one shipment. |
| Unsubscribe | Webhook | Opt-out link for update e-mails. |
| Client update page | Webhook + share key | Builds a client-facing progress page for a shipment or PO. |
| Client update image | Webhooks | Builds an image prompt from shipment data, calls OpenAI Images, stores and serves the file. |
| Imports / exports / projects | Webhooks: list, save | Trade records with validation. |
| Import inventory / export distribution | Webhooks: list, save | Line-level stock and distribution tracking. |
| Project worksheets | Webhooks: get, save | Worksheets with Excel validation and permissions. |
| Bulk vendor / client import | Webhook | Bulk upload of parties. |
| Users | Webhook | User admin, section permissions, activity log. |

## API endpoints (front end → n8n)

`auth-request`, `auth-verify`, `auth-logout`, `shipment-track`, `shipment-list`, `shipment-email`, `tracking-dashboard`, `trade-list`, `trade-save`, `ops-list`, `ops-save`, `ws-get`, `ws-save`, `users-admin`, `client-update`, `client-image`, `client-image-file`

All are `POST /webhook/<name>` calls with a JSON body; every call except sign-in carries the session token.

## Data model (n8n Data Tables)

- **Shipments:** B/L or container number, carrier, mode (container or break-bulk), status, ETA, vessel, last update, change history
- **Trade records:** imports, exports and projects, with parties and PO numbers
- **PO lines:** item, description, quantity, due date, current status
- **Worksheets:** project worksheet rows and validation results
- **Users and sessions:** e-mail, section permissions, session tokens, activity log
- **Share keys:** random keys for client-facing pages
