# Connecting Credentials in Self-Hosted n8n (all free)

Do these in your normal browser, with n8n at http://localhost:5678. **Type secrets directly into n8n. Never commit them or paste them anywhere else.**

## 1. Google Calendar (OAuth2)

**Create a demo calendar first:** in Google Calendar, go to *Other calendars → + → Create new calendar* and name it **"Maple Grove Dental (demo)"**. This keeps your personal events from blocking slots.

**Google Cloud (free, no billing needed for the Calendar API):**
1. Go to https://console.cloud.google.com and create a project called `maple-grove-receptionist`.
2. **APIs & Services → Library →** enable **Google Calendar API**.
3. **Google Auth Platform → Branding:** app name `n8n Receptionist`, with your email as the support and developer contact.
4. **Audience:** user type **External**, status **Testing**. Under **Test users**, add your own Gmail.
5. **Clients → Create client → Web application**
   - Authorized redirect URI: `http://localhost:5678/rest/oauth2-credential/callback`
6. Copy the **Client ID** and **Client secret**.

**n8n:** *Credentials → Create → Google Calendar OAuth2 API*. Paste the ID and secret, then click **Sign in with Google**. You'll see "Google hasn't verified this app". That's expected for your own test app, so choose *Continue*.

Then, in the booking workflow, select the credential **and the "Maple Grove Dental (demo)" calendar** in all three Calendar nodes: *Get Day Events*, *Get Events In Slot* and *Create Calendar Event*.

> ⚠️ While the app is in **Testing** status, Google refresh tokens expire after **7 days**. If Calendar nodes start failing with `invalid_grant`, open the credential and click *Sign in with Google* again.

## 2. HubSpot (service key)
New HubSpot accounts can't create legacy private apps any more, so use a **service key**. It's the same kind of bearer token.
1. HubSpot (free CRM): **Development → Keys → Service Keys → Create service key**.
2. Name: `n8n receptionist`. **Add new scope:** `crm.objects.contacts.read` and `crm.objects.contacts.write` only.
3. Click **Create** and copy the key.
4. **n8n:** *Credentials → Create → HubSpot App Token*. Paste the key and select it in the *Upsert HubSpot Contact* node.
   (Older accounts can use *Development → Legacy apps → private app* with the same scopes.)

## 3. Twilio (trial)
1. In the Twilio Console, copy the **Account SID** and **Auth Token**. Get a **trial number**, and verify your own mobile under *Verified Caller IDs*.
2. **n8n:** *Credentials → Create → Twilio API* and paste the SID and token.
3. In *Send SMS Confirmation*, select the credential and set **From** to your trial number.
4. **Trial limitation:** Twilio trials can only send **predefined sample messages** (error 572006 otherwise) and only to **verified** numbers. The workflow handles this with `TWILIO_TRIAL_MODE = true` in *Normalize Request*, which sends Twilio's `sms_appointment_reminders` sample. After upgrading Twilio, set it to `false` to send the custom confirmation text.

## 4. Slack (optional: bot token for n8n error alerts)
1. Create a free Slack workspace with a channel called `#ops-alerts`.
2. Go to https://api.slack.com/apps → **Create New App → From scratch**.
3. **OAuth & Permissions → Bot Token Scopes:** add `chat:write`, then **Install to Workspace** and copy the **Bot User OAuth Token** (`xoxb-…`).
4. In Slack, type `/invite @<your app name>` in `#ops-alerts`.
5. **n8n:** *Credentials → Create → Slack API*, paste the token, and select it in the *Alert Slack* node of **AI Receptionist – Error Alerts**.

## 5. Finish
- Booking workflow: **⋯ → Settings → Error workflow →** *AI Receptionist – Error Alerts*.
- **Publish** the booking workflow.
- In Retell, set both custom-function URLs to the **current** tunnel URL + `/webhook/receptionist`. `start-local.sh` prints it, and it changes on every restart.
- Run the Postman collection, then the voice tests in `03-test-plan.md`.
