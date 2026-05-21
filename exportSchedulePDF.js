import jsPDF from 'jspdf';

/**
 * Exports a schedule PDF organized by Day > Role > Timeslot > Volunteers.
 * @param {object} schedule  - { "Day Label": { "Role": { times: [...], limit: N } } }
 * @param {array}  allShifts - array of VolunteerShift records
 * @param {string} eventName - used in the header
 */
export function exportSchedulePDF(schedule, allShifts, eventName = 'Volunteer Schedule') {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' });

  // Build lookup map
  const bookingMap = {};
  allShifts.forEach(s => {
    const key = `${s.date}|${s.role}|${s.timeslot}`;
    if (!bookingMap[key]) bookingMap[key] = [];
    bookingMap[key].push(s);
  });

  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const marginL = 14;
  const marginR = 14;
  const contentW = pageW - marginL - marginR;
  let y = 0;

  const checkPage = (needed = 8) => {
    if (y + needed > pageH - 12) {
      doc.addPage();
      y = 14;
    }
  };

  // ── Header ──────────────────────────────────────────────────────
  // Blue banner
  doc.setFillColor(23, 37, 84); // blue-950
  doc.rect(0, 0, pageW, 22, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Veterans Plaza of Northern Colorado', pageW / 2, 9, { align: 'center' });
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(eventName, pageW / 2, 16, { align: 'center' });

  // Sub-header line
  doc.setFillColor(220, 38, 38); // red-600 accent line
  doc.rect(0, 22, pageW, 1.5, 'F');

  // Print date + total counts
  doc.setTextColor(80, 80, 80);
  doc.setFontSize(8);
  const totalVolunteers = new Set(allShifts.map(s => s.volunteer_id)).size;
  const checkedIn = allShifts.filter(s => s.checked_in).length;
  doc.text(
    `Printed: ${new Date().toLocaleString()}   |   Total Volunteers: ${totalVolunteers}   |   Total Shifts: ${allShifts.length}   |   Checked In: ${checkedIn}`,
    pageW / 2, 29, { align: 'center' }
  );

  y = 34;

  // ── Day Sections ────────────────────────────────────────────────
  Object.entries(schedule).forEach(([day, roles]) => {
    checkPage(14);

    // Day header bar
    doc.setFillColor(30, 58, 138); // blue-900
    doc.roundedRect(marginL, y, contentW, 8, 1.5, 1.5, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    // Day totals
    const dayTotal = Object.entries(roles).reduce((sum, [, { times, limit }]) => sum + times.length * limit, 0);
    const dayFilled = Object.entries(roles).reduce((sum, [role, { times }]) =>
      sum + times.reduce((s2, t) => s2 + (bookingMap[`${day}|${role}|${t}`] || []).length, 0), 0);
    doc.text(day, marginL + 4, y + 5.5);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text(`${dayFilled} / ${dayTotal} filled`, pageW - marginR - 4, y + 5.5, { align: 'right' });

    y += 11;

    // ── Roles ──────────────────────────────────────────────────────
    Object.entries(roles).forEach(([role, { times, limit }]) => {
      checkPage(10);

      // Role label
      doc.setFillColor(241, 245, 249); // slate-100
      doc.setDrawColor(203, 213, 225); // slate-300
      doc.roundedRect(marginL, y, contentW, 7, 1, 1, 'FD');
      doc.setTextColor(30, 58, 138);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.text(role, marginL + 3, y + 4.8);
      const roleFilled = times.reduce((s2, t) => s2 + (bookingMap[`${day}|${role}|${t}`] || []).length, 0);
      const roleTotal = times.length * limit;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text(`${roleFilled}/${roleTotal} filled  ·  max ${limit}/slot`, pageW - marginR - 3, y + 4.8, { align: 'right' });

      y += 9;

      // ── Timeslots ─────────────────────────────────────────────────
      times.forEach(time => {
        const shifts = bookingMap[`${day}|${role}|${time}`] || [];
        const openSpots = limit - shifts.length;

        checkPage(8);

        // Time label
        doc.setFillColor(248, 250, 252); // slate-50
        doc.setDrawColor(226, 232, 240); // slate-200
        doc.rect(marginL + 4, y, contentW - 4, 6, 'FD');
        doc.setTextColor(51, 65, 85);
        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');
        doc.text(`⏱  ${time}`, marginL + 7, y + 4.1);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(148, 163, 184);
        doc.text(
          openSpots > 0 ? `${openSpots} open` : 'Full',
          pageW - marginR - 3, y + 4.1, { align: 'right' }
        );

        y += 7;

        // Volunteer rows
        if (shifts.length === 0) {
          checkPage(6);
          doc.setFontSize(7.5);
          doc.setTextColor(148, 163, 184);
          doc.setFont('helvetica', 'italic');
          doc.text('— No volunteers signed up —', marginL + 12, y + 3.5);
          y += 5;
        } else {
          shifts.forEach((s, idx) => {
            checkPage(7);
            // Alternating row background
            if (idx % 2 === 0) {
              doc.setFillColor(255, 255, 255);
            } else {
              doc.setFillColor(248, 250, 252);
            }
            doc.setDrawColor(226, 232, 240);
            doc.rect(marginL + 4, y, contentW - 4, 6.5, 'FD');

            // Check-in indicator
            if (s.checked_in) {
              doc.setFillColor(16, 185, 129); // emerald-500
              doc.rect(marginL + 4, y, 2, 6.5, 'F');
            }

            doc.setFont('helvetica', 'bold');
            doc.setFontSize(8);
            doc.setTextColor(30, 41, 59);
            doc.text(`${s.first_name} ${s.last_name}`, marginL + 9, y + 4.2);

            doc.setFont('helvetica', 'normal');
            doc.setFontSize(7.5);
            doc.setTextColor(100, 116, 139);
            doc.text(s.volunteer_id, marginL + 65, y + 4.2);

            if (s.phone) {
              doc.text(s.phone, marginL + 95, y + 4.2);
            }

            if (s.checked_in) {
              doc.setTextColor(16, 185, 129);
              doc.setFont('helvetica', 'bold');
              doc.text('✓ Checked In', pageW - marginR - 3, y + 4.2, { align: 'right' });
            }

            y += 6.5;
          });
        }

        // Open slot lines
        for (let i = 0; i < openSpots; i++) {
          checkPage(5.5);
          doc.setFillColor(255, 255, 255);
          doc.setDrawColor(203, 213, 225);
          doc.setLineDashPattern([1.5, 1.5], 0);
          doc.rect(marginL + 4, y, contentW - 4, 5, 'D');
          doc.setLineDashPattern([], 0);
          doc.setFont('helvetica', 'italic');
          doc.setFontSize(7.5);
          doc.setTextColor(148, 163, 184);
          doc.text('Open slot', marginL + 9, y + 3.4);
          y += 5.5;
        }

        y += 2; // gap after each timeslot
      });

      y += 3; // gap after each role
    });

    y += 5; // gap after each day
  });

  // ── Page numbers ────────────────────────────────────────────────
  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    doc.text(`Page ${i} of ${totalPages}`, pageW - marginR, pageH - 6, { align: 'right' });
    doc.text('Veterans Plaza of Northern Colorado — Volunteer Schedule', marginL, pageH - 6);
  }

  const safeName = eventName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
  doc.save(`${safeName}_schedule.pdf`);
}