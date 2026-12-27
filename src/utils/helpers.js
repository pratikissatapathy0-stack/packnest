import { CATEGORIES, MEMBER_PALETTE, TRIP_TEMPLATES } from '../data/masterData';

export function getMemberById(members, id) {
  return (
    members.find((m) => m.id === id) ||
    members[0] || { id: 'shared', name: 'Shared', colorIndex: 4 }
  );
}

export function getMemberColors(member) {
  const idx = (member?.colorIndex ?? 4) % MEMBER_PALETTE.length;
  return MEMBER_PALETTE[idx];
}

export function getCategoryById(id) {
  return (
    CATEGORIES.find((c) => c.id === id) || {
      id: 'comfort',
      label: 'Travel Comfort & Misc',
      icon: 'Briefcase',
    }
  );
}

export function getTemplateById(id) {
  return TRIP_TEMPLATES.find((t) => t.id === id) || TRIP_TEMPLATES[0];
}

export function formatDateRange(startDate, endDate) {
  if (!startDate) return '';
  const fmt = (iso) => {
    const d = new Date(`${iso}T00:00:00`);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };
  if (!endDate || endDate === startDate) return fmt(startDate);
  return `${fmt(startDate)} – ${fmt(endDate)}`;
}

export function calcDaysBetween(startDate, endDate) {
  if (!startDate || !endDate) return null;
  const s = new Date(`${startDate}T00:00:00`);
  const e = new Date(`${endDate}T00:00:00`);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return null;
  const diff = Math.round((e - s) / (1000 * 60 * 60 * 24));
  return diff >= 0 ? Math.max(1, diff) : null;
}

export function getTripProgress(trip) {
  const total = trip?.items?.length || 0;
  const packed = trip?.items?.filter((i) => i.packed).length || 0;
  const percent = total === 0 ? 0 : Math.round((packed / total) * 100);
  return { total, packed, percent };
}

export function formatTripAsText(trip, members) {
  const lines = [];
  const { packed, total, percent } = getTripProgress(trip);
  lines.push(`${trip.name}${trip.destination ? ` — ${trip.destination}` : ''}`);
  const metaParts = [];
  if (trip.startDate) metaParts.push(formatDateRange(trip.startDate, trip.endDate));
  if (trip.days) metaParts.push(`${trip.days} day${trip.days === 1 ? '' : 's'}`);
  metaParts.push(`${packed}/${total} packed (${percent}%)`);
  lines.push(metaParts.join(' • '));
  lines.push('');

  CATEGORIES.forEach((cat) => {
    const items = (trip.items || []).filter((i) => i.category === cat.id);
    if (!items.length) return;
    lines.push(`${cat.label.toUpperCase()}`);
    items.forEach((item) => {
      const check = item.packed ? '[x]' : '[ ]';
      const who = getMemberById(members, item.assignee).name;
      const qty = item.qty > 1 ? ` ×${item.qty}` : '';
      const bag = item.bag ? ` · ${item.bag}` : '';
      lines.push(`${check} ${item.name}${qty} (${who}${bag})`);
    });
    lines.push('');
  });

  return lines.join('\n').trim();
}
