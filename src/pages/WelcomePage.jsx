import AuthLayout from '../components/AuthLayout';
import Icon from '../components/Icon';
import { IconChip } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { DEMO_ONLY } from '../utils/constants';

function RoleCard({ icon, tone, title, description, onClick }) {
  return (
    <button type="button" className="role-card" onClick={onClick}>
      <IconChip icon={icon} tone={tone} size={44} />
      <div className="role-card-text">
        <span className="h3">{title}</span>
        <span className="caption">{description}</span>
      </div>
      <span className="role-card-chevron">
        <Icon name="chevronRight" size={20} />
      </span>
    </button>
  );
}

export default function WelcomePage({ onPickRole }) {
  const { enterDemoMode } = useAuth();
  const { toast } = useToast();

  const handleDemo = (role) => {
    enterDemoMode(role);
    toast(`Opened ${role} Demo Mode (local browser data).`, 'info');
  };

  // Hosted static build (GitHub Pages) has no API: role cards open Demo Mode directly.
  const pick = (role) => (DEMO_ONLY ? handleDemo(role) : onPickRole(role));

  return (
    <AuthLayout>
      <div className="stack-28">
        <div className="stack-8" style={{ gap: 6 }}>
          <h1 className="h1">Welcome</h1>
          <p className="subtitle">How would you like to continue?</p>
        </div>

        <div className="stack-10" style={{ gap: 12 }}>
          <RoleCard
            icon="leaf"
            tone="success"
            title="I'm a Vyapari"
            description="Record farmer supply, manage inventory and track orders."
            onClick={() => pick('Vyapari')}
          />
          <RoleCard
            icon="store"
            tone="info"
            title="I'm a Shopkeeper"
            description="Browse fresh produce from farmers and place orders."
            onClick={() => pick('Shopkeeper')}
          />
        </div>

        <p className="caption">
          {DEMO_ONLY
            ? 'This is the hosted demo: sample data is stored only in your browser.'
            : 'You can sign in or create a new account on the next step.'}
        </p>

        {!DEMO_ONLY && (
        <div className="demo-box">
          <span className="caption">
            Want to explore without connecting PostgreSQL? Start in local demo mode:
          </span>
          <div className="demo-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => handleDemo('Vyapari')}
            >
              <Icon name="leaf" size={15} />
              Vyapari Demo
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => handleDemo('Shopkeeper')}
            >
              <Icon name="store" size={15} />
              Shopkeeper Demo
            </button>
          </div>
        </div>
        )}
      </div>
    </AuthLayout>
  );
}
