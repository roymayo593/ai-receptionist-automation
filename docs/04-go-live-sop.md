# SOP: AI Receptionist Go-Live

**Purpose:** deploy a configured AI receptionist to production for a client safely and repeatably.
**Owner:** Implementation Specialist. **Time:** about 60–90 min.

## 1. Pre-flight (day before)
1. Confirm every case in `03-test-plan.md` passed and is signed off.
2. Confirm the client approved, in writing: the greeting, the knowledge base, the SMS wording and the transfer number.
3. Agree on a go-live window (low call volume) and a rollback contact at the client.

## 2. Production configuration
1. **n8n**
   - Duplicate the tested workflows and rename them `[Client] – Booking (PROD)`.
   - Switch the credentials to the client's production accounts (calendar, HubSpot, Twilio).
   - Turn on webhook authentication (header auth) and add the same header to the voice tools.
   - Set **Settings → Error workflow** to the client's error-alert workflow.
   - Activate the workflows. Copy the **production** URL (`/webhook/…`, not `/webhook-test/…`).
2. **Voice platform**
   - Point every tool's server URL to the production webhook.
   - Attach the client's phone number to the assistant.
   - Check the voice, the first message, end-call phrases and the transfer destination.
3. **Twilio:** confirm the sender number is approved for A2P messaging and that STOP handling works.

## 3. Smoke test (live, in front of the client if possible)
1. Call the number. Ask one FAQ question.
2. Book a test appointment under the name "TEST – Do Not Contact".
3. Verify: the calendar event exists, the HubSpot contact exists, and the SMS arrived.
4. Delete the test event and contact. Note the n8n execution IDs.

## 4. Handover
1. Send the client a go-live summary: what's live, how to update the FAQs, how to reach support.
2. Share a one-page "how it works" guide for the front-desk team.
3. Add the client to monitoring: the Slack alerts channel and daily execution review for the first week.

## 5. Hypercare (first 7 days)
- Every day: review the n8n failed executions, the call transcripts the agent flagged, and Slack alerts.
- Tune the prompt or knowledge base for any misunderstood questions. Log every change with its date and reason.
- Day 7: review KPIs with the client (calls handled, bookings, transfers, failures).

## Rollback
If bookings are failing and can't be fixed within 30 minutes:
1. In the voice platform, switch the number's forwarding to the clinic's front desk (or set the agent to transfer every call).
2. Deactivate the production workflow in n8n.
3. Tell the client, with the estimated fix time. Open an incident note using the troubleshooting guide format.
