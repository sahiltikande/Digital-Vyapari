import Icon from './Icon';
import { LogoMark } from './UI';

export default function AuthLayout({ children }) {
  return (
    <div className="auth-layout">
      <aside className="auth-hero">
        <div className="auth-hero-overlay" />
        <div className="auth-hero-content">
          <div className="brand-row">
            <LogoMark size={40} />
            <span className="hero-brand">Digital Vyapari</span>
          </div>

          <div className="hero-spacer" />

          <h1 className="hero-title">
            Your digital
            <br />
            business partner.
          </h1>
          <p className="hero-tagline">व्यापारी का डिजिटल साथी</p>

          <div className="hero-points">
            <div className="hero-point">
              <Icon name="leaf" size={20} />
              <span>Record farmer supply and print invoices in seconds</span>
            </div>
            <div className="hero-point">
              <Icon name="package" size={20} />
              <span>Live inventory with low-stock alerts</span>
            </div>
            <div className="hero-point">
              <Icon name="store" size={20} />
              <span>A marketplace for shopkeepers to order produce</span>
            </div>
          </div>

          <div className="hero-footer">Built for farmers, vyaparis and local shops</div>
        </div>
      </aside>

      <main className="auth-panel-scroll">
        <div className="auth-panel">{children}</div>
      </main>
    </div>
  );
}
