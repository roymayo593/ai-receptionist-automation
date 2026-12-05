// Code node: "Normalize Request" (mode: Run Once for All Items)
// Accepts a Retell custom-function payload, a Vapi "tool-calls" payload,
// or a generic {action, args} body (Postman),
// validates it, and outputs one clean item for the rest of the workflow.
// Luxon's DateTime is available globally in n8n Code nodes.

const TZ = 'America/Chicago';
const SERVICES = { checkup: 30, cleaning: 60, whitening: 90, consultation: 30, emergency: 30 };
// Luxon weekday: 1 = Monday ... 7 = Sunday. [openHour, closeHour] or null = closed.
const HOURS = { 1: [9, 17], 2: [9, 17], 3: [9, 17], 4: [9, 19], 5: [9, 17], 6: [9, 13], 7: null };
const MAX_DAYS_AHEAD = 60;
// Twilio trial accounts reject custom SMS text (error 572006) and only accept
// predefined template names. true = send Twilio's appointment-reminder sample;
// false = send our custom confirmation (requires an upgraded Twilio account).
const TWILIO_TRIAL_MODE = true;

const body = $input.first().json.body || {};
const errors = [];
let action, args = {}, toolCallId = null, source = 'generic';

// 1. Detect payload format
const toolCall = body.message?.toolCallList?.[0] || body.message?.toolCalls?.[0];
if (toolCall) {
  source = 'vapi';
  toolCallId = toolCall.id;
  action = toolCall.function?.name;
  const raw = toolCall.function?.arguments;
  if (typeof raw === 'string') {
    try { args = JSON.parse(raw); } catch (e) { errors.push('I had trouble reading those details.'); }
  } else {
    args = raw || {};
  }
} else if (body.name && body.args && body.call) {
  // Retell custom function: { name, args, call: { call_id, ... } }
  source = 'retell';
  action = body.name;
  args = body.args;
  toolCallId = body.call.call_id || null;
} else {
  action = body.action;
  args = body.args || {};
}

const ACTIONS = ['check_availability', 'book_appointment'];
if (!ACTIONS.includes(action)) errors.push(`Unknown request type "${action}".`);

// 2. Service
const service = String(args.service || '').toLowerCase().trim();
const durationMin = SERVICES[service];
if (!durationMin) errors.push('Please tell me which service the visit is for: checkup, cleaning, whitening, consultation or emergency.');

// 3. Phone → E.164 (US default)
function normalizePhone(p) {
  if (!p) return null;
  const s = String(p).trim();
  const digits = s.replace(/\D/g, '');
  if (s.startsWith('+') && digits.length >= 8 && digits.length <= 15) return '+' + digits;
  if (digits.length === 10) return '+1' + digits;
  if (digits.length === 11 && digits.startsWith('1')) return '+' + digits;
  return null;
}

const now = DateTime.now().setZone(TZ);
let rangeStart = null, rangeEnd = null, patient = null;

if (action === 'check_availability') {
  const day = DateTime.fromISO(String(args.date || ''), { zone: TZ });
  if (!day.isValid) {
    errors.push('I need a date to check, for example next Tuesday.');
  } else if (day.endOf('day') < now) {
    errors.push('That date is in the past. Which upcoming day works for you?');
  } else if (day > now.plus({ days: MAX_DAYS_AHEAD })) {
    errors.push(`We book up to ${MAX_DAYS_AHEAD} days ahead. Could you pick an earlier date?`);
  } else {
    const hours = HOURS[day.weekday];
    if (!hours) {
      errors.push('We are closed on Sundays. Would Saturday morning or Monday work instead?');
    } else {
      rangeStart = day.set({ hour: hours[0], minute: 0, second: 0, millisecond: 0 });
      rangeEnd = day.set({ hour: hours[1], minute: 0, second: 0, millisecond: 0 });
    }
  }
}

if (action === 'book_appointment') {
  const start = DateTime.fromISO(String(args.start || ''), { zone: TZ });
  if (!start.isValid) {
    errors.push('I need the appointment time to book it.');
  } else if (durationMin) {
    const end = start.plus({ minutes: durationMin });
    const hours = HOURS[start.weekday];
    if (start < now) errors.push('That time has already passed.');
    else if (!hours || start.hour < hours[0] || end > start.set({ hour: hours[1], minute: 0 }))
      errors.push('That time is outside our opening hours.');
    else { rangeStart = start; rangeEnd = end; }
  }

  const phone = normalizePhone(args.phone);
  if (!phone) errors.push('Could you repeat your mobile number, including the area code?');

  const email = String(args.email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.push('Could you spell your email address for me again?');

  const firstName = String(args.first_name || '').trim();
  const lastName = String(args.last_name || '').trim();
  if (!firstName || !lastName) errors.push('Could I get your first and last name?');

  patient = { firstName, lastName, phone, email, notes: String(args.notes || '').slice(0, 300) };
}

let smsBody = null;
if (action === 'book_appointment' && rangeStart && patient) {
  smsBody = TWILIO_TRIAL_MODE
    ? 'sms_appointment_reminders'
    : `Hi ${patient.firstName}, your ${service} at Maple Grove Dental is confirmed for ` +
      `${rangeStart.toFormat("ccc LLL d 'at' h:mm a")}. Reply C to cancel or call (512) 555-0142. Reply STOP to opt out.`;
}

return [{
  json: {
    valid: errors.length === 0,
    errors,
    action,
    source,
    toolCallId,
    service,
    durationMin: durationMin || null,
    timezone: TZ,
    rangeStart: rangeStart ? rangeStart.toISO() : null,
    rangeEnd: rangeEnd ? rangeEnd.toISO() : null,
    patient,
    smsBody,
  },
}];
