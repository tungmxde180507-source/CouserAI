import { useMemo, useState, type FormEvent } from 'react';
import { roomsApi } from '../../api/client';
import { useI18n } from '../../i18n';
import {
  type AuthUser,
  type CampusRoom,
  type Issue,
} from '../../types';
import { BuildingIcon, PlusIcon } from '../Icons';

interface Props {
  rooms: CampusRoom[];
  issues: Issue[];
  initialBuilding?: string;
  currentUser: AuthUser | null;
  onRoomCreated: (room: CampusRoom) => void;
  onFilterByRoom: (roomCode: string) => void;
  onReportInRoom: (roomCode: string) => void;
}

const BUILDINGS = ['Alpha', 'Beta', 'Gamma', 'Delta'] as const;

export function CampusBlueprintMapView({
  rooms,
  issues,
  initialBuilding = 'Beta',
  currentUser,
  onRoomCreated,
  onFilterByRoom,
  onReportInRoom,
}: Props) {
  const { lang, t } = useI18n();
  const isVi = lang === 'vi';
  const [selectedBuilding, setSelectedBuilding] = useState<string>(initialBuilding);
  const [selectedRoomCode, setSelectedRoomCode] = useState<string>('BE-301');
  const [showForm, setShowForm] = useState(false);

  const [code, setCode] = useState('');
  const [building, setBuilding] = useState('Beta');
  const [floor, setFloor] = useState(1);
  const [capacity, setCapacity] = useState(40);
  const [roomType, setRoomType] = useState('AI & Software Lab');
  const [equipment, setEquipment] = useState('4K Laser Projector · 2x Inverter AC · Wi-Fi 6E AP');
  const [error, setError] = useState<string | null>(null);

  const buildingRooms = useMemo(() => {
    const filtered = rooms.filter(
      (r) => r.building.toLowerCase() === selectedBuilding.toLowerCase(),
    );
    return filtered.length > 0 ? filtered : rooms;
  }, [rooms, selectedBuilding]);

  const activeRoom =
    buildingRooms.find((r) => r.code === selectedRoomCode) || buildingRooms[0] || null;

  const roomIssues = useMemo(() => {
    if (!activeRoom) return [];
    return issues.filter((i) => i.room.toUpperCase() === activeRoom.code.toUpperCase());
  }, [activeRoom, issues]);

  async function handleCreateRoom(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    try {
      const created = await roomsApi.create({
        code: code.trim().toUpperCase(),
        building: building.trim(),
        floor,
        capacity,
        roomType: roomType.trim(),
        equipment: equipment.trim(),
        status: 'OPERATIONAL',
      });
      onRoomCreated(created);
      setSelectedBuilding(created.building);
      setSelectedRoomCode(created.code);
      setCode('');
      setShowForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to register classroom');
    }
  }

  return (
    <section
      className="analytics-layout"
      role="region"
      aria-label="Campus classrooms and equipment inventory"
    >
      <div className="toolbar" style={{ marginBottom: 0 }}>
        <div className="building-pills" role="group" aria-label="Select campus building">
          {BUILDINGS.map((b) => (
            <button
              key={b}
              type="button"
              className="building-pill"
              aria-pressed={selectedBuilding.toLowerCase() === b.toLowerCase()}
              onClick={() => {
                setSelectedBuilding(b);
                const first = rooms.find((r) => r.building.toLowerCase() === b.toLowerCase());
                if (first) setSelectedRoomCode(first.code);
              }}
            >
              {isVi ? `Tòa ${b}` : `Building ${b}`}
            </button>
          ))}
        </div>

        {currentUser?.role === 'STAFF' && (
          <button
            type="button"
            className="btn btn-sm btn-primary"
            onClick={() => setShowForm((v) => !v)}
          >
            <PlusIcon />
            {showForm
              ? isVi
                ? 'Đóng biểu mẫu'
                : 'Close Form'
              : isVi
                ? 'Thêm Phòng học'
                : 'Register Classroom'}
          </button>
        )}
      </div>

      {showForm && (
        <form className="issue-card" onSubmit={handleCreateRoom}>
          {error && (
            <div className="alert-error" role="alert">
              {error}
            </div>
          )}
          <div className="form-row-2">
            <div className="field">
              <label htmlFor="new-room-code">Room Code</label>
              <input
                id="new-room-code"
                className="input"
                placeholder="e.g. BE-405"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="new-room-building">Building</label>
              <select
                id="new-room-building"
                className="select"
                value={building}
                onChange={(e) => setBuilding(e.target.value)}
              >
                {BUILDINGS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-row-2">
            <div className="field">
              <label htmlFor="new-room-floor">Floor (1–5)</label>
              <input
                id="new-room-floor"
                type="number"
                min={1}
                max={5}
                className="input"
                value={floor}
                onChange={(e) => setFloor(Number(e.target.value))}
              />
            </div>
            <div className="field">
              <label htmlFor="new-room-capacity">Seat Capacity</label>
              <input
                id="new-room-capacity"
                type="number"
                min={10}
                max={300}
                className="input"
                value={capacity}
                onChange={(e) => setCapacity(Number(e.target.value))}
              />
            </div>
          </div>
          <div className="form-row-2">
            <div className="field">
              <label htmlFor="new-room-type">Room Type</label>
              <input
                id="new-room-type"
                className="input"
                value={roomType}
                onChange={(e) => setRoomType(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="new-room-equipment">Installed Equipment</label>
              <input
                id="new-room-equipment"
                className="input"
                value={equipment}
                onChange={(e) => setEquipment(e.target.value)}
              />
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary btn-sm">
              Save Classroom
            </button>
          </div>
        </form>
      )}

      {/* INTERACTIVE ARCHITECTURAL SVG FLOOR BLUEPRINT + SIDE INSPECTOR */}
      <div className="blueprint-split">
        <div className="issue-card">
          <div className="issue-header">
            <div>
              <h2 className="issue-title">
                {isVi
                  ? `Tòa ${selectedBuilding} — Bản vẽ Mặt cắt Kiến trúc CAD 4 Tầng`
                  : `${selectedBuilding} Building — 4-Floor Architectural CAD Blueprint`}
              </h2>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {isVi
                  ? 'Nhấn vào từng ô phòng học trên bản vẽ để xem danh mục thiết bị và sự cố đang mở'
                  : 'Click any classroom block on the blueprint to inspect installed assets & live faults'}
              </span>
            </div>
            <div className="issue-title-group" style={{ fontSize: '0.74rem' }}>
              <span className="badge badge-RESOLVED">{isVi ? 'Hoạt động tốt' : 'Operational'}</span>
              <span className="badge badge-IN_PROGRESS">{isVi ? 'Có sự cố' : 'Active Fault'}</span>
              <span className="badge badge-OPEN">{isVi ? 'Đang bảo trì' : 'Maintenance'}</span>
            </div>
          </div>

          <svg
            viewBox="0 0 620 330"
            width="100%"
            height="310"
            role="img"
            aria-label={`${selectedBuilding} building interactive classroom floor blueprint`}
            style={{
              background: 'var(--bg-elevated)',
              borderRadius: '10px',
              border: '1px solid var(--border-subtle)',
            }}
          >
            {/* Architectural grid & central elevator/stair core */}
            <rect x="268" y="16" width="84" height="298" rx="6" fill="none" stroke="var(--border-strong)" strokeDasharray="4 3" />
            <text x="310" y="162" textAnchor="middle" fontSize="10" fontWeight="600" fill="var(--text-muted)">
              ELEVATOR
            </text>
            <text x="310" y="176" textAnchor="middle" fontSize="9" fill="var(--text-muted)">
              & STAIRS
            </text>

            {[4, 3, 2, 1].map((fl, rowIdx) => {
              const y = 22 + rowIdx * 74;
              const roomsOnFloor = buildingRooms.filter((r) => r.floor === fl);
              return (
                <g key={fl}>
                  <text
                    x="16"
                    y={y + 34}
                    fontSize="11"
                    fontWeight="700"
                    fill="var(--text-muted)"
                  >
                    F{fl}
                  </text>
                  {roomsOnFloor.map((rm, idx) => {
                    const x = idx === 0 ? 48 : 366;
                    const isSelected = activeRoom?.code === rm.code;
                    const openTickets =
                      rm.activeIssues ??
                      issues.filter(
                        (i) =>
                          i.room.toUpperCase() === rm.code.toUpperCase() &&
                          i.status !== 'RESOLVED',
                      ).length;

                    const fill =
                      rm.status === 'MAINTENANCE'
                        ? 'var(--status-open-bg)'
                        : openTickets > 0
                          ? 'var(--status-progress-bg)'
                          : 'var(--status-resolved-bg)';
                    const stroke = isSelected
                      ? 'var(--accent-primary)'
                      : rm.status === 'MAINTENANCE'
                        ? 'var(--status-open-dot)'
                        : openTickets > 0
                          ? 'var(--status-progress-dot)'
                          : 'var(--status-resolved-dot)';

                    return (
                      <g
                        key={rm.code}
                        onClick={() => setSelectedRoomCode(rm.code)}
                        style={{ cursor: 'pointer' }}
                      >
                        <rect
                          x={x}
                          y={y}
                          width="206"
                          height="58"
                          rx="8"
                          fill={fill}
                          stroke={stroke}
                          strokeWidth={isSelected ? 2.6 : 1.4}
                        />
                        <text
                          x={x + 12}
                          y={y + 22}
                          fontSize="12.5"
                          fontWeight="700"
                          fill="var(--text-primary)"
                        >
                          {rm.code} · {rm.roomType ?? 'Classroom'}
                        </text>
                        <text
                          x={x + 12}
                          y={y + 41}
                          fontSize="10.5"
                          fill="var(--text-secondary)"
                        >
                          {rm.capacity} seats ·{' '}
                          {openTickets > 0 ? `${openTickets} active ticket(s)` : 'All systems nominal'}
                        </text>
                      </g>
                    );
                  })}
                </g>
              );
            })}
          </svg>
        </div>

        {/* ROOM ASSET & TICKET INSPECTOR PANEL */}
        <aside className="issue-card">
          {activeRoom ? (
            <>
              <div className="issue-header">
                <div className="issue-title-group">
                  <BuildingIcon />
                  <span className="room-chip">{activeRoom.code}</span>
                  <h3 style={{ margin: 0, fontSize: '1rem' }}>
                    {activeRoom.roomType ?? 'Lecture Hall'}
                  </h3>
                </div>
                <span
                  className={`badge ${
                    activeRoom.status === 'OPERATIONAL'
                      ? 'badge-RESOLVED'
                      : 'badge-IN_PROGRESS'
                  }`}
                >
                  {activeRoom.status}
                </span>
              </div>

              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Building {activeRoom.building} · Floor {activeRoom.floor} · Capacity:{' '}
                <strong>{activeRoom.capacity} seats</strong>
              </div>

              <div className="comment-item">
                <div
                  style={{
                    fontSize: '0.73rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    color: 'var(--text-muted)',
                    marginBottom: 4,
                  }}
                >
                  Installed Facility Assets
                </div>
                <div style={{ fontSize: '0.84rem' }}>{activeRoom.equipment}</div>
              </div>

              <div>
                <div
                  style={{
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    marginBottom: 6,
                    color: 'var(--text-secondary)',
                  }}
                >
                  Tickets in {activeRoom.code} ({roomIssues.length})
                </div>
                {roomIssues.length === 0 ? (
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: 0 }}>
                    Zero reported issues in this classroom.
                  </p>
                ) : (
                  <div className="comment-list" style={{ margin: 0 }}>
                    {roomIssues.map((iss) => (
                      <div key={iss.id} className="comment-item">
                        <div className="comment-meta">
                          <strong>#{iss.id}</strong>
                          <span className={`badge badge-${iss.status}`}>
                            {t.statuses[iss.status]}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.83rem', fontWeight: 600 }}>{iss.title}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="issue-actions" style={{ marginTop: 4 }}>
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  onClick={() => onReportInRoom(activeRoom.code)}
                >
                  <PlusIcon />
                  {isVi ? `Báo sự cố phòng ${activeRoom.code}` : `Report Fault in ${activeRoom.code}`}
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => onFilterByRoom(activeRoom.code)}
                >
                  {isVi ? 'Xem sự cố phòng này' : 'View Room Feed'}
                </button>
              </div>
            </>
          ) : (
            <p className="issue-desc">Select a classroom on the blueprint to inspect equipment.</p>
          )}
        </aside>
      </div>

      {/* FULL ROOM INVENTORY DIRECTORY CARDS */}
      <div className="rooms-grid">
        {buildingRooms.map((room) => (
          <article key={room.id} className="issue-card">
            <div className="issue-header">
              <div className="issue-title-group">
                <span className="room-chip">{room.code}</span>
                <strong>
                  {room.roomType ?? 'Classroom'} · Floor {room.floor}
                </strong>
              </div>
              <span
                className={`badge ${
                  room.status === 'OPERATIONAL' ? 'badge-RESOLVED' : 'badge-IN_PROGRESS'
                }`}
              >
                {room.status}
              </span>
            </div>
            <p className="issue-desc">{room.equipment}</p>
            <div className="issue-footer">
              <span>
                {room.building} Building · {room.capacity} seats · Active faults:{' '}
                <strong>{room.activeIssues ?? 0}</strong>
              </span>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => onFilterByRoom(room.code)}
              >
                View Room Tickets
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
