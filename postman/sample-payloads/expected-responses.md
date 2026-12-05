# Expected responses

**check_availability (generic)**
```json
{ "ok": true, "action": "check_availability",
  "reply": "On Tuesday, December 15 I have 9 AM, 12 PM or 4 PM. Which works best?",
  "data": { "date": "2026-12-15", "service": "cleaning", "offered": ["2026-12-15T09:00", "2026-12-15T12:00", "2026-12-15T16:00"], "allFree": ["..."] },
  "warnings": [] }
```

**book_appointment (Vapi format)**: Vapi expects `results[].result`, which the agent reads aloud.
```json
{ "results": [ { "toolCallId": "call_demo_001",
  "result": "You're all set, Sam. Your checkup is booked for Tuesday, December 15 at 11:30 AM. You will get a text confirmation shortly." } ] }
```

**invalid-request** (unknown service + bad phone + bad email + missing last name)
```json
{ "ok": false, "action": "book_appointment",
  "reply": "Please tell me which service the visit is for: ... Could you repeat your mobile number, including the area code? ...",
  "data": { "errors": ["..."] }, "warnings": [] }
```

Exact times depend on what is already in your calendar.

**check_availability (Retell format)**: Retell passes this body to the LLM, which reads `result` aloud.
```json
{ "result": "On Wednesday, December 16 I have 9 AM, 1 PM or 4:30 PM. Which works best?", "ok": true, "data": { "...": "..." } }
```
