# Troubleshooting Guide

**Start here:** open n8n → **Executions**, filter by the workflow, and find the execution at the time of the call. The red node is where it failed. Compare the node's input with its output.

## Quick triage
| Symptom | Most likely cause | Check | Fix |
|---|---|---|---|
| Agent says "I'm having trouble" on every tool call (check Retell call history → function result) | Webhook unreachable or workflow inactive | Is the workflow **Active**? Does the tool URL use `/webhook/`, not `/webhook-test/`? | Activate the workflow. Update the tool server URL. |
| Agent pauses, then the tool call times out | Response slower than the voice platform's timeout | Execution duration in n8n; the Postman response time | Cut slow steps from the response path. Check for Google or HubSpot latency. |
| Bookings appear **one hour off** | Timezone mismatch | Workflow Settings → Timezone; the calendar's timezone; the agent sending a `Z`/UTC time | Keep everything in `America/Chicago`. The agent should send local `YYYY-MM-DDTHH:mm` with no offset. |
| Agent offers times that are actually taken | Wrong calendar selected, or the event is marked "free" | Calendar ID in the *Get Day Events* node; event transparency | Select the right calendar. Mark blocking events as "busy". |
| Double booking happened | Two calls booked the same slot within seconds, or the conflict check is pointing at the wrong calendar | Both executions' *Detect Conflict* output | Both GCal nodes must use the same calendar. For high volume, add a lock or a short re-check. |
| "Outside our opening hours" for a valid time | Long service near closing time, or the hours config is out of date | The `HOURS` map in *Normalize Request* | Update `HOURS` and the knowledge base together. |
| Calendar nodes fail with `invalid_grant` | Google OAuth app in *Testing* status: refresh tokens expire after 7 days | Error message in *Get Day Events* | Re-connect the credential (*Sign in with Google*), or publish the OAuth app for long-running use. |
| Retell gets no response after restarting n8n | The quick-tunnel URL changed | Compare the Retell function URL with the URL `start-local.sh` printed | Update both Retell function URLs. |
| Contact not in HubSpot, but booking OK | HubSpot token expired or missing scope (`warnings: crm_sync_failed`) | *Upsert HubSpot Contact* output `error` | Regenerate the private app token with `crm.objects.contacts.write`. Re-run the contact manually. |
| Duplicate contacts in HubSpot | Same person, different email spelling | Contact list search by phone | Merge the duplicates. Have the agent read emails back letter by letter. |
| SMS fails with Twilio error **572006** "Invalid template name" | Twilio **trial** accounts reject custom message text | Twilio error in the *Send SMS Confirmation* output | Keep `TWILIO_TRIAL_MODE = true` in *Normalize Request* (sends Twilio's predefined `sms_appointment_reminders` sample), or upgrade Twilio and set it to `false` for the custom confirmation. |
| Caller didn't get an SMS | Twilio trial (unverified numbers only), A2P not registered, or bad number | *Send SMS Confirmation* output; Twilio console → Messaging logs | Verify the number on the trial, or complete A2P 10DLC registration. Check the E.164 format. |
| `Invalid phone` errors for valid numbers | International number without `+` | *Normalize Request* input | Ask the caller for the country code. Extend `normalizePhone`. |
| No Slack alert on failure | Error workflow not linked, or Slack token revoked | Workflow Settings → Error workflow | Link *AI Receptionist – Error Alerts*. Reconnect Slack. |
| Agent answers a question wrongly | Missing or out-of-date knowledge base entry, or prompt ambiguity | The call transcript and the retrieved chunks | Update `knowledge-base.md` (one fact per line) and re-upload. Log the change. |
| Agent gives medical advice | Guardrail not followed | Transcript | Strengthen the guardrail wording. Add the case to the test plan (B8). |

## Zapier issues
| Symptom | Check | Fix |
|---|---|---|
| Zap didn't run | Zap History. Is the Zap turned on? | Turn it on. Re-test the trigger. |
| Zapier email alert arrives late | Free-plan polling every 15 minutes | Expected on the free tier. Explain the trade-off to the client. |
| Zap turned off by itself | Out of tasks (100/month) or repeated errors | Check Zap History and the task usage. |

## Escalation template
> **Client:** Maple Grove Dental
> **Impact:** _what callers or staff experience, since when, how many calls affected_
> **Execution IDs / Call IDs:** _…_
> **What I checked:** _…_
> **Suspected cause:** _…_
> **Workaround in place:** _e.g. calls forwarded to front desk_
> **Need from you:** _e.g. vendor ticket, client admin access_

## Incident log
| Date | Issue | Root cause | Fix | Prevented by |
|---|---|---|---|---|
| | | | | |
