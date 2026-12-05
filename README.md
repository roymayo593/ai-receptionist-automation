# AI Receptionist Automation: Voice Agent + n8n + Zapier

An end-to-end **AI receptionist implementation** for a fictional dental clinic, *Maple Grove Dental* (Austin, TX). It is built the way a client rollout would be: discovery, requirements, agent configuration, integrations, testing, go-live SOP and a troubleshooting guide.

> 🎥 **Demo video:** _add your Loom link here_. It shows a live Retell web call that checks availability, books an appointment, creates the CRM contact and sends an SMS confirmation.

---

## What it does

A caller phones the clinic. The AI voice agent:

1. Answers FAQs from a curated **knowledge base** (hours, services, prices, insurance, location)
2. Checks **real availability** in Google Calendar
3. **Books the appointment** after confirming details back to the caller
4. Creates or updates the patient in **HubSpot CRM**
5. Sends an **SMS confirmation via Twilio**
6. Hands off to a human for emergencies, complaints or anything out of scope

A **Zapier** Zap watches HubSpot and emails the front desk about every new patient the agent books, so staff see who's coming in without opening the CRM.

## Stack (100% free tiers)

| Layer | Tool | Free tier used |
|---|---|---|
| Voice AI agent | **Retell AI** | $10 sign-up credits; tested with web calls, no paid phone number |
| Workflow automation | **n8n** | Self-hosted Community Edition (free forever) + Cloudflare quick tunnel (free, no account) |
| Workflow automation | **Zapier** | Free plan: one two-step Zap, 100 tasks/month |
| Calendar | Google Calendar | Free |
| CRM | **HubSpot** | Free CRM |
| SMS | **Twilio** | Trial: verified numbers only, predefined sample text (`TWILIO_TRIAL_MODE`); custom confirmation after upgrade |
| Alerts | Gmail via Zapier (Slack optional for n8n error alerts) | Free |
| API testing | Postman | Free |

## Architecture

```mermaid
flowchart LR
    Caller((Caller)) -->|phone call| Voice[Retell AI<br/>voice agent]
    Voice -->|tool call webhook<br/>JSON| N8N{{n8n workflow}}
    N8N -->|free/busy + create event| GCal[(Google Calendar)]
    N8N -->|upsert contact| HubSpot[(HubSpot CRM)]
    N8N -->|confirmation SMS| Twilio[Twilio SMS]
    N8N -.->|on failure, optional| Err[n8n error workflow] -.-> Slack[Slack #ops-alerts]
    HubSpot --> Zap[Zapier Zap] --> Gmail[Front-desk email]
```

### n8n booking workflow

```mermaid
flowchart TD
    W[Webhook POST /receptionist] --> N[Normalize + validate request]
    N --> V{Valid?}
    V -- no --> ER[Friendly error reply]
    V -- yes --> S{action}
    S -- check_availability --> A1[Get day's events] --> A2[Compute free slots]
    S -- book_appointment --> B1[Get events in slot] --> B2[Detect conflict] --> B3{Slot free?}
    B3 -- no --> BC[Offer alternatives reply]
    B3 -- yes --> B4[Create calendar event] --> B5[Upsert HubSpot contact] --> B6[Send Twilio SMS] --> B7[Booking reply]
    ER & A2 & BC & B7 --> F[Format response<br/>Retell / Vapi / generic JSON] --> R[Respond to webhook]
```

Design decisions worth noting:

| Decision | Why |
|---|---|
| **Conflict re-check before booking** | Availability can change between "what's free?" and "book it". Re-checking prevents double-booking. |
| **CRM and SMS steps continue on failure** | The calendar event is the source of truth. A HubSpot or Twilio outage should not lose a booked patient. Failures come back as `warnings` and raise an alert. |
| **One webhook, several payload formats** | Accepts Retell custom-function calls, Vapi `tool-calls` *and* plain `{action, args}` JSON, so the same workflow can be tested from Postman or moved to another voice platform without changes. |
| **n8n for the booking logic, Zapier for the notification** | The agent waits on n8n mid-call, so branching, validation and conflict checks live there. The new-patient email is a simple app-to-app step a client can edit in Zapier themselves. HubSpot is the shared system between the two. |
| **Timezone set once (`America/Chicago`)** | Timezone mismatches are the #1 cause of booking bugs. All times are parsed in the clinic's zone. |
| **Validation returns speakable sentences** | Errors go back to a voice agent, so they are phrased for the agent to say aloud, not as stack traces. |

