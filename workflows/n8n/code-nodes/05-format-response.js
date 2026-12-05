// Code node: "Format Response" (mode: Run Once for All Items)
// Shapes the reply for whoever called the webhook.
// Retell passes the response body to the LLM as text: keep it short, lead with `result`.
// Vapi expects: { results: [{ toolCallId, result }] }

const req = $('Normalize Request').first().json;
const r = $input.first().json;

if (req.source === 'retell') {
  return [{ json: { body: { result: r.reply, ok: r.ok, data: r.data || null } } }];
}

if (req.source === 'vapi') {
  return [{ json: { body: { results: [{ toolCallId: req.toolCallId, result: r.reply }] } } }];
}

return [{
  json: {
    body: { ok: r.ok, action: req.action, reply: r.reply, data: r.data || null, warnings: r.warnings || [] },
  },
}];
