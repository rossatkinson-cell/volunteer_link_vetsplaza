import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');
const FROM_EMAIL = 'volunteer@veteransplazanoco.org';
const CHECKIN_URL = 'https://volunteer.veteransplazanoco.org/#/CheckIn';

async function sendEmail({ to, subject, body }) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: `Veterans Plaza Volunteers <${FROM_EMAIL}>`,
      to: [to],
      subject,
      text: body,
    }),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Resend error: ${err}`);
  }
  return res.json();
}

function buildEventDateMap(vevents) {
  const map = {};
  for (const ev of vevents) {
    if (!ev.start_date) continue;
    const parsed = new Date(Date.parse(ev.start_date));
    if (!isNaN(parsed.getTime())) {
      map[ev.name] = { year: parsed.getFullYear(), month: parsed.getMonth() };
    }
  }
  return map;
}

function parseShiftStart(dateStr, timeslot, eventMap) {
  const dayMatch = dateStr.match(/(\d+)/);
  if (!dayMatch) return null;
  const dayNum = parseInt(dayMatch[1]);
  const timeStr = timeslot.includes(' - ') ? timeslot.split(' - ')[0] : timeslot;
  const match = timeStr.match(/(\d+):(\d+)\s*(AM|PM)/i);
  if (!match) return null;
  let hours = parseInt(match[1]);
  const mins = parseInt(match[2]);
  const period = match[3].toUpperCase();
  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;

  if (eventMap) {
    for (const dateInfo of Object.values(eventMap)) {
      return new Date(dateInfo.year, dateInfo.month, dayNum, hours, mins, 0, 0);
    }
  }
  return new Date(2026, 4, dayNum, hours, mins, 0, 0);
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    const [shifts, emailLogs, vevents] = await Promise.all([
      base44.asServiceRole.entities.VolunteerShift.list(),
      base44.asServiceRole.entities.EmailLog.list(),
      base44.asServiceRole.entities.VEvent.list(),
    ]);

    const eventDateMap = buildEventDateMap(vevents);
    const now = new Date();
    let sent = 0;

    for (const shift of shifts) {
      if (!shift.timeslot || !shift.email) continue;

      const eventMap = shift.event && eventDateMap[shift.event]
        ? { [shift.event]: eventDateMap[shift.event] }
        : eventDateMap;

      const shiftStart = parseShiftStart(shift.date, shift.timeslot, eventMap);
      if (!shiftStart) continue;

      const minutesUntil = (shiftStart - now) / (1000 * 60);
      if (minutesUntil < 0 || minutesUntil > 15) continue;

      const shiftKey = shift.date + '__' + shift.timeslot;
      const alreadySent = emailLogs.some(log =>
        log.volunteer_id === shift.volunteer_id &&
        log.email_type === 'reminder_10min' &&
        log.shift_date === shiftKey
      );
      if (alreadySent) continue;

      await sendEmail({
        to: shift.email,
        subject: `Your Veterans Plaza shift starts in 10 minutes!`,
        body: `Hello ${shift.first_name} ${shift.last_name},

Your volunteer shift starts in about 10 minutes — thank you for being here!

Shift Details:
  Event: ${shift.event || 'Veterans Plaza'}
  Date: ${shift.date}
  Role: ${shift.role}
  Time: ${shift.timeslot}
  Volunteer ID: ${shift.volunteer_id}

Please check in when you arrive using the link below:
${CHECKIN_URL}

Thank you for honoring those who served!

Ross Atkinson
Board Member and Volunteer Coordinator
Veterans Plaza of Northern Colorado
volunteer@veteransplazanoco.org`,
      });

      await base44.asServiceRole.entities.EmailLog.create({
        volunteer_id: shift.volunteer_id,
        email: shift.email,
        first_name: shift.first_name,
        last_name: shift.last_name,
        email_type: 'reminder_10min',
        sent_at: new Date().toISOString(),
        shift_date: shiftKey,
      });

      sent++;
      await new Promise(r => setTimeout(r, 150));
    }

    return Response.json({ success: true, sent });
  } catch (error) {
    console.error('Error sending 10-min reminders:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});