// Code node: "Detect Conflict" (mode: Run Once for All Items)
// Collapses the calendar lookup for the requested slot into a single yes/no.

const busy = $input.all()
  .map(i => i.json)
  .filter(e => e && e.start && e.status !== 'cancelled' && e.transparency !== 'transparent');

return [{ json: { conflict: busy.length > 0, conflictingEvents: busy.length } }];
