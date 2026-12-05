# Retell AI Setup (free)

Retell gives **$10 in free credits at sign-up**, which covers roughly 30–100 minutes of test calls depending on the voice and LLM you pick. **Don't buy a phone number** (that needs a card). Test with the dashboard's built-in web call (**Test Audio**), and use it to record the demo video.

## 1. Create the agent
1. Dashboard → **Agents → Create an agent → Single Prompt Agent**.
2. **LLM:** choose a cheaper model to make the credits last.
3. **Prompt:** paste `system-prompt.md` (everything below the line).
4. **Begin message:** `Thanks for calling Maple Grove Dental, this is Ava. How can I help you today?`
5. **Voice:** any natural English voice. Language: English (US).

## 2. Knowledge base
Two options:
- **Retell Knowledge Base:** upload `knowledge-base.md` and attach it to the agent. Its small per-minute add-on comes out of the free credits.
- **Zero-cost option:** paste the knowledge base into the prompt under a `## Clinic facts` heading. It's short enough to fit.

## 3. Add the two custom functions
Agent → **Functions → + Add → Custom Function**. Create one for each tool in `tools.json`:

| Field | check_availability | book_appointment |
|---|---|---|
| Name | `check_availability` | `book_appointment` |
| Description | copy from `tools.json` | copy from `tools.json` |
| URL | your n8n production webhook: `<tunnel URL>/webhook/receptionist` | same URL |
| Method / timeout | POST, 10 s | POST, 15 s |
| Parameters | **JSON** tab: the `parameters` object from `tools.json` | same |
| Payload: args only | **Off** (n8n needs the `name` and `call` fields to detect Retell) | Off |
| Execution mode | Wait for completion | Wait for completion |
| Talk while waiting | ✅ Static sentence: "Let me check the schedule." | ✅ "One moment while I book that." |

Also set **Welcome Message → AI speaks first → Custom message** to the begin message above.

Retell POSTs `{ "call": {...}, "name": "<function>", "args": {...} }`. The n8n workflow detects this format and replies with `{ "result": "<sentence for the agent to say>" }`.

## 4. Test
- Use **Test LLM** (text chat, uses almost no credits) first to check the conversation logic.
- Then use **Test Audio** (web call) for real voice tests from `docs/03-test-plan.md`, section B.
- Each call's **history** shows the transcript and the function calls with their arguments and responses. Use it alongside n8n's Executions when troubleshooting.

## 5. Record the demo
Screen-record a **Test Audio** call that books an appointment. Then show the Google Calendar event, the HubSpot contact and the n8n execution.
