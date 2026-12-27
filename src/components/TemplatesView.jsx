import { useMemo, useState } from 'react';
import { ArrowLeft, Baby, Check, Plus } from 'lucide-react';
import { CATEGORIES, TRIP_TEMPLATES } from '../data/masterData';
import { DynamicIcon } from './IconMap';

export function TemplatesView({
  masterItems,
  onUpdateMasterItem,
  onStartTripWithTemplate,
}) {
  const [activeTemplateId, setActiveTemplateId] = useState(null);
  const [showOnlyIncluded, setShowOnlyIncluded] = useState(true);

  const toddlerItems = useMemo(
    () => masterItems.filter((i) => i.isToddler),
    [masterItems]
  );

  const activeTemplate = useMemo(() => {
    if (!activeTemplateId) return null;
    if (activeTemplateId === 'toddler') {
      return {
        id: 'toddler',
        label: 'Toddler (1–3 yrs) Pack',
        description:
          'Every diaper, pull-up, potty item, snack, sippy cup, comfort toy, and travel gear piece for toddlers aged 1 to 3.',
        color: '#B47322',
        tint: '#FDF5E9',
        icon: 'Baby',
        isToddlerSpecial: true,
      };
    }
    return TRIP_TEMPLATES.find((t) => t.id === activeTemplateId) || null;
  }, [activeTemplateId]);

  if (activeTemplate) {
    const isToddler = !!activeTemplate.isToddlerSpecial;
    const grouped = CATEGORIES.map((cat) => {
      const items = masterItems.filter((item) => {
        if (item.category !== cat.id) return false;
        if (isToddler) return item.isToddler;
        if (showOnlyIncluded) return item.tripTypes.includes(activeTemplate.id);
        return true;
      });
      return { ...cat, items };
    }).filter((g) => g.items.length > 0);

    const includedCount = isToddler
      ? toddlerItems.length
      : masterItems.filter((i) => i.tripTypes.includes(activeTemplate.id)).length;

    return (
      <div>
        <button
          type="button"
          className="trip-back-btn"
          onClick={() => setActiveTemplateId(null)}
        >
          <ArrowLeft size={16} /> Back to all templates
        </button>

        <section className="card trip-banner">
          <div className="trip-banner-top" style={{ marginBottom: 0 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
              <span
                className="template-icon-box"
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 14,
                  background: activeTemplate.tint,
                  color: activeTemplate.color,
                  flexShrink: 0,
                }}
              >
                <DynamicIcon name={activeTemplate.icon} size={24} />
              </span>
              <div>
                <h1 className="trip-banner-title">{activeTemplate.label}</h1>
                <p className="page-subtitle" style={{ maxWidth: 520 }}>
                  {activeTemplate.description}
                </p>
                <div style={{ marginTop: 8, fontSize: '0.82rem', fontWeight: 600, color: 'var(--ink-secondary)' }}>
                  {includedCount} items in this sub-list
                </div>
              </div>
            </div>

            <div className="trip-banner-actions">
              {!isToddler && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setShowOnlyIncluded((v) => !v)}
                >
                  {showOnlyIncluded ? 'Customize from full Master List' : 'Show included only'}
                </button>
              )}
              <button
                type="button"
                className="btn btn-primary"
                onClick={() =>
                  onStartTripWithTemplate(isToddler ? ['short'] : [activeTemplate.id])
                }
              >
                <Plus size={16} /> Start trip
              </button>
            </div>
          </div>
        </section>

        <div className="groups-stack">
          {grouped.map((cat) => (
            <section key={cat.id} className="card group-card">
              <div className={`group-header ${cat.isToddler ? 'toddler' : ''}`}>
                <div className="group-title-left">
                  <span className={`group-icon ${cat.isToddler ? 'toddler' : ''}`}>
                    <DynamicIcon name={cat.icon} size={16} />
                  </span>
                  <span className="group-title">{cat.label}</span>
                </div>
                <span className="group-count">
                  {cat.items.length} {cat.items.length === 1 ? 'item' : 'items'}
                </span>
              </div>

              <div className="item-list">
                {cat.items.map((item) => {
                  const included = isToddler
                    ? true
                    : item.tripTypes.includes(activeTemplate.id);
                  return (
                    <div key={item.id} className="item-row">
                      {!isToddler && (
                        <button
                          type="button"
                          className={`check-btn ${included ? 'checked' : ''}`}
                          onClick={() => {
                            const next = included
                              ? item.tripTypes.filter((t) => t !== activeTemplate.id)
                              : [...item.tripTypes, activeTemplate.id];
                            onUpdateMasterItem(item.id, { tripTypes: next });
                          }}
                          style={
                            included
                              ? {
                                  background: activeTemplate.color,
                                  borderColor: activeTemplate.color,
                                }
                              : undefined
                          }
                          aria-label={`Toggle ${item.name} in ${activeTemplate.label}`}
                        >
                          {included && <Check size={14} strokeWidth={3} />}
                        </button>
                      )}
                      <div className="item-main">
                        <div className="item-name-line">
                          <span className="item-name">{item.name}</span>
                          {item.isToddler && !isToddler && (
                            <span className="pill pill-toddler">
                              <Baby size={11} /> Toddler
                            </span>
                          )}
                        </div>
                        {item.notes && <div className="item-note">{item.notes}</div>}
                      </div>
                      <span className="pill pill-bag">
                        ×{item.defaultQty} · {item.defaultBag}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Trip Sub-List Templates</h1>
          <p className="page-subtitle">
            Browse or customize each trip type. Combine any templates (e.g., Beach + International + Long) when creating a trip.
          </p>
        </div>
      </div>

      <div className="templates-grid">
        {TRIP_TEMPLATES.map((tpl) => {
          const count = masterItems.filter((i) => i.tripTypes.includes(tpl.id)).length;
          return (
            <button
              key={tpl.id}
              type="button"
              className="card template-card"
              onClick={() => setActiveTemplateId(tpl.id)}
            >
              <span
                className="template-icon-box"
                style={{ background: tpl.tint, color: tpl.color }}
              >
                <DynamicIcon name={tpl.icon} size={20} />
              </span>
              <h2 className="template-title">{tpl.label}</h2>
              <p className="template-desc">{tpl.description}</p>
              <div className="template-footer">
                <span>{count} items</span>
                <span style={{ color: tpl.color }}>View / edit →</span>
              </div>
            </button>
          );
        })}

        <button
          type="button"
          className="card template-card"
          style={{ background: '#FFFAF1', borderColor: 'rgba(180, 115, 34, 0.22)' }}
          onClick={() => setActiveTemplateId('toddler')}
        >
          <span
            className="template-icon-box"
            style={{ background: '#FDF5E9', color: '#B47322' }}
          >
            <Baby size={20} />
          </span>
          <h2 className="template-title">Toddler (1–3 yrs)</h2>
          <p className="template-desc">
            Dedicated toddler checklist: diapers/pull-ups, potty gear, snacks, sippy cups, sleep comfort & quiet toys.
          </p>
          <div className="template-footer">
            <span>{toddlerItems.length} items</span>
            <span style={{ color: '#B47322' }}>Inspect pack →</span>
          </div>
        </button>
      </div>
    </div>
  );
}
