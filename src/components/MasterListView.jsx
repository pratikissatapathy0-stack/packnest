import { useMemo, useState } from 'react';
import {
  Baby,
  ChevronDown,
  ChevronRight,
  Edit3,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { CATEGORIES, INITIAL_MASTER_ITEMS, TRIP_TEMPLATES } from '../data/masterData';
import { getMemberById } from '../utils/helpers';
import { DynamicIcon } from './IconMap';

export function MasterListView({
  masterItems,
  members,
  bags,
  onAddMasterItem,
  onUpdateMasterItem,
  onDeleteMasterItem,
  onRestoreDefaults,
  showToast,
}) {
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('all');
  const [filterTpl, setFilterTpl] = useState('all');
  const [collapsed, setCollapsed] = useState({});
  const [modalItem, setModalItem] = useState(null); // null | { ...item, isNew }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return masterItems.filter((item) => {
      if (filterCat !== 'all' && item.category !== filterCat) return false;
      if (filterTpl !== 'all' && !item.tripTypes.includes(filterTpl)) return false;
      if (q) {
        const hay = `${item.name} ${item.notes || ''} ${item.defaultBag || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [masterItems, search, filterCat, filterTpl]);

  const missingDefaultsCount = useMemo(() => {
    const existingIds = new Set(masterItems.map((i) => i.id));
    return INITIAL_MASTER_ITEMS.filter((d) => !existingIds.has(d.id)).length;
  }, [masterItems]);

  const groups = useMemo(() => {
    return CATEGORIES.map((cat) => ({
      ...cat,
      items: filtered.filter((i) => i.category === cat.id),
    })).filter((g) => g.items.length > 0);
  }, [filtered]);

  const toggleTemplateTag = (item, tplId) => {
    const has = item.tripTypes.includes(tplId);
    const next = has
      ? item.tripTypes.filter((t) => t !== tplId)
      : [...item.tripTypes, tplId];
    onUpdateMasterItem(item.id, { tripTypes: next });
  };

  const openNewModal = () => {
    setModalItem({
      isNew: true,
      name: '',
      category: filterCat !== 'all' ? filterCat : 'clothing',
      defaultQty: 1,
      defaultAssignee: 'shared',
      defaultBag: bags[0] || 'Checked Bag',
      tripTypes: filterTpl !== 'all' ? [filterTpl] : ['home', 'beach', 'mountain', 'short', 'long', 'international'],
      notes: '',
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!modalItem?.name?.trim()) return;
    if (modalItem.isNew) {
      onAddMasterItem({
        name: modalItem.name.trim(),
        category: modalItem.category,
        defaultQty: Math.max(1, Number(modalItem.defaultQty) || 1),
        defaultAssignee: modalItem.defaultAssignee,
        defaultBag: modalItem.defaultBag,
        tripTypes: modalItem.tripTypes,
        notes: modalItem.notes?.trim() || '',
        isToddler: modalItem.category === 'toddler',
      });
      showToast('Added to Master List');
    } else {
      onUpdateMasterItem(modalItem.id, {
        name: modalItem.name.trim(),
        category: modalItem.category,
        defaultQty: Math.max(1, Number(modalItem.defaultQty) || 1),
        defaultAssignee: modalItem.defaultAssignee,
        defaultBag: modalItem.defaultBag,
        tripTypes: modalItem.tripTypes,
        notes: modalItem.notes?.trim() || '',
        isToddler: modalItem.category === 'toddler',
      });
      showToast('Master item updated');
    }
    setModalItem(null);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Master Packing List</h1>
          <p className="page-subtitle">
            {masterItems.length} reusable essentials · Toggle template tags to control which trips include each item.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {missingDefaultsCount > 0 && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onRestoreDefaults}>
              <RotateCcw size={14} /> Restore {missingDefaultsCount} default
              {missingDefaultsCount === 1 ? '' : 's'}
            </button>
          )}
          <button type="button" className="btn btn-primary" onClick={openNewModal}>
            <Plus size={16} /> Add master item
          </button>
        </div>
      </div>

      <section className="card toolbar">
        <div className="toolbar-top">
          <div className="search-wrap">
            <Search size={16} />
            <input
              id="master-search"
              className="search-input"
              placeholder="Search master list…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="filter-select"
            aria-label="Filter by category"
            value={filterCat}
            onChange={(e) => setFilterCat(e.target.value)}
          >
            <option value="all">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-chips">
          <button
            type="button"
            className={`chip ${filterTpl === 'all' ? 'active' : ''}`}
            onClick={() => setFilterTpl('all')}
          >
            All templates
          </button>
          {TRIP_TEMPLATES.map((tpl) => {
            const on = filterTpl === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                className="chip"
                style={
                  on
                    ? { background: tpl.color, color: '#fff' }
                    : { background: tpl.tint, color: tpl.color }
                }
                onClick={() => setFilterTpl(on ? 'all' : tpl.id)}
              >
                <DynamicIcon name={tpl.icon} size={12} /> {tpl.label}
              </button>
            );
          })}
          <button
            type="button"
            className={`chip ${filterCat === 'toddler' ? 'active' : ''}`}
            style={
              filterCat === 'toddler'
                ? { background: 'var(--amber)', color: '#fff' }
                : { background: 'var(--amber-tint)', color: 'var(--amber)' }
            }
            onClick={() => setFilterCat(filterCat === 'toddler' ? 'all' : 'toddler')}
          >
            <Baby size={12} /> Toddler only
          </button>
        </div>
      </section>

      {groups.length === 0 ? (
        <div className="card empty-state">
          <h3>No items match</h3>
          <p>Try clearing filters or add a new essential to your master list.</p>
        </div>
      ) : (
        <div className="groups-stack">
          {groups.map((cat) => {
            const isClosed = !!collapsed[cat.id];
            return (
              <section key={cat.id} className="card group-card">
                <button
                  type="button"
                  className={`group-header ${cat.isToddler ? 'toddler' : ''}`}
                  onClick={() => setCollapsed((p) => ({ ...p, [cat.id]: !p[cat.id] }))}
                >
                  <div className="group-title-left">
                    <span className={`group-icon ${cat.isToddler ? 'toddler' : ''}`}>
                      <DynamicIcon name={cat.icon} size={16} />
                    </span>
                    <span className="group-title">{cat.label}</span>
                  </div>
                  <div className="group-meta-right">
                    <span className="group-count">
                      {cat.items.length} {cat.items.length === 1 ? 'item' : 'items'}
                    </span>
                    {isClosed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
                  </div>
                </button>

                {!isClosed && (
                  <div className="item-list">
                    {cat.items.map((item) => {
                      const assignee = getMemberById(members, item.defaultAssignee);
                      return (
                        <div key={item.id} className="master-row">
                          <div className="master-row-left">
                            <div className="item-name-line">
                              <span className="item-name">{item.name}</span>
                              <span className="pill pill-bag" style={{ fontSize: '0.7rem' }}>
                                ×{item.defaultQty} · {assignee.name} · {item.defaultBag}
                              </span>
                            </div>
                            {item.notes && <div className="item-note">{item.notes}</div>}
                            <div className="master-row-tags" aria-label="Included in trip templates">
                              {TRIP_TEMPLATES.map((tpl) => {
                                const on = item.tripTypes.includes(tpl.id);
                                return (
                                  <button
                                    key={tpl.id}
                                    type="button"
                                    className={`tpl-mini-btn ${on ? 'on' : ''}`}
                                    style={
                                      on ? { background: tpl.tint, color: tpl.color } : undefined
                                    }
                                    onClick={() => toggleTemplateTag(item, tpl.id)}
                                    title={`${on ? 'Remove from' : 'Add to'} ${tpl.label} sub-list`}
                                  >
                                    {tpl.shortLabel}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <button
                              type="button"
                              className="btn-icon"
                              style={{ width: 30, height: 30 }}
                              onClick={() => setModalItem({ ...item, isNew: false })}
                              aria-label={`Edit ${item.name}`}
                            >
                              <Edit3 size={14} />
                            </button>
                            <button
                              type="button"
                              className="btn-icon"
                              style={{ width: 30, height: 30 }}
                              onClick={() => {
                                onDeleteMasterItem(item.id);
                                showToast('Removed from Master List');
                              }}
                              aria-label={`Delete ${item.name}`}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {modalItem && (
        <div className="modal-backdrop" onClick={() => setModalItem(null)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">
                {modalItem.isNew ? 'Add to Master List' : 'Edit master item'}
              </h2>
              <button type="button" className="btn-icon" onClick={() => setModalItem(null)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSave} className="form-grid">
              <div>
                <label className="field-label">Item name *</label>
                <input
                  className="input"
                  required
                  placeholder="e.g., Baby carrier, Passport cover"
                  value={modalItem.name}
                  onChange={(e) => setModalItem({ ...modalItem, name: e.target.value })}
                  autoFocus
                />
              </div>

              <div className="form-row-2">
                <div>
                  <label className="field-label">Category</label>
                  <select
                    className="select"
                    value={modalItem.category}
                    onChange={(e) => setModalItem({ ...modalItem, category: e.target.value })}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="field-label">Default quantity</label>
                  <input
                    type="number"
                    min="1"
                    className="input"
                    value={modalItem.defaultQty}
                    onChange={(e) =>
                      setModalItem({ ...modalItem, defaultQty: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div>
                  <label className="field-label">Default assignee</label>
                  <select
                    className="select"
                    value={modalItem.defaultAssignee}
                    onChange={(e) =>
                      setModalItem({ ...modalItem, defaultAssignee: e.target.value })
                    }
                  >
                    {members.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="field-label">Default bag</label>
                  <select
                    className="select"
                    value={modalItem.defaultBag}
                    onChange={(e) =>
                      setModalItem({ ...modalItem, defaultBag: e.target.value })
                    }
                  >
                    {bags.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <span className="field-label">Include in trip sub-lists</span>
                <div className="filter-chips">
                  {TRIP_TEMPLATES.map((tpl) => {
                    const on = modalItem.tripTypes.includes(tpl.id);
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        className="chip"
                        style={
                          on
                            ? { background: tpl.color, color: '#fff' }
                            : { background: tpl.tint, color: tpl.color }
                        }
                        onClick={() => {
                          const next = on
                            ? modalItem.tripTypes.filter((t) => t !== tpl.id)
                            : [...modalItem.tripTypes, tpl.id];
                          setModalItem({ ...modalItem, tripTypes: next });
                        }}
                      >
                        <DynamicIcon name={tpl.icon} size={12} /> {tpl.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="field-label">Notes / reminder</label>
                <textarea
                  className="textarea"
                  value={modalItem.notes || ''}
                  onChange={(e) => setModalItem({ ...modalItem, notes: e.target.value })}
                  placeholder="Optional packing tip"
                />
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-soft"
                  onClick={() => setModalItem(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {modalItem.isNew ? 'Add item' : 'Save changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
