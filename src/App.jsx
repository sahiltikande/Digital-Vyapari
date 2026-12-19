import { useEffect, useState } from 'react';
import Icon from './components/Icon';
import Sidebar from './components/Sidebar';
import { LogoMark } from './components/UI';
import { useAuth } from './context/AuthContext';
import AboutUs from './pages/AboutUs';
import AnalyticsView from './pages/AnalyticsView';
import FarmerPage from './pages/FarmerPage';
import LoginRegisterPage from './pages/LoginRegisterPage';
import MaterialsView from './pages/MaterialsView';
import OrdersPage from './pages/OrdersPage';
import ShopkeeperHomePage from './pages/ShopkeeperHomePage';
import VyapariHome from './pages/VyapariHome';
import WelcomePage from './pages/WelcomePage';

const ROUTE_TITLES = {
  dashboard: 'Dashboard',
  'new-entry': 'New entry',
  inventory: 'Inventory',
  marketplace: 'Marketplace',
  orders: 'Orders',
  analytics: 'Analytics',
  about: 'About',
};

export default function App() {
  const { user, isVyapari } = useAuth();
  const [selectedRole, setSelectedRole] = useState(null);
  const [route, setRoute] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Reset to role landing page on sign in / role change
  useEffect(() => {
    if (user) {
      setRoute(isVyapari ? 'dashboard' : 'marketplace');
      setSelectedRole(null);
      setSidebarOpen(false);
    }
  }, [user, isVyapari]);

  // Every screen opens at the top. Without this the browser keeps the previous
  // screen's scroll position, so e.g. the dashboard opened half-way down on phones.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [user, selectedRole, route]);

  // Keep browser tab title in sync with Navigator.show()
  useEffect(() => {
    if (!user) {
      document.title = selectedRole
        ? `${selectedRole} sign in · Digital Vyapari`
        : 'Welcome · Digital Vyapari';
    } else {
      const label = ROUTE_TITLES[route] || 'Digital Vyapari';
      document.title = `${label} · Digital Vyapari`;
    }
  }, [user, selectedRole, route]);

  if (!user) {
    if (selectedRole) {
      return (
        <LoginRegisterPage
          role={selectedRole}
          onBack={() => setSelectedRole(null)}
        />
      );
    }
    return <WelcomePage onPickRole={setSelectedRole} />;
  }

  const renderPage = () => {
    switch (route) {
      case 'dashboard':
        return isVyapari ? <VyapariHome onNavigate={setRoute} /> : <ShopkeeperHomePage onNavigate={setRoute} />;
      case 'new-entry':
        return isVyapari ? <FarmerPage /> : <ShopkeeperHomePage onNavigate={setRoute} />;
      case 'inventory':
        return isVyapari ? <MaterialsView onNavigate={setRoute} /> : <ShopkeeperHomePage onNavigate={setRoute} />;
      case 'analytics':
        return isVyapari ? <AnalyticsView /> : <ShopkeeperHomePage onNavigate={setRoute} />;
      case 'marketplace':
        return <ShopkeeperHomePage onNavigate={setRoute} />;
      case 'orders':
        return <OrdersPage />;
      case 'about':
        return <AboutUs />;
      default:
        return isVyapari ? <VyapariHome onNavigate={setRoute} /> : <ShopkeeperHomePage onNavigate={setRoute} />;
    }
  };

  return (
    <div className="app-shell">
      <Sidebar
        activeRoute={route}
        onNavigate={setRoute}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="main-area">
        <header className="mobile-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <LogoMark size={30} />
            <span className="brand-name">Digital Vyapari</span>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            <Icon name="menu" size={20} />
          </button>
        </header>

        {renderPage()}
      </div>
    </div>
  );
}
