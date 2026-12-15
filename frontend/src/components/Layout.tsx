import { ReactNode, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ChevronLeft, ChevronRight } from 'lucide-react';
import './Layout.css';

interface LayoutProps {
  children: ReactNode;
  currentEvent: {id: number, name: string} | null;
  setCurrentEvent: (event: {id: number, name: string} | null) => void;
  events: Array<{id: number, name: string}>;
}

export function Layout({ children, currentEvent, setCurrentEvent, events }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/event/') &&
    !location.pathname.includes('/register') &&
    !location.pathname.includes('/summary');

  return (
    <div className="layout">
      <aside className={`sidebar ${sidebarOpen ? 'open' : 'collapsed'} ${!isAdmin ? 'hidden' : ''}`}>
        <div className="sidebar-header">
          <h2>EventFlow</h2>
          <button
            className="sidebar-toggle"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          >
            {sidebarOpen ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
          </button>
        </div>

        <nav className="sidebar-nav">
          <Link to="/" className="nav-item" onClick={() => setCurrentEvent(null)}>
            <span>Dashboard</span>
          </Link>

          {currentEvent && (
            <>
              <div className="nav-divider">{currentEvent.name}</div>
              <Link to={`/event/${currentEvent.id}`} className="nav-item">
                <span>Overview</span>
              </Link>
              <Link to={`/event/${currentEvent.id}/form/new`} className="nav-item">
                <span>+ New Form</span>
              </Link>
              <Link to={`/event/${currentEvent.id}/emails`} className="nav-item">
                <span>Email Templates</span>
              </Link>
              <Link to={`/event/${currentEvent.id}/docs`} className="nav-item">
                <span>Documents</span>
              </Link>
            </>
          )}
        </nav>

        <div className="sidebar-footer">
          <Link to="/" className="nav-item" onClick={() => setCurrentEvent(null)}>
            <span>← All Events</span>
          </Link>
        </div>
      </aside>

      <div className="main-content">
        <header className="top-bar">
          {isAdmin && (
            <button
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={24} />
            </button>
          )}
          <div className="top-bar-title">
            {currentEvent ? (
              <Link to={`/event/${currentEvent.id}`} style={{textDecoration: 'none', color: 'inherit'}}>
                {currentEvent.name}
              </Link>
            ) : (
              'Events Dashboard'
            )}
          </div>
        </header>

        <main className="page-content">
          {children}
        </main>
      </div>

      {sidebarOpen && !isAdmin && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
      )}
    </div>
  );
}