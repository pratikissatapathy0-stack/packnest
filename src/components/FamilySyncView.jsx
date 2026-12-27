import { useRef, useState } from 'react';
import {
  Check,
  Cloud,
  Copy,
  Download,
  HardDrive,
  Link2,
  LogIn,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { MEMBER_PALETTE } from '../data/masterData';
import {
  exportRoomJson,
  getInviteUrl,
  isCloudConfigured,
  normalizeRoomCode,
} from '../services/sync';
import { getMemberColors } from '../utils/helpers';

export function FamilySyncView({
  roomData,
  syncStatus,
  activeMemberId,
  onSetActiveMember,
  onRenameFamily,
  onAddMember,
  onRemoveMember,
  onAddBag,
  onRemoveBag,
  onSwitchRoom,
  onImportRoom,
  onResetSampleData,
  showToast,
}) {
  const [familyNameInput, setFamilyNameInput] = useState(roomData.familyName || 'Our Family Nest');
  const [joinCode, setJoinCode] = useState('');
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberColor, setNewMemberColor] = useState(5);
  const [newBagName, setNewBagName] = useState('');
  const [copiedKey, setCopiedKey] = useState(null);
  const fileInputRef = useRef(null);

  const inviteUrl = getInviteUrl(roomData.roomCode);

  const copyText = async (key, text, message) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      showToast(message);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      showToast('Could not copy automatically');
    }
  };

  const handleJoinRoom = (e) => {
    e.preventDefault();
    const code = normalizeRoomCode(joinCode);
    if (code.length < 4) {
      showToast('Enter a valid 4–10 character room code');
      return;
    }
    onSwitchRoom(code);
    setJoinCode('');
  };

  const handleAddMember = (e) => {
    e.preventDefault();
    const trimmed = newMemberName.trim();
    if (!trimmed) return;
    onAddMember(trimmed, newMemberColor);
    setNewMemberName('');
    setNewMemberColor((c) => (c + 1) % MEMBER_PALETTE.length);
  };

  const handleAddBag = (e) => {
    e.preventDefault();
    const trimmed = newBagName.trim();
    if (!trimmed) return;
    onAddBag(trimmed);
    setNewBagName('');
  };

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed && Array.isArray(parsed.masterItems) && Array.isArray(parsed.trips)) {
          onImportRoom(parsed);
          showToast('Backup imported successfully');
        } else {
          showToast('Invalid PackNest backup file');
        }
      } catch {
        showToast('Could not read JSON file');
      }
      e.target.value = '';
    };
    reader.readAsText(file);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Family & Sync</h1>
          <p className="page-subtitle">
            Share one room code or invite link with your family — no passwords or sign-ups required.
          </p>
        </div>
      </div>

      <div className="settings-grid">
        {/* Room Sharing Card */}
        <section className="card settings-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h2>Share Family Room</h2>
            <span
              className="pill"
              style={
                isCloudConfigured
                  ? { background: 'var(--sage-tint)', color: 'var(--sage)' }
                  : { background: 'var(--amber-tint)', color: 'var(--amber)' }
              }
            >
              {isCloudConfigured ? <Cloud size={12} /> : <HardDrive size={12} />}
              {syncStatus.label}
            </span>
          </div>

          <div>
            <label className="field-label" htmlFor="family-name-input">
              Family space name
            </label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                id="family-name-input"
                className="input"
                value={familyNameInput}
                onChange={(e) => setFamilyNameInput(e.target.value)}
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  if (familyNameInput.trim()) {
                    onRenameFamily(familyNameInput.trim());
                    showToast('Family name updated');
                  }
                }}
              >
                Save
              </button>
            </div>
          </div>

          <div>
            <span className="field-label">Room code</span>
            <div className="room-code-box">
              <span className="room-code">{roomData.roomCode}</span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => copyText('code', roomData.roomCode, 'Room code copied')}
              >
                {copiedKey === 'code' ? <Check size={14} /> : <Copy size={14} />}
                {copiedKey === 'code' ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => copyText('link', inviteUrl, 'Invite link copied for family')}
          >
            {copiedKey === 'link' ? <Check size={16} /> : <Link2 size={16} />}
            {copiedKey === 'link' ? 'Invite link copied!' : 'Copy shareable invite link'}
          </button>

          <form onSubmit={handleJoinRoom} style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 14 }}>
            <label className="field-label" htmlFor="join-room-input">
              Join another family room
            </label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                id="join-room-input"
                className="input"
                placeholder="Enter room code (e.g. SUN42K)"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              />
              <button type="submit" className="btn btn-secondary btn-sm">
                <LogIn size={14} /> Join
              </button>
            </div>
          </form>

          {!isCloudConfigured && (
            <div
              style={{
                background: 'var(--bg-surface-muted)',
                borderRadius: 'var(--radius-md)',
                padding: '11px 13px',
                fontSize: '0.81rem',
                color: 'var(--ink-secondary)',
                lineHeight: 1.48,
              }}
            >
              <strong>Device & multi-tab sync active.</strong> Open the invite link in another tab
              to see live sync right now. To sync across separate phones, add your free Firebase
              keys in <code>.env</code> (see <code>README.md</code>).
            </div>
          )}
        </section>

        {/* Family Members Card */}
        <section className="card settings-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Users size={18} style={{ color: 'var(--accent)' }} />
            <h2>Family Members</h2>
          </div>

          <div>
            <label className="field-label" htmlFor="active-packer-select">
              Currently packing as
            </label>
            <select
              id="active-packer-select"
              className="select"
              value={activeMemberId}
              onChange={(e) => onSetActiveMember(e.target.value)}
            >
              {roomData.members
                .filter((m) => !m.isShared)
                .map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
            </select>
            <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)', marginTop: 4 }}>
              Checked items record who packed them (e.g., “Packed by Mom”).
            </div>
          </div>

          <div className="member-list">
            {roomData.members.map((mem) => {
              const colors = getMemberColors(mem);
              return (
                <div key={mem.id} className="member-row">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span
                      className="member-avatar"
                      style={{ background: colors.bg, color: colors.text }}
                    >
                      {mem.name.slice(0, 1).toUpperCase()}
                    </span>
                    <span style={{ fontWeight: 600, fontSize: '0.91rem' }}>{mem.name}</span>
                    {mem.isShared && <span className="pill pill-bag">Default</span>}
                    {mem.isToddler && <span className="pill pill-toddler">Toddler</span>}
                  </div>
                  {!mem.isShared && roomData.members.length > 2 && (
                    <button
                      type="button"
                      className="btn-icon"
                      style={{ width: 28, height: 28 }}
                      onClick={() => onRemoveMember(mem.id)}
                      aria-label={`Remove ${mem.name}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <form onSubmit={handleAddMember} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <label className="field-label" htmlFor="new-member-input">
              Add family member
            </label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                id="new-member-input"
                className="input"
                placeholder="e.g., Grandma, Aria"
                value={newMemberName}
                onChange={(e) => setNewMemberName(e.target.value)}
              />
              <button type="submit" className="btn btn-primary btn-sm">
                <Plus size={14} /> Add
              </button>
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {MEMBER_PALETTE.map((pal, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setNewMemberColor(idx)}
                  aria-label={`Color ${idx + 1}`}
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    background: pal.dot,
                    border:
                      newMemberColor === idx ? '2px solid var(--ink-primary)' : '2px solid transparent',
                    outline: newMemberColor === idx ? '2px solid #fff' : 'none',
                    outlineOffset: -3,
                  }}
                />
              ))}
            </div>
          </form>
        </section>

        {/* Bags & Tags */}
        <section className="card settings-card">
          <h2>Bags & Luggage Tags</h2>
          <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
            Customize the bags your family packs into. You can group any trip checklist by bag.
          </p>

          <div className="bag-chip-list">
            {roomData.bags.map((bag) => (
              <span key={bag} className="bag-chip-edit">
                {bag}
                {roomData.bags.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onRemoveBag(bag)}
                    aria-label={`Remove ${bag}`}
                    style={{ color: 'var(--ink-muted)', display: 'inline-flex' }}
                  >
                    <Trash2 size={12} />
                  </button>
                )}
              </span>
            ))}
          </div>

          <form onSubmit={handleAddBag} style={{ display: 'flex', gap: 8 }}>
            <input
              className="input"
              placeholder="e.g., Dad’s backpack, Cooler box"
              value={newBagName}
              onChange={(e) => setNewBagName(e.target.value)}
            />
            <button type="submit" className="btn btn-secondary btn-sm">
              <Plus size={14} /> Add
            </button>
          </form>
        </section>

        {/* Backup & Reset */}
        <section className="card settings-card">
          <h2>Backup & Data</h2>
          <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
            Everything is cached on this device so you can keep checking items even in airplane mode.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                exportRoomJson(roomData);
                showToast('Downloaded JSON backup');
              }}
            >
              <Download size={14} /> Export JSON
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={14} /> Import JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              style={{ display: 'none' }}
              onChange={handleImportFile}
            />
          </div>

          <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 14 }}>
            <button
              type="button"
              className="btn btn-danger-soft btn-sm"
              onClick={() => {
                if (
                  window.confirm(
                    'Reset this room back to default Master List and sample trips? Custom changes will be replaced.'
                  )
                ) {
                  onResetSampleData();
                }
              }}
            >
              <RotateCcw size={14} /> Reset room to defaults
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
