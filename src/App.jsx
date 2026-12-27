import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Baby,
  CheckCircle2,
  Layers,
  ListChecks,
  Luggage,
  Plus,
  Share2,
  Users,
} from 'lucide-react';
import heroTravelImg from './assets/hero-travel.jpg';
import {
  INITIAL_MASTER_ITEMS,
  TRIP_TEMPLATES,
  buildTripItemsFromMaster,
  createInitialRoomState,
} from './data/masterData';
import {
  getActiveMemberId,
  getInitialRoomCode,
  getInviteUrl,
  isCloudConfigured,
  normalizeRoomCode,
  rememberRoomCode,
  saveRoom,
  setActiveMemberId,
  subscribeToRoom,
} from './services/sync';
import {
  formatDateRange,
  getMemberById,
  getMemberColors,
  getTemplateById,
  getTripProgress,
} from './utils/helpers';
import { DynamicIcon } from './components/IconMap';
import { NewTripModal } from './components/NewTripModal';
import { TripChecklistView } from './components/TripChecklistView';
import { MasterListView } from './components/MasterListView';
import { TemplatesView } from './components/TemplatesView';
import { FamilySyncView } from './components/FamilySyncView';

export default function App() {
  const [roomCode, setRoomCode] = useState(() => getInitialRoomCode());
  const [roomData, setRoomData] = useState(null);
  const [syncStatus, setSyncStatus] = useState({
    mode: isCloudConfigured ? 'cloud' : 'local',
    state: 'local',
    label: isCloudConfigured ? 'Connecting cloud…' : 'Local mode · offline-ready',
  });

  const [activeTab, setActiveTab] = useState('trips'); // 'trips' | 'master' | 'templates' | 'family'
  const [selectedTripId, setSelectedTripId] = useState(null);
  const [activeMember, setActiveMember] = useState(() => getActiveMemberId());

  // Modals
  const [tripModalState, setTripModalState] = useState({
    open: false,
    templateIds: ['beach', 'short'],
    editingTrip: null,
  });

  // Toast
  const [toastMsg, setToastMsg] = useState(null);
  const toastTimer = useRef(null);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(null), 2600);
  }, []);

  // Scroll to top on navigation change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeTab, selectedTripId]);

  // Subscribe to active room
  useEffect(() => {
    const unsub = subscribeToRoom(
      roomCode,
      (data) => {
        setRoomData(data);
      },
      (status) => {
        setSyncStatus(status);
      }
    );
    return unsub;
  }, [roomCode]);

  // Listen for online/offline changes
  useEffect(() => {
    const handleOnline = () => {
      setSyncStatus((prev) => ({
        ...prev,
        state: isCloudConfigured ? 'syncing' : 'local',
        label: isCloudConfigured ? 'Back online · syncing' : 'Local mode · offline-ready',
      }));
    };
    const handleOffline = () => {
      setSyncStatus((prev) => ({
        ...prev,
        state: 'offline',
        label: 'Offline · saved on device',
      }));
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const commitRoom = useCallback(
    (updater) => {
      setRoomData((prev) => {
        if (!prev) return prev;
        const next = typeof updater === 'function' ? updater(prev) : updater;
        saveRoom(roomCode, next, setSyncStatus);
        return next;
      });
    },
    [roomCode]
  );

  // Sync URL with room code quietly
  const switchRoom = (nextCode) => {
    const normalized = normalizeRoomCode(nextCode);
    if (!normalized) return;
    rememberRoomCode(normalized);
    const url = new URL(window.location.href);
    url.searchParams.set('room', normalized);
    window.history.replaceState({}, '', url.toString());
    setSelectedTripId(null);
    setRoomCode(normalized);
    showToast(`Switched to room ${normalized}`);
  };

  const handleSetActiveMember = (id) => {
    setActiveMember(id);
    setActiveMemberId(id);
  };

  const handleShareQuick = async () => {
    const url = getInviteUrl(roomCode);
    try {
      await navigator.clipboard.writeText(url);
      showToast(`Invite link copied (Room ${roomCode})`);
    } catch {
      setActiveTab('family');
      setSelectedTripId(null);
    }
  };

  // Trip CRUD
  const handleCreateOrEditTrip = (payload) => {
    const editing = tripModalState.editingTrip;
    if (editing) {
      commitRoom((prev) => ({
        ...prev,
        trips: prev.trips.map((t) => (t.id === editing.id ? { ...t, ...payload } : t)),
      }));
      showToast('Trip details updated');
      return;
    }

    const items = buildTripItemsFromMaster(
      roomData.masterItems,
      payload.tripTypes,
      payload.days,
      payload.includeToddler
    );
    const newTrip = {
      id: `trip-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ...payload,
      items,
      createdAt: new Date().toISOString(),
    };
    commitRoom((prev) => ({ ...prev, trips: [newTrip, ...prev.trips] }));
    setSelectedTripId(newTrip.id);
    setActiveTab('trips');
    showToast(`Created "${newTrip.name}" with ${items.length} items`);
  };

  const handleUpdateTrip = (tripId, patch) => {
    commitRoom((prev) => ({
      ...prev,
      trips: prev.trips.map((t) => (t.id === tripId ? { ...t, ...patch } : t)),
    }));
  };

  const handleDeleteTrip = (tripId) => {
    commitRoom((prev) => ({
      ...prev,
      trips: prev.trips.filter((t) => t.id !== tripId),
    }));
    setSelectedTripId(null);
    showToast('Trip deleted');
  };

  const handleDuplicateTrip = (trip) => {
    const copy = {
      ...trip,
      id: `trip-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: `${trip.name} (Copy)`,
      items: (trip.items || []).map((i) => ({
        ...i,
        id: `ti-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        packed: false,
        packedBy: null,
      })),
      createdAt: new Date().toISOString(),
    };
    commitRoom((prev) => ({ ...prev, trips: [copy, ...prev.trips] }));
    setSelectedTripId(copy.id);
    showToast('Duplicated trip with unchecked items');
  };

  // Master List CRUD
  const handleAddMasterItem = (itemData) => {
    const newId = `m-custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newItem = {
      id: newId,
      scaleWithDays: false,
      isDefault: false,
      ...itemData,
    };
    commitRoom((prev) => ({
      ...prev,
      masterItems: [newItem, ...prev.masterItems],
    }));
    return newId;
  };

  const handleUpdateMasterItem = (id, patch) => {
    commitRoom((prev) => ({
      ...prev,
      masterItems: prev.masterItems.map((i) => (i.id === id ? { ...i, ...patch } : i)),
    }));
  };

  const handleDeleteMasterItem = (id) => {
    commitRoom((prev) => ({
      ...prev,
      masterItems: prev.masterItems.filter((i) => i.id !== id),
    }));
  };

  const handleRestoreDefaults = () => {
    commitRoom((prev) => {
      const existing = new Set(prev.masterItems.map((i) => i.id));
      const missing = INITIAL_MASTER_ITEMS.filter((i) => !existing.has(i.id));
      return { ...prev, masterItems: [...prev.masterItems, ...missing] };
    });
    showToast('Restored missing default items');
  };

  // Family & Bags CRUD
  const handleRenameFamily = (name) => {
    commitRoom((prev) => ({ ...prev, familyName: name }));
  };

  const handleAddMember = (name, colorIndex) => {
    const id = `mem-${Date.now()}`;
    commitRoom((prev) => ({
      ...prev,
      members: [...prev.members, { id, name, colorIndex }],
    }));
    showToast(`Added ${name}`);
  };

  const handleRemoveMember = (id) => {
    commitRoom((prev) => ({
      ...prev,
      members: prev.members.filter((m) => m.id !== id),
    }));
    if (activeMember === id) handleSetActiveMember('mom');
  };

  const handleAddBag = (bagName) => {
    commitRoom((prev) => {
      if (prev.bags.some((b) => b.toLowerCase() === bagName.toLowerCase())) return prev;
      return { ...prev, bags: [...prev.bags, bagName] };
    });
    showToast(`Added bag "${bagName}"`);
  };

  const handleRemoveBag = (bagName) => {
    commitRoom((prev) => ({
      ...prev,
      bags: prev.bags.filter((b) => b !== bagName),
    }));
  };

  const handleImportRoom = (data) => {
    commitRoom({ ...data, roomCode });
  };

  const handleResetSampleData = () => {
    const fresh = createInitialRoomState(roomCode);
    commitRoom(fresh);
    setSelectedTripId(null);
    showToast('Room reset to defaults');
  };

  if (!roomData) {
    return (
      <div
        style={{
          minHeight: '100dvh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--ink-secondary)',
        }}
      >
        Loading PackNest…
      </div>
    );
  }

  const selectedTrip =
    activeTab === 'trips' && selectedTripId
      ? roomData.trips.find((t) => t.id === selectedTripId) || null
      : null;

  const peopleOptions = roomData.members.filter((m) => !m.isShared);
  const safeActiveMemberId = peopleOptions.some((m) => m.id === activeMember)
    ? activeMember
    : peopleOptions[0]?.id || 'mom';

  return (
    <div className="app-shell">
      {/* Desktop Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <img src="./icon.svg" alt="PackNest" className="brand-mark" />
          <div className="brand-text">
            <span className="brand-name">PackNest</span>
            <span className="brand-sub">{roomData.familyName}</span>
          </div>
        </div>

        <nav className="nav-list" aria-label="Primary navigation">
          <button
            type="button"
            className={`nav-item ${activeTab === 'trips' && !selectedTrip ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('trips');
              setSelectedTripId(null);
            }}
          >
            <Luggage size={18} />
            Trips
            <span className="nav-badge">{roomData.trips.length}</span>
          </button>

          <button
            type="button"
            className={`nav-item ${activeTab === 'master' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('master');
              setSelectedTripId(null);
            }}
          >
            <ListChecks size={18} />
            Master List
            <span className="nav-badge">{roomData.masterItems.length}</span>
          </button>

          <button
            type="button"
            className={`nav-item ${activeTab === 'templates' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('templates');
              setSelectedTripId(null);
            }}
          >
            <Layers size={18} />
            Templates
            <span className="nav-badge">{TRIP_TEMPLATES.length}</span>
          </button>

          <button
            type="button"
            className={`nav-item ${activeTab === 'family' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('family');
              setSelectedTripId(null);
            }}
          >
            <Users size={18} />
            Family & Sync
          </button>
        </nav>

        <div className="sidebar-section-label">Active Trips</div>
        <div className="nav-list">
          {roomData.trips.map((trip) => {
            const prog = getTripProgress(trip);
            const active = activeTab === 'trips' && selectedTripId === trip.id;
            return (
              <button
                key={trip.id}
                type="button"
                className={`sidebar-trip-item ${active ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab('trips');
                  setSelectedTripId(trip.id);
                }}
              >
                <div className="sidebar-trip-top">
                  <span className="sidebar-trip-name">{trip.name}</span>
                  <span className="sidebar-trip-pct">{prog.percent}%</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${prog.percent}%` }} />
                </div>
              </button>
            );
          })}
          <button
            type="button"
            className="nav-item"
            style={{ color: 'var(--accent)', marginTop: 4 }}
            onClick={() =>
              setTripModalState({ open: true, templateIds: ['beach', 'short'], editingTrip: null })
            }
          >
            <Plus size={17} /> New trip
          </button>
        </div>

        <div className="sidebar-footer">
          <div className="packing-as-card">
            <span className="packing-as-label">Packing as</span>
            <select
              className="packing-as-select"
              aria-label="Currently packing as"
              value={safeActiveMemberId}
              onChange={(e) => handleSetActiveMember(e.target.value)}
            >
              {peopleOptions.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className="sync-status-btn"
            onClick={() => {
              setActiveTab('family');
              setSelectedTripId(null);
            }}
          >
            <span className={`status-dot ${syncStatus.state}`} />
            <span style={{ flex: 1 }}>{syncStatus.label}</span>
            <span style={{ fontFamily: 'ui-monospace, monospace', fontSize: '0.72rem', color: 'var(--ink-muted)' }}>
              {roomCode}
            </span>
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="mobile-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <img
            src="./icon.svg"
            alt="PackNest"
            style={{ width: 30, height: 30, borderRadius: 9 }}
          />
          <span className="brand-name" style={{ fontSize: '1.12rem' }}>
            PackNest
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            type="button"
            className="btn btn-soft btn-sm"
            onClick={handleShareQuick}
            aria-label="Copy family invite link"
          >
            <Share2 size={13} /> {roomCode}
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() =>
              setTripModalState({ open: true, templateIds: ['beach', 'short'], editingTrip: null })
            }
          >
            <Plus size={14} /> Trip
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-area">
        {activeTab === 'trips' && selectedTrip && (
          <TripChecklistView
            trip={selectedTrip}
            members={roomData.members}
            bags={roomData.bags}
            activeMemberId={safeActiveMemberId}
            onBack={() => setSelectedTripId(null)}
            onUpdateTrip={handleUpdateTrip}
            onDeleteTrip={handleDeleteTrip}
            onDuplicateTrip={() => handleDuplicateTrip(selectedTrip)}
            onEditTripMeta={() =>
              setTripModalState({
                open: true,
                templateIds: selectedTrip.tripTypes,
                editingTrip: selectedTrip,
              })
            }
            onAddMasterItem={handleAddMasterItem}
            showToast={showToast}
          />
        )}

        {activeTab === 'trips' && !selectedTrip && (
          <div>
            {/* Editorial Hero Card */}
            <section className="hero-card">
              <img
                src={heroTravelImg}
                alt=""
                aria-hidden="true"
                className="hero-bg-img"
              />
              <div className="hero-overlay" />
              <div className="hero-content">
                <h1 className="hero-title">Pack once, travel calm together.</h1>
                <p className="hero-desc">
                  Shared family checklists built from your Master List — complete with trip
                  templates and dedicated toddler (1–3 yrs) essentials.
                </p>
                <div className="hero-actions">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() =>
                      setTripModalState({
                        open: true,
                        templateIds: ['beach', 'short'],
                        editingTrip: null,
                      })
                    }
                  >
                    <Plus size={17} /> Plan a new trip
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={handleShareQuick}>
                    <Share2 size={15} /> Copy invite link
                  </button>
                </div>
              </div>
            </section>

            {/* Active Trips */}
            <div className="section-heading-row" style={{ marginTop: 0 }}>
              <h2 className="section-title">Your Family Trips</h2>
              <span style={{ fontSize: '0.82rem', color: 'var(--ink-muted)', fontWeight: 600 }}>
                Room: {roomCode}
              </span>
            </div>

            {roomData.trips.length === 0 ? (
              <div className="card empty-state">
                <h3>No trips planned yet</h3>
                <p style={{ marginBottom: 14 }}>
                  Pick a template below or create your first trip checklist.
                </p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() =>
                    setTripModalState({
                      open: true,
                      templateIds: ['home', 'short'],
                      editingTrip: null,
                    })
                  }
                >
                  <Plus size={16} /> Create first trip
                </button>
              </div>
            ) : (
              <div className="trips-grid">
                {roomData.trips.map((trip) => {
                  const prog = getTripProgress(trip);
                  return (
                    <button
                      key={trip.id}
                      type="button"
                      className="card trip-card"
                      onClick={() => setSelectedTripId(trip.id)}
                    >
                      <div className="trip-card-header">
                        <div>
                          <div className="trip-card-title">{trip.name}</div>
                          <div className="trip-card-meta">
                            {trip.destination && <span>{trip.destination}</span>}
                            {trip.startDate && (
                              <span>· {formatDateRange(trip.startDate, trip.endDate)}</span>
                            )}
                            {trip.days && <span>· {trip.days}d</span>}
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: 0 }}>
                          {(trip.travelerIds || []).slice(0, 4).map((tId, idx) => {
                            const mem = getMemberById(roomData.members, tId);
                            const col = getMemberColors(mem);
                            return (
                              <span
                                key={tId}
                                className="member-avatar"
                                title={mem.name}
                                style={{
                                  width: 24,
                                  height: 24,
                                  fontSize: '0.68rem',
                                  background: col.bg,
                                  color: col.text,
                                  border: '2px solid #fff',
                                  marginLeft: idx > 0 ? -6 : 0,
                                }}
                              >
                                {mem.name.slice(0, 1).toUpperCase()}
                              </span>
                            );
                          })}
                        </div>
                      </div>

                      <div className="trip-tags">
                        {(trip.tripTypes || []).map((tId) => {
                          const tpl = getTemplateById(tId);
                          return (
                            <span
                              key={tId}
                              className="pill"
                              style={{ background: tpl.tint, color: tpl.color }}
                            >
                              <DynamicIcon name={tpl.icon} size={11} /> {tpl.label}
                            </span>
                          );
                        })}
                        {trip.includeToddler && (
                          <span className="pill pill-toddler">
                            <Baby size={11} /> Toddler
                          </span>
                        )}
                      </div>

                      <div>
                        <div className="trip-progress-row">
                          <span>
                            {prog.packed} of {prog.total} packed
                          </span>
                          <span style={{ fontWeight: 700, color: prog.percent === 100 ? 'var(--sage)' : 'var(--ink-primary)' }}>
                            {prog.percent}%
                          </span>
                        </div>
                        <div className="progress-track">
                          <div className="progress-fill" style={{ width: `${prog.percent}%` }} />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Quick-start Trip Sub-Lists */}
            <div className="section-heading-row">
              <h2 className="section-title">Quick-start from a Template</h2>
              <button
                type="button"
                className="btn btn-soft btn-sm"
                onClick={() => setActiveTab('templates')}
              >
                Manage sub-lists
              </button>
            </div>

            <div className="templates-grid">
              {TRIP_TEMPLATES.map((tpl) => {
                const count = roomData.masterItems.filter((i) =>
                  i.tripTypes.includes(tpl.id)
                ).length;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    className="card template-card"
                    onClick={() =>
                      setTripModalState({
                        open: true,
                        templateIds: [tpl.id],
                        editingTrip: null,
                      })
                    }
                  >
                    <span
                      className="template-icon-box"
                      style={{ background: tpl.tint, color: tpl.color }}
                    >
                      <DynamicIcon name={tpl.icon} size={19} />
                    </span>
                    <div className="template-title">{tpl.label}</div>
                    <p className="template-desc">{tpl.description}</p>
                    <div className="template-footer">
                      <span>{count} items</span>
                      <span style={{ color: tpl.color }}>+ Start trip</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'master' && (
          <MasterListView
            masterItems={roomData.masterItems}
            members={roomData.members}
            bags={roomData.bags}
            onAddMasterItem={handleAddMasterItem}
            onUpdateMasterItem={handleUpdateMasterItem}
            onDeleteMasterItem={handleDeleteMasterItem}
            onRestoreDefaults={handleRestoreDefaults}
            showToast={showToast}
          />
        )}

        {activeTab === 'templates' && (
          <TemplatesView
            masterItems={roomData.masterItems}
            onUpdateMasterItem={handleUpdateMasterItem}
            onStartTripWithTemplate={(ids) =>
              setTripModalState({ open: true, templateIds: ids, editingTrip: null })
            }
          />
        )}

        {activeTab === 'family' && (
          <FamilySyncView
            roomData={roomData}
            syncStatus={syncStatus}
            activeMemberId={safeActiveMemberId}
            onSetActiveMember={handleSetActiveMember}
            onRenameFamily={handleRenameFamily}
            onAddMember={handleAddMember}
            onRemoveMember={handleRemoveMember}
            onAddBag={handleAddBag}
            onRemoveBag={handleRemoveBag}
            onSwitchRoom={switchRoom}
            onImportRoom={handleImportRoom}
            onResetSampleData={handleResetSampleData}
            showToast={showToast}
          />
        )}
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
        <button
          type="button"
          className={`mobile-nav-btn ${activeTab === 'trips' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('trips');
            setSelectedTripId(null);
          }}
        >
          <Luggage size={20} />
          <span>Trips</span>
        </button>
        <button
          type="button"
          className={`mobile-nav-btn ${activeTab === 'master' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('master');
            setSelectedTripId(null);
          }}
        >
          <ListChecks size={20} />
          <span>Master</span>
        </button>
        <button
          type="button"
          className={`mobile-nav-btn ${activeTab === 'templates' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('templates');
            setSelectedTripId(null);
          }}
        >
          <Layers size={20} />
          <span>Templates</span>
        </button>
        <button
          type="button"
          className={`mobile-nav-btn ${activeTab === 'family' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('family');
            setSelectedTripId(null);
          }}
        >
          <Users size={20} />
          <span>Family</span>
        </button>
      </nav>

      {/* New / Edit Trip Modal */}
      {tripModalState.open && (
        <NewTripModal
          isOpen={tripModalState.open}
          onClose={() => setTripModalState({ open: false, templateIds: ['beach', 'short'], editingTrip: null })}
          onCreate={handleCreateOrEditTrip}
          masterItems={roomData.masterItems}
          members={roomData.members}
          initialTemplateIds={tripModalState.templateIds}
          editingTrip={tripModalState.editingTrip}
        />
      )}

      {/* Toast */}
      {toastMsg && (
        <div className="toast" role="status" aria-live="polite">
          <CheckCircle2 size={16} style={{ color: '#8ED1A8' }} />
          {toastMsg}
        </div>
      )}
    </div>
  );
}
