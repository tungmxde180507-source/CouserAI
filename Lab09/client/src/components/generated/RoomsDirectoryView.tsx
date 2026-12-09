import { useState, type FormEvent } from 'react';
import { roomsApi } from '../../api/client';
import type { AuthUser, CampusRoom } from '../../types';
import { BuildingIcon, PlusIcon } from '../Icons';

interface Props {
  rooms: CampusRoom[];
  currentUser: AuthUser | null;
  onRoomCreated: (room: CampusRoom) => void;
  onFilterByRoom: (roomCode: string) => void;
}

export function RoomsDirectoryView({
  rooms,
  currentUser,
  onRoomCreated,
  onFilterByRoom,
}: Props) {
  const [showForm, setShowForm] = useState(false);
  const [code, setCode] = useState('');
  const [building, setBuilding] = useState('Beta');
  const [floor, setFloor] = useState(1);
  const [capacity, setCapacity] = useState(40);
  const [equipment, setEquipment] = useState('Laser Projector · 2x Inverter AC · Wi-Fi 6 AP');
  const [error, setError] = useState<string | null>(null);

  async function handleCreateRoom(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    try {
      const created = await roomsApi.create({
        code: code.trim().toUpperCase(),
        building: building.trim(),
        floor,
        capacity,
        equipment: equipment.trim(),
        status: 'OPERATIONAL',
      });
      onRoomCreated(created);
      setCode('');
      setShowForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to add room');
    }
  }

  return (
    <section role="region" aria-label="Campus classrooms and equipment inventory">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 14,
        }}
      >
        <h2 style={{ margin: 0, fontSize: '1.05rem' }}>
          Campus Classrooms & Equipment Inventory ({rooms.length})
        </h2>
        {currentUser?.role === 'STAFF' && (
          <button
            type="button"
            className="btn btn-sm btn-primary"
            onClick={() => setShowForm((v) => !v)}
          >
            <PlusIcon />
            {showForm ? 'Close Form' : 'Register Classroom'}
          </button>
        )}
      </div>

      {showForm && (
        <form className="issue-card" onSubmit={handleCreateRoom} style={{ marginBottom: 14 }}>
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
              <input
                id="new-room-building"
                className="input"
                value={building}
                onChange={(e) => setBuilding(e.target.value)}
              />
            </div>
          </div>
          <div className="form-row-2">
            <div className="field">
              <label htmlFor="new-room-floor">Floor</label>
              <input
                id="new-room-floor"
                type="number"
                min={1}
                max={15}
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
          <div className="field">
            <label htmlFor="new-room-equipment">Installed Equipment</label>
            <input
              id="new-room-equipment"
              className="input"
              value={equipment}
              onChange={(e) => setEquipment(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary btn-sm">
              Save Classroom
            </button>
          </div>
        </form>
      )}

      <div className="rooms-grid">
        {rooms.map((room) => (
          <article key={room.id} className="issue-card">
            <div className="issue-header">
              <div className="issue-title-group">
                <BuildingIcon />
                <span className="room-chip">{room.code}</span>
                <strong>
                  {room.building} · Floor {room.floor}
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
                Capacity: {room.capacity} seats · Active issues: {room.activeIssues ?? 0}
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
