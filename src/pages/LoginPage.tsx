import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { Stethoscope } from 'lucide-react';
import { useAuth } from '@/store/auth';
import { useSettings } from '@/hooks/useData';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Field } from '@/components/ui/Field';

export function LoginPage() {
  const settings = useSettings();
  const authed = useAuth((s) => s.authed);
  const login = useAuth((s) => s.login);
  const navigate = useNavigate();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('clinic123');
  const [error, setError] = useState<string | null>(null);

  if (authed) return <Navigate to="/app" replace />;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (login(username, password)) {
      navigate('/app');
    } else {
      setError('Invalid username or password.');
    }
  }

  return (
    <div className="w-full h-screen bg-bg flex flex-col md:flex-row">
      <div
        className="md:w-[44%] p-8 md:p-12 flex flex-col text-white relative overflow-hidden"
        style={{
          background:
            'linear-gradient(160deg, var(--c-primary) 0%, var(--c-primary-dark) 100%)',
        }}
      >
        <div
          className="absolute rounded-full bg-white/5 pointer-events-none"
          style={{ right: -100, bottom: -120, width: 360, height: 360 }}
        />
        <div
          className="absolute rounded-full bg-white/5 pointer-events-none"
          style={{ left: -80, top: -80, width: 240, height: 240 }}
        />
        <div className="flex items-center gap-3 relative">
          <div className="w-10 h-10 rounded-[11px] bg-white/20 backdrop-blur flex items-center justify-center">
            <Stethoscope size={22} />
          </div>
          <span className="text-[15px] font-bold tracking-tight">{settings.clinic_name}</span>
        </div>

        <div className="flex-1 flex flex-col justify-center relative py-12 md:py-0">
          <div className="text-3xl md:text-[32px] font-bold leading-tight tracking-tight">
            Today's schedule,
            <br />
            book in 30 seconds.
          </div>
          <div className="text-sm opacity-85 mt-4 max-w-sm leading-relaxed">
            Patient records, appointments and consultation notes — works offline, syncs when you're
            back online.
          </div>
        </div>

        <div className="relative text-[11.5px] opacity-70 font-mono">v0.1 · phase 1 prototype</div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8">
        <form onSubmit={submit} className="w-[340px] max-w-full">
          <div className="text-[22px] font-bold text-ink tracking-tight">Sign in</div>
          <div className="text-[13.5px] text-ink-2 mt-1.5">
            One login, used by Dr. {settings.doctor_name} and reception.
          </div>

          <div className="mt-7 flex flex-col gap-3.5">
            <Field label="Username">
              <Input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoFocus
              />
            </Field>
            <Field label="Password" hint="Forgot it? Reset via Settings → Account">
              <Input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type="password"
              />
            </Field>
            {error && <div className="text-[12px] text-danger">{error}</div>}
            <Button type="submit" variant="primary" size="lg" className="mt-1.5 w-full">
              Sign in
            </Button>
          </div>

          <div className="mt-4 px-3 py-2.5 bg-bg border border-border rounded-lg text-[11.5px] text-ink-3 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-success" />
            Demo creds prefilled · click sign in to continue.
          </div>
        </form>
      </div>
    </div>
  );
}
