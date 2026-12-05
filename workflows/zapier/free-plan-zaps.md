# Zapier: New Patient Alert to the Front Desk (free plan)

**Why this Zap:** when Ava books a caller, n8n creates or updates the patient in HubSpot. This Zap watches HubSpot and emails the front desk about every new patient, so staff know who's coming in without opening the CRM.

It also shows the split used in this project: **n8n** runs the real-time booking logic the voice agent waits on, and **Zapier** handles a simple app-to-app notification that a non-technical client could change themselves.

**Built for Zapier's free plan:** a two-step Zap (one trigger, one action) using 1 task per new contact, well under the 100 tasks a month.

Zaps can't be exported as files, so this spec documents the build.

---

## Zap: New HubSpot contact → Gmail email

| Step | App | Event |
|---|---|---|
| Trigger | HubSpot | **New Contact** |
| Action | Gmail | **Send Email** to the front-desk inbox |

**Email**
```
Subject: New patient: {{First Name}} {{Last Name}}
Body:
A new patient was added to HubSpot by the AI receptionist.

Name:  {{First Name}} {{Last Name}}
Phone: {{Phone Number}}
Email: {{Email}}
```

For a client already on Slack, swap the action for Slack *Send Channel Message*; the mapping is the same.

## Notes
- The HubSpot trigger polls; on the free plan it checks every 15 minutes, so the email can lag behind the call. Mention this trade-off to a client.
- Gmail and HubSpot are both free apps on Zapier.

## Test
Book a new patient through the agent (or with the Postman "Book appointment" request), wait for the next poll, and check the inbox. See `docs/03-test-plan.md`, section C.
