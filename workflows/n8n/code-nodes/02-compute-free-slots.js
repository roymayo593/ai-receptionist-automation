// Code node: "Compute Free Slots" (mode: Run Once for All Items)
// Input: Google Calendar events for the requested day (may be one empty item).
// Output: up to 3 well-spread free slots, plus the full list.

const req = $('Normalize Request').first().json;
const TZ = req.timezone;
const STEP_MIN = 30;       // slot grid
const MIN_NOTICE_HOURS = 2;

const busy = $input.all()
  .map(i => i.json)
  .filter(e => e && e.start && e.status !== 'cancelled' && e.transparency !== 'transparent')
  .map(e => ({
    s: DateTime.fromISO(e.start.dateTime || e.start.date, { zone: TZ }),
    e: DateTime.fromISO(e.end.dateTime || e.end.date, { zone: TZ }),
  }));

const open = DateTime.fromISO(req.rangeStart, { zone: TZ });
const close = DateTime.fromISO(req.rangeEnd, { zone: TZ });
const earliest = DateTime.now().setZone(TZ).plus({ hours: MIN_NOTICE_HOURS });

const free = [];
for (let t = open; t.plus({ minutes: req.durationMin }) <= close; t = t.plus({ minutes: STEP_MIN })) {
  const end = t.plus({ minutes: req.durationMin });
  if (t < earliest) continue;
  if (busy.some(b => t < b.e && end > b.s)) continue;
  free.push(t);
}

const pick = free.length <= 3
  ? free
  : [free[0], free[Math.floor(free.length / 2)], free[free.length - 1]];

const say = t => t.toFormat('h:mm a').replace(':00', '');
const dayName = open.toFormat('cccc, LLLL d');

const reply = free.length === 0
  ? `I'm sorry, there are no ${req.service} openings on ${dayName}. Would you like me to check another day?`
  : `On ${dayName} I have ${pick.map(say).join(', ').replace(/, ([^,]*)$/, ' or $1')}. Which works best?`;

return [{
  json: {
    ok: true,
    reply,
    data: {
      date: open.toISODate(),
      service: req.service,
      offered: pick.map(t => t.toFormat("yyyy-LL-dd'T'HH:mm")),
      allFree: free.map(t => t.toFormat("yyyy-LL-dd'T'HH:mm")),
    },
  },
}];
