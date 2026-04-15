import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { truncateAddress } from '../utils/constants';
import { Compass, LayoutDashboard, Bookmark, Wallet, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';

const NAV_LINKS = [
  { to: '/app/explore',   label: 'Explore',    icon: Compass },
  { to: '/app/dashboard', label: 'Dashboard',  icon: LayoutDashboard },
  { to: '/app/watchlist', label: 'Watchlist',   icon: Bookmark },
];

export default function Navbar({ account, isConnected, onConnect, onDisconnect }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    onDisconnect?.();
    navigate('/');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-bg-primary/90 backdrop-blur-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* ── Logo ──────────────────────────────────────────── */}
        <NavLink to="/app/explore" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-purple-400 flex items-center justify-center text-xs font-bold text-white">
            CC
          </div>
          <span className="text-lg font-bold text-text-primary tracking-tight">
            Creator Coin
          </span>
        </NavLink>

        {/* ── Desktop Nav Links ─────────────────────────────── */}
        <div className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200 flex items-center gap-2
                ${isActive
                  ? 'text-white bg-white/10'
                  : 'text-text-secondary hover:text-white hover:bg-white/5'
                }`
              }
            >
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </div>

        {/* ── Right side ───────────────────────────────────── */}
        <div className="hidden md:flex items-center gap-3">
          {/* Wallet */}
          {isConnected ? (
            <button
              onClick={onDisconnect}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm
                         bg-white/5 border border-border text-text-secondary
                         hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            >
              <Wallet size={14} />
              {truncateAddress(account)}
            </button>
          ) : (
            <button
              onClick={onConnect}
              className="flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-medium
                         bg-accent text-white hover:bg-accent-light transition-colors cursor-pointer"
            >
              <Wallet size={14} />
              Connect
            </button>
          )}

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="p-2 rounded-lg text-text-secondary hover:text-white
                       hover:bg-white/5 transition-colors cursor-pointer"
            aria-label="Logout"
          >
            <LogOut size={18} />
          </button>
        </div>

        {/* ── Mobile hamburger ─────────────────────────────── */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 text-text-secondary hover:text-white cursor-pointer"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* ── Mobile menu ────────────────────────────────────── */}
      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-bg-primary px-4 py-4 space-y-2">
          {NAV_LINKS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors
                ${isActive ? 'text-white bg-white/10' : 'text-text-secondary hover:text-white'}`
              }
            >
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
          <div className="border-t border-border pt-3 mt-3 space-y-2">
            {isConnected ? (
              <div className="flex items-center gap-2 px-4 py-2 text-sm text-text-secondary">
                <Wallet size={14} />
                {truncateAddress(account)}
              </div>
            ) : (
              <button
                onClick={() => { onConnect?.(); setMobileOpen(false); }}
                className="w-full flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium
                           bg-accent text-white cursor-pointer"
              >
                <Wallet size={14} />
                Connect Wallet
              </button>
            )}
            <button
              onClick={() => { handleLogout(); setMobileOpen(false); }}
              className="w-full flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm text-red-400
                         hover:bg-white/5 transition-colors cursor-pointer"
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