## Repository layout

```
agent/                      Voice agent configuration
  system-prompt.md          Persona, call flow, guardrails, handoff rules
  knowledge-base.md         Clinic facts the agent may answer from
  tools.json                Function/tool definitions the agent calls
  retell-setup.md           Step-by-step Retell configuration (free credits)
workflows/
  n8n/receptionist-booking.json   Main workflow (import into n8n)
  n8n/error-alerts.json           Optional error workflow → Slack
  n8n/code-nodes/                 Readable copies of the Code-node JavaScript
  zapier/free-plan-zaps.md        Free-plan Zap: HubSpot → front-desk email
postman/
  ai-receptionist.postman_collection.json
  sample-payloads/          Example request bodies
docs/
  01-discovery-questionnaire.md   Client discovery call script
  02-requirements.md              Requirements captured for this client
  03-test-plan.md                 Pre-launch QA checklist (calls + API)
  04-go-live-sop.md               Step-by-step deployment SOP
  05-troubleshooting-guide.md     Symptom → cause → fix playbook
  06-credentials-setup.md         Connecting Google, HubSpot, Twilio, Slack in n8n
scripts/start-local.sh      Start self-hosted n8n + free Cloudflare tunnel
assets/                     Screenshots and diagrams for the README
```

## Setup

**Prerequisites:** see the free stack table above. No paid plans or card required, except that a Retell phone number needs a card, so this demo uses web calls instead.

1. **n8n (self-hosted):** needs Node 20.19–24 (`brew install node@22 cloudflared`, then `npm install -g n8n` with Node 22 on your PATH).
   - Run `./scripts/start-local.sh`. It starts a free Cloudflare tunnel and n8n, and prints the public webhook URL. The URL changes on every start, so update the Retell function URLs each time.
   - Open http://localhost:5678 and create the owner account.
   - Import the workflows in the UI (*Import from file*) or with `n8n import:workflow --input=workflows/n8n/<file>.json`: `error-alerts.json` first, then `receptionist-booking.json`.
   - Add credentials: Google Calendar OAuth2, HubSpot (service key), Twilio. Slack is optional, for error alerts only.
   - Open each integration node and re-select the credential and calendar (imported nodes keep placeholders).
   - Replace the Twilio `from` number `+15555550100` with your Twilio number.
   - In the booking workflow's **Settings → Error workflow**, choose *AI Receptionist – Error Alerts*.
   - Activate (publish) the booking workflow. The production URL is `<tunnel URL>/webhook/receptionist`.
2. **Voice agent:** follow `agent/retell-setup.md`: prompt, knowledge base, and two custom functions pointing to the n8n webhook.
3. **Test:** import the Postman collection, set `baseUrl` to your webhook URL and run the requests. Then work through `docs/03-test-plan.md`.
4. **Zapier:** build the Zap in `workflows/zapier/free-plan-zaps.md`.

Copy `.env.example` to `.env` to keep track of your own values. **Never commit real keys, webhook URLs or phone numbers.**

## Hardening checklist (before using with a real client)

- [ ] Webhook protected with header auth or a shared secret checked in the workflow
- [ ] Error workflow attached and tested
- [ ] Twilio number verified, and opt-out (STOP) wording in the SMS
- [ ] Call recording and AI disclosure wording approved by the client
- [ ] No PHI beyond name, phone, email and service type stored in the CRM or calendar

## Roadmap

- Reschedule and cancel tools
- Post-call summary from the voice platform's end-of-call webhook → HubSpot note
- Reminder SMS 24 hours before appointments (n8n Schedule trigger)
- Google Sheets call log and a weekly KPI report

## Skills demonstrated

Voice AI agent configuration · prompt engineering · knowledge base design · n8n · Zapier · REST APIs · webhooks · JSON data mapping · Google Calendar API · HubSpot CRM · Twilio SMS · Postman · error handling and alerting · client discovery · requirements documentation · QA test planning · SOPs and troubleshooting guides

---

*Maple Grove Dental is fictional. All names, numbers and data in this repository are made up for demonstration.*
