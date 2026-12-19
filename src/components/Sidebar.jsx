import Icon from './Icon';
import { Avatar, LogoMark } from './UI';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const VYAPARI_ROUTES = [
  { id: 'dashboard', title: 'Dashboard', icon: 'home' },
  { id: 'new-entry', title: 'New entry', icon: 'plus' },
  { id: 'inventory', title: 'Inventory', icon: 'package' },
  { id: 'orders', title: 'Orders', icon: 'clipboard' },
  { id: 'analytics', title: 'Analytics', icon: 'chart' },
  { id: 'about', title: 'About', icon: 'info' },
];

const SHOPKEEPER_ROUTES = [
  { id: 'marketplace', title: 'Marketplace', icon: 'store' },
  { id: 'orders', title: 'Orders', icon: 'clipboard' },
  { id: 'about', title: 'About', icon: 'info' },
];

export default function Sidebar({ activeRoute, onNavigate, isOpen, onClose }) {
  const { user, mode, isVyapari, darkMode, toggleDarkMode, signOut } = useAuth();
  const { toast } = useToast();

  const routes = isVyapari ? VYAPARI_ROUTES : SHOPKEEPER_ROUTES;

  const handleSelect = (id) => {
    onNavigate(id);
    onClose?.();
  };

  const handleLogout = async () => {
    await signOut();
    onClose?.();
    toast('You have been signed out.', 'info');
  };

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <LogoMark size={36} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 1, minWidth: 0 }}>
            <span className="brand-name truncate">Digital Vyapari</span>
            <span className="caption truncate">
              {isVyapari ? 'Vyapari workspace' : 'Shopkeeper workspace'}
            </span>
          </div>
        </div>

        <div className="nav-section">MENU</div>
        {routes.map((route) => (
          <button
            key={route.id}
            type="button"
            className={`nav-item ${activeRoute === route.id ? 'active' : ''}`}
            onClick={() => handleSelect(route.id)}
          >
            <Icon name={route.icon} size={18} />
            <span>{route.title}</span>
          </button>
        ))}

        <div className="sidebar-spacer" />

        <span className={`mode-pill ${mode === 'demo' ? 'demo' : 'firebase'}`}>
          <Icon name={mode === 'demo' ? 'info' : 'shield'} size={12} />
          {mode === 'demo' ? 'Demo mode (local)' : 'PostgreSQL connected'}
        </span>

        <button type="button" className="nav-item" onClick={toggleDarkMode}>
          <Icon name={darkMode ? 'sun' : 'moon'} size={18} />
          <span>{darkMode ? 'Light mode' : 'Dark mode'}</span>
        </button>

        <hr className="divider" style={{ margin: '6px 0 0' }} />

        <div className="user-card">
          <Avatar name={user?.name} size={36} />
          <div className="user-info">
            <span className="row-title truncate">{user?.name || 'User'}</span>
            <span className="caption truncate">{user?.email || ''}</span>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={handleLogout}
            title="Sign out"
            aria-label="Sign out"
          >
            <Icon name="logout" size={18} />
          </button>
        </div>
      </aside>
    </>
  );
}
