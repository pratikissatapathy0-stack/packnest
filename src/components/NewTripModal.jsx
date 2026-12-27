import { useMemo, useState } from 'react';
import { Baby, X } from 'lucide-react';
import { TRIP_TEMPLATES, buildTripItemsFromMaster } from '../data/masterData';
import { calcDaysBetween, getMemberColors } from '../utils/helpers';
import { DynamicIcon } from './IconMap';

export function NewTripModal({
  isOpen,
  onClose,
  onCreate,
  masterItems,
  members,
  initialTemplateIds = ['beach', 'short'],
  editingTrip = null,
}) {
  const [name, setName] = useState(editingTrip?.name || '');
  const [destination, setDestination] = useState(editingTrip?.destination || '');
  const [startDate, setStartDate] = useState(editingTrip?.startDate || '');
  const [endDate, setEndDate] = useState(editingTrip?.endDate || '');
  const [days, setDays] = useState(editingTrip?.days || 4);
  const [tripTypes, setTripTypes] = useState(
    editingTrip?.tripTypes?.length ? editingTrip.tripTypes : initialTemplateIds
  );
  const [includeToddler, setIncludeToddler] = useState(
    editingTrip ? !!editingTrip.includeToddler : true
  );
  const [travelerIds, setTravelerIds] = useState(
    editingTrip?.travelerIds || members.filter((m) => !m.isShared).map((m) => m.id)
  );
  const [notes, setNotes] = useState(editingTrip?.notes || '');

  const previewCount = useMemo(() => {
    if (editingTrip) return editingTrip.items.length;
    return buildTripItemsFromMaster(masterItems, tripTypes, days, includeToddler).length;
  }, [editingTrip, masterItems, tripTypes, days, includeToddler]);

  if (!isOpen) return null;

  const toggleType = (id) => {
    setTripTypes((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((t) => t !== id) : prev;
      }
      return [...prev, id];
    });
  };

  const toggleTraveler = (id) => {
    setTravelerIds((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
  };

  const handleDateChange = (field, value) => {
    const nextStart = field === 'start' ? value : startDate;
    const nextEnd = field === 'end' ? value : endDate;
    if (field === 'start') setStartDate(value);
    if (field === 'end') setEndDate(value);
    const diff = calcDaysBetween(nextStart, nextEnd);
    if (diff) setDays(diff);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onCreate({
      name: trimmed,
      destination: destination.trim(),
      startDate,
      endDate,
      days: Math.max(1, Number(days) || 1),
      tripTypes,
      includeToddler,
      travelerIds,
      notes: notes.trim(),
    });
    onClose();
  };

  const peopleChoices = members.filter((m) => !m.isShared);

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{editingTrip ? 'Edit trip details' : 'Plan a new trip'}</h2>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-row-2">
            <div>
              <label className="field-label" htmlFor="trip-name-input">
                Trip name *
              </label>
              <input
                id="trip-name-input"
                className="input"
                required
                placeholder="e.g., Manali Family Getaway"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus
              />
            </div>
            <div>
              <label className="field-label" htmlFor="trip-dest-input">
                Destination
              </label>
              <input
                id="trip-dest-input"
                className="input"
                placeholder="e.g., Manali, Himachal"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
              />
            </div>
          </div>

          <div className="form-row-3">
            <div>
              <label className="field-label" htmlFor="trip-days-input">
                Trip length (days)
              </label>
              <input
                id="trip-days-input"
                type="number"
                min="1"
                max="90"
                className="input"
                value={days}
                onChange={(e) => setDays(e.target.value)}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="trip-start-input">
                Start date
              </label>
              <input
                id="trip-start-input"
                type="date"
                className="input"
                value={startDate}
                onChange={(e) => handleDateChange('start', e.target.value)}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="trip-end-input">
                End date
              </label>
              <input
                id="trip-end-input"
                type="date"
                className="input"
                value={endDate}
                onChange={(e) => handleDateChange('end', e.target.value)}
              />
            </div>
          </div>

          <div>
            <span className="field-label">
              Trip type / sub-list templates {editingTrip ? '' : '(combine any)'}
            </span>
            <div className="tag-select-grid">
              {TRIP_TEMPLATES.map((tpl) => {
                const selected = tripTypes.includes(tpl.id);
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    className={`tag-option ${selected ? 'selected' : ''}`}
                    onClick={() => toggleType(tpl.id)}
                  >
                    <span
                      className="template-icon-box"
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 8,
                        background: tpl.tint,
                        color: tpl.color,
                      }}
                    >
                      <DynamicIcon name={tpl.icon} size={15} />
                    </span>
                    <span className="tag-option-title">{tpl.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <label className="toddler-toggle-card" htmlFor="include-toddler-toggle">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span
                className="group-icon toddler"
                style={{ width: 34, height: 34, background: '#fff' }}
              >
                <Baby size={18} />
              </span>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#784A12' }}>
                  Include Toddler (1–3 yrs) section
                </div>
                <div style={{ fontSize: '0.78rem', color: '#9A6B2F' }}>
                  Diapers, pull-ups, sippy cups, snacks, toys, potty gear & sleep items
                </div>
              </div>
            </div>
            <input
              id="include-toddler-toggle"
              type="checkbox"
              checked={includeToddler}
              onChange={(e) => setIncludeToddler(e.target.checked)}
            />
          </label>

          {peopleChoices.length > 0 && (
            <div>
              <span className="field-label">Who’s going?</span>
              <div className="filter-chips">
                {peopleChoices.map((person) => {
                  const selected = travelerIds.includes(person.id);
                  const colors = getMemberColors(person);
                  return (
                    <button
                      key={person.id}
                      type="button"
                      className="chip"
                      style={
                        selected
                          ? { background: colors.dot, color: '#fff' }
                          : { background: colors.bg, color: colors.text }
                      }
                      onClick={() => toggleTraveler(person.id)}
                    >
                      {person.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <label className="field-label" htmlFor="trip-notes-input">
              Trip notes / reminders
            </label>
            <textarea
              id="trip-notes-input"
              className="textarea"
              placeholder="Flight timing, weather notes, things to buy before leaving…"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="modal-footer" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)', fontWeight: 500 }}>
              {editingTrip
                ? `${previewCount} items currently on this checklist`
                : `Auto-adds ${previewCount} scaled items from Master List`}
            </span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="btn btn-soft" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {editingTrip ? 'Save changes' : 'Create trip list'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
