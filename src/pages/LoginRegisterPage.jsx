import { useState } from 'react';
import AuthLayout from '../components/AuthLayout';
import Icon from '../components/Icon';
import { Banner, FormField, IconChip } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { loginAccount, registerAccount } from '../services/authService';
import { isEmail, sanitizeIntegerInput } from '../utils/format';

export default function LoginRegisterPage({ role, onBack }) {
  const vyapari = role.toLowerCase() === 'vyapari';
  const { setAuthenticated, enterDemoMode } = useAuth();
  const { toast } = useToast();

  const [tab, setTab] = useState('signin');
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState(null); // { tone, text, suggestDemo }

  // Sign-in state
  const [siEmail, setSiEmail] = useState('');
  const [siPassword, setSiPassword] = useState('');
  const [siErrors, setSiErrors] = useState({});

  // Register state
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [address, setAddress] = useState('');
  const [regErrors, setRegErrors] = useState({});

  const switchTab = (next) => {
    if (busy) return;
    setTab(next);
    setBanner(null);
  };

  const handleSignIn = async (e) => {
    e.preventDefault();
    setBanner(null);
    const em = siEmail.trim().toLowerCase();
    const nextErr = {};
    if (!em) nextErr.email = 'Enter your email address.';
    else if (!isEmail(em)) nextErr.email = "That doesn't look like a valid email.";
    if (!siPassword) nextErr.password = 'Enter your password.';
    setSiErrors(nextErr);
    if (Object.keys(nextErr).length) return;

    setBusy(true);
    const result = await loginAccount(em, siPassword, role);
    setBusy(false);

    if (result.user) {
      setAuthenticated(result.user, 'postgres', result.token);
      toast(`Signed in as ${result.user.name}.`, 'success');
    } else {
      setBanner({
        tone: 'danger',
        text: result.error || 'Something went wrong. Please try again.',
        suggestDemo: result.suggestDemo,
      });
      setSiPassword('');
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setBanner(null);
    const n = name.trim();
    const m = mobile.trim();
    const em = regEmail.trim().toLowerCase();
    const ad = address.trim();
    const nextErr = {};
    if (!n) nextErr.name = 'Required.';
    if (m.length !== 10) nextErr.mobile = 'Enter 10 digits.';
    if (!isEmail(em)) nextErr.email = 'Enter a valid email address.';
    if (regPassword.length < 6) nextErr.password = 'Use at least 6 characters.';
    if (regPassword !== confirm) nextErr.confirm = "Passwords don't match.";
    if (!ad) nextErr.address = 'Required.';
    setRegErrors(nextErr);
    if (Object.keys(nextErr).length) return;

    setBusy(true);
    const result = await registerAccount({
      email: em,
      password: regPassword,
      name: n,
      address: ad,
      mobile: m,
      role,
    });
    setBusy(false);

    if (!result.error) {
      setSiEmail(em);
      setTab('signin');
      setRegPassword('');
      setConfirm('');
      setBanner({
        tone: 'success',
        text: 'Account created. Sign in with your new password to continue.',
        suggestDemo: false,
      });
    } else {
      setBanner({
        tone: 'danger',
        text: result.error,
        suggestDemo: result.suggestDemo,
      });
    }
  };

  const startDemo = () => {
    enterDemoMode(role);
    toast(`Opened ${role} Demo Mode (local browser data).`, 'info');
  };

  return (
    <AuthLayout>
      <div className="stack-24">
        <div style={{ marginLeft: -10 }}>
          <button type="button" className="btn btn-ghost" onClick={onBack} disabled={busy}>
            <Icon name="arrowLeft" size={16} />
            Choose a different role
          </button>
        </div>

        <div className="stack-8" style={{ gap: 6 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <IconChip icon={vyapari ? 'leaf' : 'store'} tone={vyapari ? 'success' : 'info'} size={28} />
            <span className="overline">{role} portal</span>
          </div>
          <h1 className="h1">{tab === 'signin' ? 'Welcome back' : 'Create your account'}</h1>
          <p className="subtitle">
            {tab === 'signin'
              ? vyapari
                ? 'Sign in to manage your supply, inventory and orders.'
                : 'Sign in to browse produce and place orders.'
              : "It takes less than a minute. You'll use your email to sign in."}
          </p>
        </div>

        <div className="segmented" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'signin'}
            className={`segment ${tab === 'signin' ? 'selected' : ''}`}
            onClick={() => switchTab('signin')}
            disabled={busy}
          >
            Sign in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'register'}
            className={`segment ${tab === 'register' ? 'selected' : ''}`}
            onClick={() => switchTab('register')}
            disabled={busy}
          >
            Create account
          </button>
        </div>

        {banner && (
          <Banner tone={banner.tone}>
            <span>{banner.text}</span>
            {banner.suggestDemo && (
              <button
                type="button"
                className="btn btn-secondary"
                style={{ alignSelf: 'flex-start', padding: '6px 12px', fontSize: 12 }}
                onClick={startDemo}
              >
                Continue in {role} Demo Mode
              </button>
            )}
          </Banner>
        )}

        {tab === 'signin' ? (
          <form onSubmit={handleSignIn} className="stack-16" noValidate>
            <FormField label="Email" htmlFor="si-email" error={siErrors.email}>
              <input
                id="si-email"
                type="email"
                className={`input ${siErrors.email ? 'error' : ''}`}
                placeholder="you@example.com"
                value={siEmail}
                onChange={(e) => setSiEmail(e.target.value)}
                disabled={busy}
                autoFocus
              />
            </FormField>

            <FormField label="Password" htmlFor="si-password" error={siErrors.password}>
              <input
                id="si-password"
                type="password"
                className={`input ${siErrors.password ? 'error' : ''}`}
                placeholder="Your password"
                value={siPassword}
                onChange={(e) => setSiPassword(e.target.value)}
                disabled={busy}
              />
            </FormField>

            <button
              type="submit"
              className="btn btn-primary btn-lg btn-full"
              style={{ marginTop: 4 }}
              disabled={busy}
            >
              {busy ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="stack-16" noValidate>
            <div className="form-grid-2">
              <FormField label="Full name" htmlFor="reg-name" error={regErrors.name}>
                <input
                  id="reg-name"
                  type="text"
                  className={`input ${regErrors.name ? 'error' : ''}`}
                  placeholder="Full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={busy}
                  autoFocus
                />
              </FormField>

              <FormField label="Mobile" htmlFor="reg-mobile" error={regErrors.mobile}>
                <input
                  id="reg-mobile"
                  type="tel"
                  inputMode="numeric"
                  className={`input ${regErrors.mobile ? 'error' : ''}`}
                  placeholder="10-digit number"
                  value={mobile}
                  onChange={(e) => {
                    const clean = sanitizeIntegerInput(e.target.value, 10);
                    if (clean !== null) setMobile(clean);
                  }}
                  disabled={busy}
                />
              </FormField>

              <FormField
                label="Email"
                htmlFor="reg-email"
                error={regErrors.email}
                className="col-span-2"
              >
                <input
                  id="reg-email"
                  type="email"
                  className={`input ${regErrors.email ? 'error' : ''}`}
                  placeholder="you@example.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  disabled={busy}
                />
              </FormField>

              <FormField label="Password" htmlFor="reg-password" error={regErrors.password}>
                <input
                  id="reg-password"
                  type="password"
                  className={`input ${regErrors.password ? 'error' : ''}`}
                  placeholder="At least 6 characters"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  disabled={busy}
                />
              </FormField>

              <FormField label="Confirm password" htmlFor="reg-confirm" error={regErrors.confirm}>
                <input
                  id="reg-confirm"
                  type="password"
                  className={`input ${regErrors.confirm ? 'error' : ''}`}
                  placeholder="Repeat password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  disabled={busy}
                />
              </FormField>

              <FormField
                label="Address"
                htmlFor="reg-address"
                error={regErrors.address}
                className="col-span-2"
              >
                <input
                  id="reg-address"
                  type="text"
                  className={`input ${regErrors.address ? 'error' : ''}`}
                  placeholder={vyapari ? 'Shop / warehouse address' : 'Shop address'}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  disabled={busy}
                />
              </FormField>
            </div>

            <button type="submit" className="btn btn-primary btn-lg btn-full" disabled={busy}>
              {busy ? 'Creating account…' : 'Create account'}
            </button>
          </form>
        )}

        <div className="demo-box">
          <button
            type="button"
            className="btn btn-secondary btn-full"
            onClick={startDemo}
            disabled={busy}
          >
            <Icon name={vyapari ? 'leaf' : 'store'} size={15} />
            Explore in {role} Demo Mode
          </button>
        </div>
      </div>
    </AuthLayout>
  );
}
