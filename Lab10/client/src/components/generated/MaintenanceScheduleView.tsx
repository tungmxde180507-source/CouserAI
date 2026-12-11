import { useState, type FormEvent } from 'react';
import { maintenanceApi } from '../../api/client';
import { useI18n } from '../../i18n';
import {
  type AuthUser,
  type IssueCategory,
  type MaintenanceStatus,
  type MaintenanceTask,
} from '../../types';
import { ClockIcon, PlusIcon, WrenchIcon } from '../Icons';

interface Props {
  tasks: MaintenanceTask[];
  currentUser: AuthUser | null;
  onTaskCreated: (task: MaintenanceTask) => void;
  onTaskUpdated: (task: MaintenanceTask) => void;
}

export function MaintenanceScheduleView({
  tasks,
  currentUser,
  onTaskCreated,
  onTaskUpdated,
}: Props) {
  const { lang, t } = useI18n();
  const isVi = lang === 'vi';
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [room, setRoom] = useState('BE-301');
  const [assetCode, setAssetCode] = useState('PM-AV-BE301');
  const [category, setCategory] = useState<IssueCategory>('PROJECTOR');
  const [technician, setTechnician] = useState('Lê Quốc Bảo');
  const [scheduledDate, setScheduledDate] = useState('2026-12-18 · 08:30');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function handleCreate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    try {
      const created = await maintenanceApi.create({
        title: title.trim(),
        room: room.trim().toUpperCase(),
        assetCode: assetCode.trim().toUpperCase(),
        category,
        technician: technician.trim(),
        scheduledDate: scheduledDate.trim(),
        status: 'SCHEDULED',
        notes: notes.trim() || null,
      });
      onTaskCreated(created);
      setTitle('');
      setNotes('');
      setShowForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to schedule maintenance');
    }
  }

  async function handleStatusChange(task: MaintenanceTask, status: MaintenanceStatus) {
    setError(null);
    try {
      const updated = await maintenanceApi.updateStatus(task.id, status);
      onTaskUpdated(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update maintenance status');
    }
  }

  return (
    <section
      className="analytics-layout"
      role="region"
      aria-label="Preventive maintenance and equipment schedules"
    >
      <div className="toolbar" style={{ marginBottom: 0 }}>
        <div>
          <strong style={{ fontSize: '0.96rem' }}>
            {isVi
              ? `Lịch Bảo trì Định kỳ & Kiểm định Tài sản (${tasks.length})`
              : `Preventive Maintenance & Asset Inspection Calendar (${tasks.length})`}
          </strong>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            {isVi
              ? 'Kế hoạch bảo dưỡng định kỳ điều hòa HVAC, máy chiếu Laser, tủ điện và mạng Wi-Fi 6E'
              : 'Scheduled quarterly HVAC, projector laser, electrical breaker, and Wi-Fi 6E maintenance'}
          </div>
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
                ? 'Tạo lịch bảo trì'
                : 'Schedule Maintenance'}
          </button>
        )}
      </div>

      {error && (
        <div className="alert-error" role="alert">
          {error}
        </div>
      )}

      {showForm && (
        <form className="issue-card" onSubmit={handleCreate}>
          <div className="field">
            <label htmlFor="pm-title">Maintenance Task Title</label>
            <input
              id="pm-title"
              className="input"
              placeholder="e.g. Replace projector intake air filter & calibrate focus"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className="form-row-2">
            <div className="field">
              <label htmlFor="pm-room">Room / Zone Code</label>
              <input
                id="pm-room"
                className="input"
                value={room}
                onChange={(e) => setRoom(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="pm-asset">Work Order / Asset Code</label>
              <input
                id="pm-asset"
                className="input"
                value={assetCode}
                onChange={(e) => setAssetCode(e.target.value)}
              />
            </div>
          </div>
          <div className="form-row-2">
            <div className="field">
              <label htmlFor="pm-category">Equipment System</label>
              <select
                id="pm-category"
                className="select"
                value={category}
                onChange={(e) => setCategory(e.target.value as IssueCategory)}
              >
                {(Object.keys(t.categories) as IssueCategory[]).map((k) => (
                  <option key={k} value={k}>
                    {t.categories[k]}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="pm-tech">Assigned Engineer</label>
              <input
                id="pm-tech"
                className="input"
                value={technician}
                onChange={(e) => setTechnician(e.target.value)}
              />
            </div>
          </div>
          <div className="form-row-2">
            <div className="field">
              <label htmlFor="pm-date">Scheduled Window</label>
              <input
                id="pm-date"
                className="input"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="pm-notes">Safety / Execution Notes</label>
              <input
                id="pm-notes"
                className="input"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary btn-sm">
              Save Schedule
            </button>
          </div>
        </form>
      )}

      <div className="rooms-grid">
        {tasks.map((task) => (
          <article key={task.id} className="issue-card">
            <div className="issue-header">
              <div className="issue-title-group">
                <WrenchIcon />
                <span className="room-chip">{task.room}</span>
                <span className="asset-chip">{task.assetCode}</span>
              </div>
              <span className={`badge badge-${task.status}`}>{task.status}</span>
            </div>

            <h3 className="issue-title">{task.title}</h3>
            {task.notes && <p className="issue-desc">{task.notes}</p>}

            <div className="issue-footer">
              <span>
                <ClockIcon /> {task.scheduledDate} · Tech: <strong>{task.technician}</strong>
              </span>
              {currentUser?.role === 'STAFF' && (
                <div className="issue-actions">
                  {task.status === 'SCHEDULED' && (
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => void handleStatusChange(task, 'IN_PROGRESS')}
                    >
                      Begin Work
                    </button>
                  )}
                  {task.status !== 'COMPLETED' && (
                    <button
                      type="button"
                      className="btn btn-sm btn-primary"
                      onClick={() => void handleStatusChange(task, 'COMPLETED')}
                    >
                      Mark Completed
                    </button>
                  )}
                </div>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
