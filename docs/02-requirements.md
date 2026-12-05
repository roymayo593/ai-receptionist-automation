# Requirements: Maple Grove Dental AI Receptionist

| | |
|---|---|
| **Client** | Maple Grove Dental (fictional), Austin, TX |
| **Primary contact** | Office manager |
| **Implementation owner** | Soumyadeep Roy |
| **Status** | Built, in testing |
| **Target go-live** | _set date_ |

## Problem statement
The front desk misses about 30% of calls during peak hours (8–10 a.m., lunch) and all after-hours calls. About 60% of calls are booking requests or simple FAQs that don't need a person.

## In scope (phase 1)
| ID | Requirement | Priority |
|---|---|---|
| R1 | Agent answers 24/7 with the approved greeting and persona | Must |
| R2 | Answers FAQs from the approved knowledge base only | Must |
| R3 | Checks real-time availability in the clinic Google Calendar | Must |
| R4 | Books checkup, cleaning, whitening, consultation and emergency visits with correct durations | Must |
| R5 | Prevents double-booking | Must |
| R6 | Creates or updates the patient contact in HubSpot (name, phone, email, lead status) | Must |
| R7 | Sends an SMS confirmation from the clinic's Twilio number | Must |
| R8 | Routes medical emergencies to 911 and transfers to staff on request | Must |
| R9 | Alerts the team in Slack if any automation step fails | Could (phase 2) |
| R10 | Every new patient contact emails the front desk (Zapier) | Should |

## Out of scope (phase 2)
Reschedule and cancel by voice, reminder SMS, insurance verification, Spanish-language agent, PMS integration.

## Business rules
- Hours: Mon–Wed and Fri 9–5, Thu 9–7, Sat 9–1, Sun closed. Timezone America/Chicago.
- Slot grid: 30 minutes. Minimum notice: 2 hours. Booking window: 60 days.
- Service durations: checkup 30, cleaning 60, whitening 90, consultation 30, emergency 30 minutes.
- Required for booking: first and last name, mobile number, email, service, start time.
- No clinical advice. Prices are quoted only from the knowledge base, with the "depends on exam and insurance" caveat.

## Systems and data mapping
| Captured on call | Calendar event | HubSpot contact | SMS |
|---|---|---|---|
| first_name, last_name | Summary: `SERVICE – First Last` | firstname, lastname | greeting |
| phone (normalized to E.164) | description | phone | `to` |
| email | description | email (upsert key) | n/a |
| service | summary | n/a | body |
| start (local time) | start / end (+ duration) | n/a | body |
| notes | description | n/a | n/a |
| n/a | n/a | hs_lead_status = NEW | n/a |

## Acceptance criteria
- All test cases in `03-test-plan.md` pass.
- 10 scripted test calls: at least 9 completed correctly with no human help.
- Webhook p95 response time under 3 seconds.
- Client signs off on the greeting, knowledge base and SMS wording.

## Risks and assumptions
| Risk | Mitigation |
|---|---|
| Email misheard over the phone | Agent spells it back letter by letter. Validation rejects malformed emails. |
| Calendar changes between the check and the booking | Conflict re-check before creating the event |
| CRM or SMS outage | Continue on error, return a warning (Slack alert in phase 2) |
| Healthcare data sensitivity | Collect only minimal fields. No medical history on calls. |
