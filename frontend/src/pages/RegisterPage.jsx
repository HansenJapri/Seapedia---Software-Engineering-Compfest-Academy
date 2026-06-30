import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { api, ApiError } from '../lib/api.js';
import { dashboardPathForRole, ROLE_META } from '../lib/roles.js';
import Card from '../components/ui/Card.jsx';
import Input from '../components/ui/Input.jsx';
import Button from '../components/ui/Button.jsx';
import Alert from '../components/ui/Alert.jsx';
import { Logo, Check } from '../components/ui/Icons.jsx';
import { cn } from '../lib/cn.js';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [roleOptions, setRoleOptions] = useState([]);
  const [form, setForm] = useState({ username: '', email: '', fullName: '', password: '' });
  const [roles, setRoles] = useState([]);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get('/roles')
      .then((res) => setRoleOptions(res.data || []))
      .catch(() => setRoleOptions(['Pembeli', 'Penjual', 'Pengemudi']));
  }, []);

  function setField(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function toggleRole(role) {
    setRoles((prev) => (prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFieldErrors({});
    setFormError('');

    if (roles.length === 0) {
      setFieldErrors({ roles: 'Pilih minimal satu peran.' });
      return;
    }

    setSubmitting(true);
    try {
      const data = await register({ ...form, roles });
      if (data.needsRoleSelection) {
        navigate('/dashboard', { replace: true });
      } else {
        navigate(dashboardPathForRole(data.activeRole), { replace: true });
      }
    } catch (err) {
      if (err instanceof ApiError && err.errors?.length) {
        setFieldErrors(err.fieldErrors());
      } else {
        setFormError(err.message || 'Gagal mendaftar.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
      <Card className="p-6 sm:p-8">
        <Link to="/" className="mb-6 flex items-center gap-2 text-brand-700">
          <Logo className="h-8 w-8" />
          <span className="text-lg font-extrabold text-slate-900">
            SEA<span className="text-brand-600">PEDIA</span>
          </span>
        </Link>

        <h1 className="text-2xl font-bold text-slate-900">Buat akun</h1>
        <p className="mt-1 text-sm text-slate-500">
          Satu akun bisa memiliki beberapa peran sekaligus (kecuali Admin).
        </p>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit} noValidate>
          {formError && <Alert tone="error">{formError}</Alert>}

          <Input
            label="Nama lengkap"
            required
            value={form.fullName}
            onChange={(e) => setField('fullName', e.target.value)}
            error={fieldErrors.fullName}
            placeholder="cth. Rina Serbabisa"
          />
          <Input
            label="Username"
            required
            autoComplete="username"
            value={form.username}
            onChange={(e) => setField('username', e.target.value)}
            error={fieldErrors.username}
            hint="3–30 karakter: huruf, angka, titik, garis bawah."
            placeholder="cth. rina_s"
          />
          <Input
            label="Email"
            type="email"
            required
            autoComplete="email"
            value={form.email}
            onChange={(e) => setField('email', e.target.value)}
            error={fieldErrors.email}
            placeholder="cth. rina@email.com"
          />
          <Input
            label="Kata sandi"
            type="password"
            required
            autoComplete="new-password"
            value={form.password}
            onChange={(e) => setField('password', e.target.value)}
            error={fieldErrors.password}
            hint="Minimal 8 karakter."
            placeholder="••••••••"
          />

          <div>
            <span className="mb-1.5 block text-sm font-medium text-slate-700">
              Peran <span className="text-rose-600">*</span>
            </span>
            <div className="grid gap-2 sm:grid-cols-3">
              {roleOptions.map((role) => {
                const checked = roles.includes(role);
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => toggleRole(role)}
                    aria-pressed={checked}
                    className={cn(
                      'flex items-center justify-between rounded-lg border px-3.5 py-2.5 text-sm font-medium transition-colors',
                      checked
                        ? 'border-brand-500 bg-brand-50 text-brand-700'
                        : 'border-slate-300 text-slate-600 hover:border-slate-400',
                    )}
                  >
                    {role}
                    {checked && <Check className="h-4 w-4" />}
                  </button>
                );
              })}
            </div>
            {fieldErrors.roles && <p className="mt-1.5 text-sm text-rose-600">{fieldErrors.roles}</p>}
            {roles.length > 0 && (
              <p className="mt-2 text-xs text-slate-500">
                {roles.map((r) => ROLE_META[r]?.tagline).filter(Boolean).join(' ')}
              </p>
            )}
          </div>

          <Button type="submit" fullWidth loading={submitting} disabled={submitting}>
            {submitting ? 'Memproses…' : 'Daftar & masuk'}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Sudah punya akun?{' '}
          <Link to="/masuk" className="font-semibold text-brand-700 hover:underline">
            Masuk di sini
          </Link>
        </p>
      </Card>
    </div>
  );
}
