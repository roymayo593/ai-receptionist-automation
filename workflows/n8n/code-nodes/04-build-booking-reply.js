// Code node: "Build Booking Reply" (mode: Run Once for All Items)
// CRM and SMS nodes are set to "continue on error", so check them for failures
// and surface warnings instead of failing the whole booking.

const req = $('Normalize Request').first().json;
const event = $('Create Calendar Event').first().json;
const crm = $('Upsert HubSpot Contact').first().json;
const sms = $('Send SMS Confirmation').first().json;

const warnings = [];
if (crm.error) warnings.push('crm_sync_failed');
if (sms.error) warnings.push('sms_failed');

const start = DateTime.fromISO(req.rangeStart, { zone: req.timezone });
const when = start.toFormat("cccc, LLLL d 'at' h:mm a").replace(':00', '');

let reply = `You're all set, ${req.patient.firstName}. Your ${req.service} is booked for ${when}.`;
reply += warnings.includes('sms_failed')
  ? ' Our team will call or text you to confirm.'
  : ' You will get a text confirmation shortly.';

return [{
  json: {
    ok: true,
    reply,
    warnings,
    data: { eventId: event.id, start: req.rangeStart, end: req.rangeEnd, service: req.service },
  },
}];
