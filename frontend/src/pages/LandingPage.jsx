import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowRight, Coins, BarChart3, Zap } from 'lucide-react';

const FEATURES = [
  {
    icon: Coins,
    title: 'Invest in Creators',
    description: 'Buy creator coins and support your favourite content creators. Early supporters get the best returns.',
  },
  {
    icon: BarChart3,
    title: 'Real-Time Trading',
    description: 'Track live prices and trade creator coins on the blockchain. All transactions are transparent and secure.',
  },
  {
    icon: Zap,
    title: 'Track Performance',
    description: 'Monitor your portfolio, view price charts, and analyze trends to make smarter investment decisions.',
  },
];

const STEPS = [
  { step: '01', title: 'Create Account', desc: 'Sign up with your email and set up your profile in seconds.' },
  { step: '02', title: 'Connect Wallet', desc: 'Link your MetaMask wallet to start trading on the blockchain.' },
  { step: '03', title: 'Start Investing', desc: 'Browse creators, buy their coins, and grow your portfolio.' },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-bg-primary">
      {/* ── Top Bar ────────────────────────────────────────── */}
      <header className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-purple-400 flex items-center justify-center text-xs font-bold text-white">
            CC
          </div>
          <span className="text-lg font-bold text-white tracking-tight">Creator Coin</span>
        </div>
        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <Link
              to="/app/explore"
              className="px-5 py-2 rounded-lg text-sm font-medium bg-accent text-white hover:bg-accent-light transition-colors"
            >
              Open App
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2 rounded-lg text-sm font-medium text-text-secondary hover:text-white transition-colors"
              >
                Log in
              </Link>
              <Link
                to="/signup"
                className="px-5 py-2 rounded-lg text-sm font-medium bg-accent text-white hover:bg-accent-light transition-colors"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </header>

      {/* ── Hero ───────────────────────────────────────────── */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 pt-20 sm:pt-32 pb-16 sm:pb-24 text-center">
        <h1 className="text-5xl sm:text-7xl lg:text-8xl font-extrabold text-white leading-[1.05] tracking-tight mb-6">
          The Future of{' '}
          <span className="bg-gradient-to-r from-accent via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Creator Economy
          </span>
        </h1>
        <p className="text-lg sm:text-xl text-text-secondary max-w-2xl mx-auto leading-relaxed mb-10">
          Buy, trade, and track creator coins on the blockchain.
          Support creators you believe in and earn as they grow.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/signup"
            id="btn-get-started"
            className="px-8 py-3.5 rounded-xl text-base font-semibold bg-accent text-white
                       hover:bg-accent-light transition-colors flex items-center gap-2"
          >
            Get Started <ArrowRight size={18} />
          </Link>
          <a
            href="#how-it-works"
            className="px-8 py-3.5 rounded-xl text-base font-medium border border-border text-text-secondary
                       hover:text-white hover:border-white/30 transition-colors"
          >
            Learn More
          </a>
        </div>
      </section>

      {/* ── Stats Bar ──────────────────────────────────────── */}
      <section className="border-y border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-3 gap-4 text-center">
          {[
            { value: '1,000+', label: 'Creators' },
            { value: '$2M+',   label: 'Volume' },
            { value: '5,000+', label: 'Investors' },
          ].map(({ value, label }) => (
            <div key={label}>
              <p className="text-2xl sm:text-3xl font-bold text-white">{value}</p>
              <p className="text-sm text-text-secondary mt-1">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ───────────────────────────────────────── */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-20 sm:py-28">
        <h2 className="text-3xl sm:text-4xl font-bold text-white text-center mb-4">
          A new way to invest in talent
        </h2>
        <p className="text-text-secondary text-center max-w-xl mx-auto mb-14">
          Creator Coin lets you invest directly in content creators using blockchain technology.
        </p>
        <div className="grid md:grid-cols-3 gap-6">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="bg-bg-card border border-border rounded-xl p-6 hover:border-white/20
                         transition-colors duration-300"
            >
              <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center text-accent mb-4">
                <Icon size={20} />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
              <p className="text-sm text-text-secondary leading-relaxed">{description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── How It Works ───────────────────────────────────── */}
      <section id="how-it-works" className="max-w-4xl mx-auto px-4 sm:px-6 py-20 sm:py-28">
        <h2 className="text-3xl sm:text-4xl font-bold text-white text-center mb-14">
          How it works
        </h2>
        <div className="grid md:grid-cols-3 gap-8">
          {STEPS.map(({ step, title, desc }) => (
            <div key={step} className="text-center">
              <p className="text-4xl font-bold text-accent/30 mb-3">{step}</p>
              <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
              <p className="text-sm text-text-secondary leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Final CTA ──────────────────────────────────────── */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-20 sm:py-28 text-center">
        <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
          Ready to start?
        </h2>
        <p className="text-text-secondary mb-8">
          Join thousands of investors supporting the creators they love.
        </p>
        <Link
          to="/signup"
          className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl text-base font-semibold
                     bg-accent text-white hover:bg-accent-light transition-colors"
        >
          Create Free Account <ArrowRight size={18} />
        </Link>
      </section>

      {/* ── Footer ─────────────────────────────────────────── */}
      <footer className="border-t border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-accent to-purple-400 flex items-center justify-center text-[10px] font-bold text-white">
              CC
            </div>
            <span className="text-sm text-text-secondary">Creator Coin</span>
          </div>
          <p className="text-xs text-text-secondary">
            Built on Ethereum · © {new Date().getFullYear()} Creator Coin
          </p>
        </div>
      </footer>
    </div>
  );
}
