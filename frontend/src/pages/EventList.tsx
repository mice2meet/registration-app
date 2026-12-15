import { useState } from 'react';
import { Plus, Search, Settings, Trash2, Edit, Copy } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getEvents, createEvent, deleteEvent } from '../api/clientDemo';
import './EventList.css';

interface EventListProps {
  events: Array<{id: number, name: string}>;
  onSelect: (event: {id: number, name: string} | null) => void;
}

export function EventList({ events, onSelect }: EventListProps) {
  const navigate = useNavigate();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newEventName, setNewEventName] = useState('');
  const [loading, setLoading] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleCreate = async () => {
    if (!newEventName.trim()) return;
    setLoading(true);
    try {
      await createEvent({ name: newEventName.trim() });
      setShowCreateModal(false);
      setNewEventName('');
      setRefreshKey(k => k + 1);
    } catch (e) {
      console.error(e);
      alert('Failed to create event');
    }
    setLoading(false);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this event?')) return;
    try {
      await deleteEvent(id);
      window.dispatchEvent(new Event('demo-data-changed'));
      setRefreshKey(k => k + 1);
    } catch (e) {
      alert('Failed to delete');
    }
  };

  return (
    <div className="event-list-page">
      <div className="page-header">
        <h1>Events</h1>
        <button className="btn btn-primary" onClick={() => setShowCreateModal(true)}>
          <Plus size={18} /> New Event
        </button>
      </div>

      <div className="search-bar">
        <Search size={18} className="search-icon" />
        <input
          type="text"
          placeholder="Search events..."
          className="search-input"
        />
      </div>

      <div className="events-grid" key={refreshKey}>
        {events.map(event => (
          <div key={event.id} className="event-card">
            <div className="event-card-header">
              <h3>{event.name}</h3>
              <div className="event-actions">
                <button className="icon-btn" onClick={() => { onSelect(event); navigate(`/event/${event.id}`); }}>
                  <Settings size={16} />
                </button>
                <button className="icon-btn" onClick={() => { onSelect(event); navigate(`/event/${event.id}/form/new`); }}>
                  <Plus size={16} />
                </button>
                <button className="icon-btn danger" onClick={() => handleDelete(event.id)}>
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
            <button
              className="btn btn-secondary event-open-btn"
              onClick={() => { onSelect(event); navigate(`/event/${event.id}`); }}
            >
              Open Event
            </button>
          </div>
        ))}

        {events.length === 0 && (
          <div className="empty-state">
            <p>No events yet. Create your first event to get started.</p>
          </div>
        )}
      </div>

      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Create New Event</h2>
            <input
              type="text"
              value={newEventName}
              onChange={e => setNewEventName(e.target.value)}
              placeholder="Event name"
              autoFocus
              onKeyDown={e => e.key === 'Enter' && handleCreate()}
            />
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowCreateModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleCreate} disabled={loading}>
                {loading ? 'Creating...' : 'Create Event'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
