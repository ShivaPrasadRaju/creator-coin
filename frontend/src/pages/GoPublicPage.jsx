import { useState } from 'react';
import { apiFetch } from '../utils/api';
import { Video, Camera, CheckCircle } from 'lucide-react';

export default function GoPublicPage() {
  const [step, setStep] = useState(1);
  const [platform, setPlatform] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await apiFetch('/gopublic', {
        method: 'POST',
        body: { platform, username, email },
      });
      setSuccess(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-md mx-auto text-center py-20">
        <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-4">
          <CheckCircle size={32} className="text-success" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">You're Listed!</h2>
        <p className="text-text-secondary mb-6">
          Your creator profile has been submitted. Investors can now discover and invest in your coin.
        </p>
        <button
          onClick={() => { setSuccess(false); setStep(1); setPlatform(''); setUsername(''); setEmail(''); }}
          className="px-5 py-2 rounded-lg text-sm font-medium bg-white/5 border border-border
                     text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          Submit Another
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto">
      <h1 className="text-2xl font-bold text-white mb-1">Go Public</h1>
      <p className="text-sm text-text-secondary mb-8">List yourself as a creator and let investors support you</p>

      <form onSubmit={handleSubmit}>
        {error && (
          <div className="bg-danger/10 border border-danger/20 text-danger text-sm rounded-lg px-4 py-2.5 mb-4">
            {error}
          </div>
        )}

        {/* Step 1: Select Platform */}
        <div className={`mb-6 ${step > 1 ? 'opacity-50 pointer-events-none' : ''}`}>
          <p className="text-sm font-medium text-white mb-3">1. Select Platform</p>
          <div className="grid grid-cols-2 gap-3">
            {[
              { value: 'youtube', label: 'YouTube', icon: Video, color: 'text-red-400' },
              { value: 'instagram', label: 'Instagram', icon: Camera, color: 'text-pink-400' },
            ].map(({ value, label, icon: Icon, color }) => (
              <button
                key={value}
                type="button"
                onClick={() => { setPlatform(value); if (step === 1) setStep(2); }}
                className={`flex items-center gap-3 p-4 rounded-xl border transition-all cursor-pointer
                  ${platform === value
                    ? 'border-accent bg-accent/10'
                    : 'border-border bg-bg-card hover:border-white/20'
                  }`}
              >
                <Icon size={20} className={color} />
                <span className="text-sm font-medium text-white">{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Step 2: Username */}
        <div className={`mb-6 ${step < 2 ? 'opacity-30 pointer-events-none' : step > 2 ? 'opacity-50 pointer-events-none' : ''}`}>
          <p className="text-sm font-medium text-white mb-3">2. Enter Username</p>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder={`Your ${platform || 'social'} username`}
            className="w-full px-4 py-2.5 rounded-lg bg-bg-card border border-border text-white
                       placeholder-text-secondary/40 focus:outline-none focus:border-accent
                       transition-colors text-sm"
            onBlur={() => { if (username.trim() && step === 2) setStep(3); }}
          />
        </div>

        {/* Step 3: Email */}
        <div className={`mb-6 ${step < 3 ? 'opacity-30 pointer-events-none' : ''}`}>
          <p className="text-sm font-medium text-white mb-3">3. Verification Email</p>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
            className="w-full px-4 py-2.5 rounded-lg bg-bg-card border border-border text-white
                       placeholder-text-secondary/40 focus:outline-none focus:border-accent
                       transition-colors text-sm"
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading || !platform || !username.trim() || !email.trim()}
          className="w-full py-2.5 rounded-lg text-sm font-semibold bg-accent text-white
                     hover:bg-accent-light disabled:opacity-40 disabled:cursor-not-allowed
                     transition-colors cursor-pointer"
        >
          {loading ? 'Submitting…' : 'Go Public'}
        </button>
      </form>
    </div>
  );
}
