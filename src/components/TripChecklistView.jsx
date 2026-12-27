import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Baby,
  Briefcase,
  Calendar,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Edit3,
  MapPin,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { CATEGORIES, TRIP_TEMPLATES } from '../data/masterData';
import {
  formatDateRange,
  formatTripAsText,
  getCategoryById,
  getMemberById,
  getMemberColors,
  getTemplateById,
  getTripProgress,
} from '../utils/helpers';
import { DynamicIcon } from './IconMap';

export function TripChecklistView({
  trip,
  members,
  bags,
  activeMemberId,
  onBack,
  onUpdateTrip,
  onDeleteTrip,
  onDuplicateTrip,
  onEditTripMeta,
  onAddMasterItem,
  showToast,
}) {
  const [search, setSearch] = useState('');
  const [filterMember, setFilterMember] = useState('all');
  const [filterBag, setFilterBag] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [groupBy, setGroupBy] = useState('category'); // 'category' | 'bag' | 'person'
  const [collapsed, setCollapsed] = useState({});

  // Quick-add form
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCat, setNewCat] = useState('clothing');
  const [newQty, setNewQty] = useState(1);
  const [newAssignee, setNewAssignee] = useState('shared');
  const [newBag, setNewBag] = useState(bags[0] || 'Carry-on');
  const [newNote, setNewNote] = useState('');
  const [saveToMaster, setSaveToMaster] = useState(false);
  const [masterTags, setMasterTags] = useState(trip.tripTypes || ['short']);

  // Edit item modal
  const [editingItem, setEditingItem] = useState(null);

  const activeMember = getMemberById(members, activeMemberId);
  const progress = getTripProgress(trip);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (trip.items || []).filter((item) => {
      if (filterStatus === 'packed' && !item.packed) return false;
      if (filterStatus === 'todo' && item.packed) return false;
      if (filterMember !== 'all' && item.assignee !== filterMember) return false;
      if (filterBag !== 'all' && item.bag !== filterBag) return false;
      if (q) {
        const hay = `${item.name} ${item.notes || ''} ${item.bag || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [trip.items, search, filterStatus, filterMember, filterBag]);

  const groups = useMemo(() => {
    const map = new Map();
    if (groupBy === 'category') {
      CATEGORIES.forEach((cat) => {
        const items = filteredItems.filter((i) => i.category === cat.id);
        if (items.length) {
          map.set(cat.id, {
            id: cat.id,
            title: cat.label,
            icon: cat.icon,
            isToddler: !!cat.isToddler,
            items,
          });
        }
      });
    } else if (groupBy === 'bag') {
      const bagOrder = [...new Set([...bags, ...filteredItems.map((i) => i.bag || 'Unassigned')])];
      bagOrder.forEach((bag) => {
        const items = filteredItems.filter((i) => (i.bag || 'Unassigned') === bag);
        if (items.length) {
          map.set(bag, {
            id: `bag-${bag}`,
            title: bag,
            icon: bag === 'Diaper Bag' ? 'Baby' : 'Briefcase',
            isToddler: bag === 'Diaper Bag',
            items,
          });
        }
      });
    } else {
      members.forEach((mem) => {
        const items = filteredItems.filter((i) => i.assignee === mem.id);
        if (items.length) {
          map.set(mem.id, {
            id: `mem-${mem.id}`,
            title: mem.name,
            icon: mem.isToddler ? 'Baby' : 'Shirt',
            isToddler: !!mem.isToddler,
            member: mem,
            items,
          });
        }
      });
    }
    return Array.from(map.values());
  }, [filteredItems, groupBy, bags, members]);

  const toggleGroup = (id) => {
    setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const updateItem = (itemId, patch) => {
    const nextItems = trip.items.map((item) =>
      item.id === itemId ? { ...item, ...patch } : item
    );
    onUpdateTrip(trip.id, { items: nextItems });
  };

  const togglePacked = (item) => {
    const nextPacked = !item.packed;
    updateItem(item.id, {
      packed: nextPacked,
      packedBy: nextPacked ? activeMember.name : null,
    });
  };

  const removeItem = (itemId) => {
    onUpdateTrip(
      trip.id,
      { items: trip.items.filter((i) => i.id !== itemId) }
    );
    showToast('Item removed from trip');
  };

  const handleQuickAdd = (e) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;

    let masterItemId = null;
    if (saveToMaster) {
      masterItemId = onAddMasterItem({
        name: trimmed,
        category: newCat,
        defaultQty: Math.max(1, Number(newQty) || 1),
        defaultAssignee: newAssignee,
        defaultBag: newBag,
        tripTypes: masterTags.length ? masterTags : trip.tripTypes,
        notes: newNote.trim(),
        isToddler: newCat === 'toddler',
      });
    }

    const newItem = {
      id: `ti-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      masterItemId,
      name: trimmed,
      category: newCat,
      qty: Math.max(1, Number(newQty) || 1),
      assignee: newAssignee,
      bag: newBag,
      notes: newNote.trim(),
      packed: false,
      packedBy: null,
      isToddler: newCat === 'toddler',
    };

    onUpdateTrip(trip.id, { items: [newItem, ...trip.items] });
    setNewName('');
    setNewQty(1);
    setNewNote('');
    setSaveToMaster(false);
    showToast(saveToMaster ? 'Added to trip & Master List' : 'Added to trip checklist');
  };

  const handleResetPacked = () => {
    if (!window.confirm('Uncheck all packed items in this trip?')) return;
    onUpdateTrip(trip.id, {
      items: trip.items.map((i) => ({ ...i, packed: false, packedBy: null })),
    });
    showToast('All checkmarks cleared');
  };

  const handleCopyText = async () => {
    const text = formatTripAsText(trip, members);
    try {
      await navigator.clipboard.writeText(text);
      showToast('Checklist copied — ready to paste in WhatsApp');
    } catch {
      showToast('Could not copy automatically');
    }
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editingItem || !editingItem.name.trim()) return;
    updateItem(editingItem.id, {
      name: editingItem.name.trim(),
      category: editingItem.category,
      qty: Math.max(1, Number(editingItem.qty) || 1),
      assignee: editingItem.assignee,
      bag: editingItem.bag,
      notes: editingItem.notes.trim(),
      isToddler: editingItem.category === 'toddler',
    });
    setEditingItem(null);
    showToast('Item updated');
  };

  const toggleMasterTag = (tagId) => {
    setMasterTags((prev) =>
      prev.includes(tagId)
        ? prev.length > 1
          ? prev.filter((t) => t !== tagId)
          : prev
        : [...prev, tagId]
    );
  };

  const clearFilters = () => {
    setSearch('');
    setFilterMember('all');
    setFilterBag('all');
    setFilterStatus('all');
  };

  const hasFilters =
    search.trim() !== '' || filterMember !== 'all' || filterBag !== 'all' || filterStatus !== 'all';

  return (
    <div>
      <button type="button" className="trip-back-btn" onClick={onBack}>
        <ArrowLeft size={16} /> Back to all trips
      </button>

      {/* Trip Banner */}
      <section className="card trip-banner">
        <div className="trip-banner-top">
          <div>
            <h1 className="trip-banner-title">{trip.name}</h1>
            <div className="trip-banner-meta">
              {trip.destination && (
                <span>
                  <MapPin size={15} /> {trip.destination}
                </span>
              )}
              {trip.startDate && (
                <span>
                  <Calendar size={15} /> {formatDateRange(trip.startDate, trip.endDate)}
                </span>
              )}
              {trip.days && (
                <span>
                  {trip.days} day{trip.days === 1 ? '' : 's'}
                </span>
              )}
            </div>
            <div className="trip-tags" style={{ marginTop: 10 }}>
              {(trip.tripTypes || []).map((tId) => {
                const tpl = getTemplateById(tId);
                return (
                  <span
                    key={tId}
                    className="pill"
                    style={{ background: tpl.tint, color: tpl.color }}
                  >
                    <DynamicIcon name={tpl.icon} size={12} /> {tpl.label}
                  </span>
                );
              })}
              {trip.includeToddler && (
                <span className="pill pill-toddler">
                  <Baby size={12} /> Toddler (1–3 yrs)
                </span>
              )}
            </div>
          </div>

          <div className="trip-banner-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleCopyText}
              title="Copy formatted checklist for WhatsApp or Notes"
            >
              <Copy size={14} /> Copy text
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => window.print()}
            >
              <Printer size={14} /> Print
            </button>
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={onEditTripMeta}
            >
              <Edit3 size={14} /> Edit
            </button>
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={onDuplicateTrip}
              title="Duplicate this trip"
            >
              Duplicate
            </button>
            <button
              type="button"
              className="btn-icon"
              onClick={handleResetPacked}
              title="Uncheck all items"
              aria-label="Uncheck all items"
            >
              <RotateCcw size={16} />
            </button>
            <button
              type="button"
              className="btn-icon"
              onClick={() => {
                if (window.confirm(`Delete "${trip.name}" and its checklist?`)) {
                  onDeleteTrip(trip.id);
                }
              }}
              title="Delete trip"
              aria-label="Delete trip"
              style={{ color: 'var(--danger)' }}
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>

        <div className="trip-stats-bar">
          <div className="progress-track lg">
            <div
              className="progress-fill"
              style={{ width: `${progress.percent}%` }}
            />
          </div>
          <div className="trip-stats-text">
            {progress.packed}/{progress.total} packed <span>· {progress.percent}%</span>
          </div>
        </div>

        {trip.notes && <div className="trip-note-box">{trip.notes}</div>}
      </section>

      {/* Filter & Group Toolbar */}
      <section className="card toolbar">
        <div className="toolbar-top">
          <div className="search-wrap">
            <Search size={16} />
            <input
              id="checklist-search"
              className="search-input"
              placeholder="Search items, bags, or notes…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="segmented" role="tablist" aria-label="Status filter">
            {[
              { id: 'all', label: 'All' },
              { id: 'todo', label: 'To Pack' },
              { id: 'packed', label: 'Packed' },
            ].map((st) => (
              <button
                key={st.id}
                type="button"
                className={`seg-btn ${filterStatus === st.id ? 'active' : ''}`}
                onClick={() => setFilterStatus(st.id)}
              >
                {st.label}
              </button>
            ))}
          </div>

          <select
            className="filter-select"
            aria-label="Filter by bag"
            value={filterBag}
            onChange={(e) => setFilterBag(e.target.value)}
          >
            <option value="all">All bags</option>
            {bags.map((bag) => (
              <option key={bag} value={bag}>
                {bag}
              </option>
            ))}
          </select>

          <select
            className="filter-select"
            aria-label="Group items by"
            value={groupBy}
            onChange={(e) => setGroupBy(e.target.value)}
          >
            <option value="category">Group: Category</option>
            <option value="bag">Group: Bag</option>
            <option value="person">Group: Person</option>
          </select>
        </div>

        <div className="filter-chips">
          <button
            type="button"
            className={`chip ${filterMember === 'all' ? 'active' : ''}`}
            onClick={() => setFilterMember('all')}
          >
            Everyone
          </button>
          {members.map((mem) => {
            const colors = getMemberColors(mem);
            const active = filterMember === mem.id;
            return (
              <button
                key={mem.id}
                type="button"
                className="chip"
                style={
                  active
                    ? { background: colors.dot, color: '#fff' }
                    : { background: colors.bg, color: colors.text }
                }
                onClick={() => setFilterMember(active ? 'all' : mem.id)}
              >
                {mem.name}
              </button>
            );
          })}
          {hasFilters && (
            <button type="button" className="btn btn-soft btn-sm" onClick={clearFilters}>
              <X size={13} /> Clear filters
            </button>
          )}
        </div>
      </section>

      {/* Quick Add Item */}
      <section className="card quick-add">
        {!addOpen ? (
          <button
            type="button"
            className="quick-add-collapsed"
            onClick={() => setAddOpen(true)}
          >
            <span
              style={{
                width: 26,
                height: 26,
                borderRadius: '50%',
                background: 'var(--accent-tint)',
                color: 'var(--accent)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Plus size={16} />
            </span>
            Add a custom item to this trip…
          </button>
        ) : (
          <form onSubmit={handleQuickAdd} className="quick-add-form">
            <div className="quick-add-row">
              <input
                id="quick-add-name"
                className="input"
                placeholder="Item name (e.g., Baby thermometer, Travel kettle)"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                required
                autoFocus
              />
              <select
                className="select"
                value={newCat}
                onChange={(e) => setNewCat(e.target.value)}
                aria-label="Category"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min="1"
                className="input"
                value={newQty}
                onChange={(e) => setNewQty(e.target.value)}
                aria-label="Quantity"
                placeholder="Qty"
              />
              <select
                className="select"
                value={newAssignee}
                onChange={(e) => setNewAssignee(e.target.value)}
                aria-label="Assign to"
              >
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
              <select
                className="select"
                value={newBag}
                onChange={(e) => setNewBag(e.target.value)}
                aria-label="Bag"
              >
                {bags.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <input
              className="input"
              placeholder="Optional note (e.g., Pack inside zip-lock bag)"
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
            />

            <div className="quick-add-footer">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={saveToMaster}
                    onChange={(e) => setSaveToMaster(e.target.checked)}
                  />
                  Also save to Master List for future trips
                </label>
                {saveToMaster && (
                  <div className="filter-chips">
                    {TRIP_TEMPLATES.map((tpl) => {
                      const on = masterTags.includes(tpl.id);
                      return (
                        <button
                          key={tpl.id}
                          type="button"
                          className="tpl-mini-btn on"
                          style={
                            on
                              ? { background: tpl.tint, color: tpl.color }
                              : { background: 'var(--bg-surface-muted)', color: 'var(--ink-muted)' }
                          }
                          onClick={() => toggleMasterTag(tpl.id)}
                        >
                          {tpl.shortLabel}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  onClick={() => setAddOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  <Plus size={14} /> Add item
                </button>
              </div>
            </div>
          </form>
        )}
      </section>

      {/* Grouped Checklist */}
      {groups.length === 0 ? (
        <div className="card empty-state">
          <h3>No matching items</h3>
          <p>Try clearing a filter or add a new item above.</p>
        </div>
      ) : (
        <div className="groups-stack">
          {groups.map((group) => {
            const packedCount = group.items.filter((i) => i.packed).length;
            const totalCount = group.items.length;
            const isClosed = !!collapsed[group.id];
            const isAllDone = packedCount === totalCount && totalCount > 0;

            return (
              <section key={group.id} className="card group-card">
                <button
                  type="button"
                  className={`group-header ${group.isToddler ? 'toddler' : ''}`}
                  onClick={() => toggleGroup(group.id)}
                >
                  <div className="group-title-left">
                    <span className={`group-icon ${group.isToddler ? 'toddler' : ''}`}>
                      <DynamicIcon name={group.icon} size={16} />
                    </span>
                    <span className="group-title">{group.title}</span>
                  </div>
                  <div className="group-meta-right">
                    <span className={`group-count ${isAllDone ? 'done' : ''}`}>
                      {packedCount}/{totalCount} packed
                    </span>
                    {isClosed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
                  </div>
                </button>

                {!isClosed && (
                  <div className="item-list">
                    {group.items.map((item) => {
                      const mem = getMemberById(members, item.assignee);
                      const memColors = getMemberColors(mem);
                      const cat = getCategoryById(item.category);
                      return (
                        <div
                          key={item.id}
                          className={`item-row ${item.packed ? 'packed' : ''}`}
                        >
                          <button
                            type="button"
                            className={`check-btn ${item.packed ? 'checked' : ''}`}
                            onClick={() => togglePacked(item)}
                            aria-label={`Mark ${item.name} as ${item.packed ? 'unpacked' : 'packed'}`}
                          >
                            {item.packed && <Check size={14} strokeWidth={3} />}
                          </button>

                          <div className="item-main">
                            <div className="item-name-line">
                              <span className="item-name">{item.name}</span>
                              {groupBy !== 'category' && (
                                <span
                                  style={{
                                    fontSize: '0.72rem',
                                    color: 'var(--ink-muted)',
                                    fontWeight: 500,
                                  }}
                                >
                                  {cat.label}
                                </span>
                              )}
                              {item.packed && item.packedBy && (
                                <span className="item-packed-by">
                                  · Packed by {item.packedBy}
                                </span>
                              )}
                            </div>
                            {item.notes && <div className="item-note">{item.notes}</div>}
                          </div>

                          <div className="item-controls">
                            <div className="qty-stepper" aria-label="Quantity">
                              <button
                                type="button"
                                className="qty-btn"
                                onClick={() =>
                                  updateItem(item.id, { qty: Math.max(1, (item.qty || 1) - 1) })
                                }
                                aria-label="Decrease quantity"
                              >
                                −
                              </button>
                              <span className="qty-val">{item.qty || 1}</span>
                              <button
                                type="button"
                                className="qty-btn"
                                onClick={() =>
                                  updateItem(item.id, { qty: (item.qty || 1) + 1 })
                                }
                                aria-label="Increase quantity"
                              >
                                +
                              </button>
                            </div>

                            <select
                              className="inline-select"
                              aria-label={`Assign ${item.name}`}
                              value={item.assignee}
                              style={{ background: memColors.bg, color: memColors.text }}
                              onChange={(e) =>
                                updateItem(item.id, { assignee: e.target.value })
                              }
                            >
                              {members.map((m) => (
                                <option key={m.id} value={m.id}>
                                  {m.name}
                                </option>
                              ))}
                            </select>

                            <select
                              className="inline-select"
                              aria-label={`Bag for ${item.name}`}
                              value={item.bag || bags[0]}
                              style={{
                                background: 'var(--bg-surface-muted)',
                                color: 'var(--ink-secondary)',
                              }}
                              onChange={(e) => updateItem(item.id, { bag: e.target.value })}
                            >
                              {bags.map((b) => (
                                <option key={b} value={b}>
                                  {b}
                                </option>
                              ))}
                            </select>

                            <button
                              type="button"
                              className="btn-icon"
                              style={{ width: 28, height: 28 }}
                              onClick={() => setEditingItem({ ...item })}
                              aria-label={`Edit ${item.name}`}
                            >
                              <Edit3 size={14} />
                            </button>
                            <button
                              type="button"
                              className="btn-icon"
                              style={{ width: 28, height: 28 }}
                              onClick={() => removeItem(item.id)}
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

      {/* Edit Item Modal */}
      {editingItem && (
        <div className="modal-backdrop" onClick={() => setEditingItem(null)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Edit item</h2>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setEditingItem(null)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="form-grid">
              <div>
                <label className="field-label">Item name</label>
                <input
                  className="input"
                  required
                  value={editingItem.name}
                  onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                />
              </div>
              <div className="form-row-2">
                <div>
                  <label className="field-label">Category</label>
                  <select
                    className="select"
                    value={editingItem.category}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, category: e.target.value })
                    }
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="field-label">Quantity</label>
                  <input
                    type="number"
                    min="1"
                    className="input"
                    value={editingItem.qty}
                    onChange={(e) => setEditingItem({ ...editingItem, qty: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-row-2">
                <div>
                  <label className="field-label">Assigned to</label>
                  <select
                    className="select"
                    value={editingItem.assignee}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, assignee: e.target.value })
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
                  <label className="field-label">Bag</label>
                  <select
                    className="select"
                    value={editingItem.bag || bags[0]}
                    onChange={(e) => setEditingItem({ ...editingItem, bag: e.target.value })}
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
                <label className="field-label">Note</label>
                <textarea
                  className="textarea"
                  value={editingItem.notes || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, notes: e.target.value })}
                />
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-soft"
                  onClick={() => setEditingItem(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
