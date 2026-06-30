import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { ApiError } from '../lib/api.js';
import { dashboardPathForRole } from '../lib/roles.js';
import Card from '../components/ui/Card.jsx';
import Input from '../components/ui/Input.jsx';
import Button from '../components/ui/Button.jsx';
import Alert from '../components/ui/Alert.jsx';
import { Logo } from '../components/ui/Icons.jsx';

const DEMO_ACCOUNTS = [
  { username: 'multirole', password: 'Multirole123!', label: 'Multi-peran' },
  { username: 'pembeli', password: 'Pembeli123!', label: 'Pembeli' },
  { username: 'penjual', password: 'Penjual123!', label: 'Penjual' },
  { username: 'pengemudi', password: 'Pengemudi123!', label: 'Pengemudi' },
  { username: 'admin', password: 'Admin123!', label: 'Admin' },
];

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname;

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setFieldErrors({});
    setFormError('');
    setSubmitting(true);
    try {
      const data = await login(username, password);
      // Multi-peran tanpa peran aktif -> modal pemilihan peran muncul di /dashboard.
      if (data.needsRoleSelection) {
        navigate('/dashboard', { replace: true });
      } else if (data.activeRole && data.activeRole !== 'Admin') {
        navigate(from || dashboardPathForRole(data.activeRole), { replace: true });
      } else {
        navigate(from || '/dashboard', { replace: true });
      }
    } catch (err) {
      if (err instanceof ApiError && err.errors?.length) {
        setFieldErrors(err.fieldErrors());
      } else {
        setFormError(err.message || 'Gagal masuk.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemo(acc) {
    setUsername(acc.username);
    setPassword(acc.password);
    setFormError('');
    setFieldErrors({});
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_1fr]">
      <div className="order-2 lg:order-1">
        <Card className="p-6 sm:p-8">
          <Link to="/" className="mb-6 flex items-center gap-2 text-brand-700">
            <Logo className="h-8 w-8" />
            <span className="text-lg font-extrabold text-slate-900">
              SEA<span className="text-brand-600">PEDIA</span>
            </span>
          </Link>

          <h1 className="text-2xl font-bold text-slate-900">Masuk</h1>
          <p className="mt-1 text-sm text-slate-500">Selamat datang kembali. Silakan masuk ke akun Anda.</p>

          <form className="mt-6 space-y-4" onSubmit={handleSubmit} noValidate>
            {formError && <Alert tone="error">{formError}</Alert>}
            <Input
              label="Username"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              error={fieldErrors.username}
              placeholder="cth. multirole"
            />
            <Input
              label="Kata sandi"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={fieldErrors.password}
              placeholder="••••••••"
            />
            <Button type="submit" fullWidth loading={submitting} disabled={submitting}>
              {submitting ? 'Memproses…' : 'Masuk'}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Belum punya akun?{' '}
            <Link to="/daftar" className="font-semibold text-brand-700 hover:underline">
              Daftar di sini
            </Link>
          </p>
        </Card>
      </div>

      {/* Akun demo */}
      <div className="order-1 lg:order-2">
        <Card className="h-full bg-gradient-to-br from-brand-50 to-white p-6 sm:p-8">
          <h2 className="text-lg font-bold text-slate-900">Akun demo</h2>
          <p className="mt-1 text-sm text-slate-500">
            Klik untuk mengisi otomatis. Akun <strong>multirole</strong> mendemonstrasikan modal
            pemilihan peran aktif.
          </p>
          <div className="mt-4 space-y-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.username}
                type="button"
                onClick={() => fillDemo(acc)}
                className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-left text-sm transition-colors hover:border-brand-400 hover:bg-brand-50"
              >
                <span>
                  <span className="font-semibold text-slate-900">{acc.username}</span>
                  <span className="ml-2 text-slate-400">{acc.password}</span>
                </span>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                  {acc.label}
                </span>
              </button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
