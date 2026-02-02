import { useState, useEffect } from 'react';
import { generateCalendarDays, months } from './utils';

function App() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [events, setEvents] = useState({}); // { "YYYY-MM-DD": [{ title, time }] }
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newEventTitle, setNewEventTitle] = useState("");

  // Load events from local storage on mount
  useEffect(() => {
    const savedEvents = localStorage.getItem('calendar_events');
    if (savedEvents) {
      setEvents(JSON.parse(savedEvents));
    }
  }, []);

  // Save events to local storage whenever they change
  useEffect(() => {
    localStorage.setItem('calendar_events', JSON.stringify(events));
  }, [events]);

  const days = generateCalendarDays(currentDate);

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const handleDateClick = (dateObj) => {
    setSelectedDate(dateObj.date);
    setIsModalOpen(true);
  };

  const addEvent = (e) => {
    e.preventDefault();
    if (!newEventTitle.trim() || !selectedDate) return;

    const dateKey = selectedDate.toISOString().split('T')[0];
    const newEvent = { id: Date.now(), title: newEventTitle };

    setEvents(prev => ({
      ...prev,
      [dateKey]: [...(prev[dateKey] || []), newEvent]
    }));

    setNewEventTitle("");
    setIsModalOpen(false);
  };

  const deleteEvent = (dateKey, eventId) => {
    setEvents(prev => {
      const updated = { ...prev };
      updated[dateKey] = updated[dateKey].filter(ev => ev.id !== eventId);
      if (updated[dateKey].length === 0) delete updated[dateKey];
      return updated;
    });
  };

  return (
    <div className="w-full max-w-4xl p-6 animate-fade-in" style={{ width: '100%', maxWidth: '1000px' }}>
      <div className="glass-panel" style={{ minHeight: '700px', display: 'flex', flexDirection: 'column' }}>

        {/* Header */}
        <header style={{
          padding: '2rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '1px solid var(--glass-border)'
        }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--accent-primary)', textTransform: 'uppercase', letterSpacing: '2px' }}>Calendar App</h2>
            <h1 style={{ margin: '0.5rem 0 0', fontSize: '2.5rem', fontWeight: 700 }}>
              {months[currentDate.getMonth()]} {currentDate.getFullYear()}
            </h1>
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button onClick={prevMonth} className="btn-icon" aria-label="Previous Month">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
            </button>
            <button onClick={() => setCurrentDate(new Date())} className="btn-icon" style={{ fontSize: '0.9rem', width: 'auto', padding: '0 1rem', borderRadius: '8px' }}>
              Today
            </button>
            <button onClick={nextMonth} className="btn-icon" aria-label="Next Month">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </button>
          </div>
        </header>

        {/* Calendar Grid */}
        <main style={{ flex: 1, padding: '2rem', display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gridTemplateRows: 'auto 1fr', gap: '1rem' }}>

          {/* Weekday Headers */}
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, index) => (
            <div key={day} style={{
              textAlign: 'center',
              color: index === 0 ? '#ef4444' : 'var(--text-muted)',
              fontWeight: 600,
              fontSize: '0.9rem',
              paddingBottom: '1rem'
            }}>
              {day}
            </div>
          ))}

          {/* Days */}
          {days.map((dayObj, index) => {
            const dateKey = dayObj.date.toISOString().split('T')[0];
            const dayEvents = events[dateKey] || [];

            return (
              <div
                key={index}
                onClick={() => handleDateClick(dayObj)}
                className="day-cell"
                style={{
                  minHeight: '100px',
                  padding: '1rem',
                  borderRadius: '16px',
                  background: dayObj.isToday ? 'var(--accent-glow)' : dayObj.type === 'current' ? 'var(--glass-highlight)' : 'transparent',
                  opacity: dayObj.type === 'current' ? 1 : 0.4,
                  border: dayObj.isToday ? '1px solid var(--accent-primary)' : '1px solid transparent',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px'
                }}
                onMouseEnter={(e) => {
                  if (dayObj.type === 'current') {
                    // Start hover effect (handled by CSS ideally but inline for now)
                    e.currentTarget.style.background = dayObj.isToday ? 'var(--accent-glow)' : 'rgba(255,255,255,0.1)';
                    e.currentTarget.style.transform = 'translateY(-2px)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (dayObj.type === 'current') {
                    e.currentTarget.style.background = dayObj.isToday ? 'var(--accent-glow)' : 'var(--glass-highlight)';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }
                }}
              >
                <div style={{ fontWeight: 600, marginBottom: '4px' }}>{dayObj.day}</div>

                {/* Event Dots/List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', overflow: 'hidden' }}>
                  {dayEvents.map((ev, i) => (
                    <div key={i} style={{
                      fontSize: '0.7rem',
                      background: 'var(--accent-primary)',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}>
                      {ev.title}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </main>
      </div>

      {/* Add Event Modal */}
      {isModalOpen && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(5px)',
          display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100
        }} onClick={() => setIsModalOpen(false)}>
          <div className="glass-panel" style={{ width: '400px', padding: '2rem', background: '#1e293b' }} onClick={e => e.stopPropagation()}>
            <h3 style={{ marginTop: 0 }}>Add Event</h3>
            <p style={{ color: 'var(--text-muted)' }}>{selectedDate?.toDateString()}</p>

            {/* List existing events here to delete */}
            {selectedDate && events[selectedDate.toISOString().split('T')[0]]?.length > 0 && (
              <ul style={{ paddingLeft: '1rem', margin: '1rem 0', color: 'var(--text-muted)' }}>
                {events[selectedDate.toISOString().split('T')[0]].map(ev => (
                  <li key={ev.id} style={{ marginBottom: '0.5rem', display: 'flex', justifyContent: 'space-between' }}>
                    <span>{ev.title}</span>
                    <button onClick={() => deleteEvent(selectedDate.toISOString().split('T')[0], ev.id)} style={{ color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer' }}>×</button>
                  </li>
                ))}
              </ul>
            )}

            <form onSubmit={addEvent} style={{ marginTop: '1.5rem' }}>
              <input
                autoFocus
                type="text"
                placeholder="Event name..."
                value={newEventTitle}
                onChange={e => setNewEventTitle(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '12px',
                  border: '1px solid var(--glass-border)',
                  background: 'rgba(255,255,255,0.05)',
                  color: 'white',
                  marginBottom: '1rem',
                  outline: 'none'
                }}
              />
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '0.5rem' }}>Cancel</button>
                <button type="submit" className="btn-primary">Save Event</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
