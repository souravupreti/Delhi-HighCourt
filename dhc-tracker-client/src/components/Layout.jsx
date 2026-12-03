import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import {
  KeyRound,
  X,
  User,
  Mail,
  Building2,
  ShieldCheck,
} from 'lucide-react';
import CardNav from './CardNav';
import Ribbons from './Ribbons';
import BorderGlow from './BorderGlow';

const dhcLogo =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23f59e0b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z'/%3E%3Cpath d='m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z'/%3E%3Cpath d='M7 21h10'/%3E%3Cpath d='M12 3v18'/%3E%3Cpath d='M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2'/%3E%3C/svg%3E";

// Bridges CardNav's `href` prop to React Router's `to` prop (no page reloads)
const RouterLink = ({ href, ...props }) => <Link to={href} {...props} />;

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [updatingPassword, setUpdatingPassword] = useState(false);
  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  useEffect(() => {
    if (!showPasswordModal && !showProfileModal) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (showPasswordModal && !updatingPassword) {
          setShowPasswordModal(false);
        } else if (showProfileModal) {
          setShowProfileModal(false);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showPasswordModal, showProfileModal, updatingPassword]);

  const openProfileModal = () => {
    setShowProfileModal(true);
  };

  const openPasswordModal = () => {
    setShowProfileModal(false);
    setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    setShowPasswordModal(true);
  };

  const closePasswordModal = () => {
    if (!updatingPassword) setShowPasswordModal(false);
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    const { currentPassword, newPassword, confirmPassword } = pwForm;

    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error('Please fill in all fields');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('New password must be at least 6 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    if (currentPassword === newPassword) {
      toast.error('New password must be different from current password');
      return;
    }

    setUpdatingPassword(true);
    try {
      await api.put('/auth/reset-password', {
        currentPassword,
        newPassword,
        confirmPassword,
      });
      toast.success('Password updated successfully');
      setShowPasswordModal(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update password');
    } finally {
      setUpdatingPassword(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/welcome');
  };

  const items = [
    {
      label: 'Workspace',
      description: 'Overview of court operations and daily tasks.',
      links: [
        { label: 'Dashboard', href: '/' },
        { label: 'Tasks', href: '/tasks' },
      ],
    },
    {
      label: 'Attendance',
      description: 'Record work hours and review attendance logs.',
      links: [
        { label: 'Daily Logs', href: '/logs' },
        { label: 'Log Today’s Work', href: '/logs?log=true' },
      ],
    },
    ...(user?.role === 'admin'
      ? [
        {
          label: 'Directory',
          description: 'Manage court staff, interns, and roles.',
          links: [{ label: 'Employees', href: '/users' }],
        },
      ]
      : []),
    {
      label: user?.name || 'Account',
      description: `${user?.department || 'Delhi High Court'} • ${user?.role?.toUpperCase()}`,
      links: [
        { label: 'My Profile', onClick: openProfileModal },
        { label: 'Change Password', onClick: openPasswordModal },
        { label: 'Sign Out', onClick: handleLogout },
      ],
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-zinc-950 text-zinc-100 relative overflow-x-hidden">
      {/* Full-Page Interactive Ribbons Background */}
      <div className="fixed inset-0 z-0 opacity-65 pointer-events-none">
        <Ribbons
          colors={['#3847ff', '#7c84ff', '#c7cbff']}
          thickness={30}
          length={1.4}
          shape="lens"
          spread={18}
          stiffness={0.5}
          bounce={0.5}
          wave={0}
          softness={0}
          opacity={1}
          fade={false}
        />
      </div>

      {/* Matching Indigo Ambient Background Glows */}
      <div className="pointer-events-none fixed top-0 left-1/4 w-[28rem] h-[28rem] bg-[#3847ff]/10 rounded-full blur-[140px] -z-0" />
      <div className="pointer-events-none fixed bottom-0 right-1/4 w-[28rem] h-[28rem] bg-[#7c84ff]/10 rounded-full blur-[140px] -z-0" />

      {/* Original CardNav Top Bar */}
      <div className="relative z-40 pt-4 px-4">
        <CardNav
          logo={dhcLogo}
          logoAlt="Delhi High Court"
          logoHref="/"
          items={items}
          cta={{ label: '+ Log Work', href: '/logs?log=true' }}
          linkComponent={RouterLink}
          cardEffect="rise"
          openOn="click"
          surface="glass"
          stagger={0.12}
          bounce={0.2}
          menuLabel
          speed={1}
          cardHeight={176}
          maxWidth={860}
          intro
        />
      </div>

      {/* Main Page Content */}
      <main className="flex-1 px-6 md:px-8 pb-12 pt-8 max-w-7xl w-full mx-auto relative z-10">
        <Outlet />
      </main>

      {/* Subtle Footer matching Landing & Login */}
      <footer className="relative z-10 border-t border-zinc-900/80 py-5 px-6 text-center text-xs text-zinc-600">
        Delhi High Court • Internal Work &amp; Attendance Registry • Authorized
        Staff Only
      </footer>

      {/* My Profile Modal rendered via Portal on document.body */}
      {createPortal(
        <AnimatePresence>
          {showProfileModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowProfileModal(false)}
              className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-[9999]"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 12 }}
                transition={{ duration: 0.2 }}
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-md"
              >
                <button
                  type="button"
                  onClick={() => setShowProfileModal(false)}
                  aria-label="Close profile modal"
                  className="absolute -top-12 right-0 z-50 p-2 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-300 hover:text-white hover:bg-zinc-800 transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>

                <BorderGlow
                  edgeSensitivity={30}
                  glowColor="235 85 70"
                  backgroundColor="#121216"
                  borderRadius={24}
                  glowRadius={36}
                  glowIntensity={0.85}
                  coneSpread={25}
                  animated={false}
                  colors={['#3847ff', '#7c84ff', '#c7cbff']}
                  fillOpacity={0.35}
                  className="w-full"
                >
                  <div className="p-6 space-y-5">
                    <div className="flex items-start gap-4">
                      <div className="w-11 h-11 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 flex items-center justify-center shrink-0">
                        {user?.role === 'admin' ? (
                          <ShieldCheck className="w-5 h-5" />
                        ) : (
                          <User className="w-5 h-5" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-indigo-400">
                          My Profile
                        </p>
                        <h3 className="text-lg font-extrabold text-white tracking-tight truncate">
                          {user?.name || '—'}
                        </h3>
                      </div>
                    </div>

                    <div className="rounded-xl bg-zinc-950/80 border border-zinc-800 p-4 space-y-3 text-sm">
                      <div className="flex items-center justify-between gap-4">
                        <span className="inline-flex items-center gap-1.5 text-zinc-400 shrink-0">
                          <User className="w-3.5 h-3.5 text-zinc-500" />
                          Name
                        </span>
                        <span className="font-semibold text-white text-right truncate">
                          {user?.name || '—'}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-4">
                        <span className="inline-flex items-center gap-1.5 text-zinc-400 shrink-0">
                          <Mail className="w-3.5 h-3.5 text-zinc-500" />
                          Email
                        </span>
                        <span className="font-mono text-xs text-zinc-200 text-right truncate">
                          {user?.email || '—'}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-4">
                        <span className="inline-flex items-center gap-1.5 text-zinc-400 shrink-0">
                          <Building2 className="w-3.5 h-3.5 text-zinc-500" />
                          Department
                        </span>
                        <span className="font-semibold text-zinc-100 text-right truncate">
                          {user?.department || '—'}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-4">
                        <span className="inline-flex items-center gap-1.5 text-zinc-400 shrink-0">
                          <ShieldCheck className="w-3.5 h-3.5 text-zinc-500" />
                          Role
                        </span>
                        <span
                          className={`uppercase text-[11px] font-bold tracking-wider px-2.5 py-0.5 rounded-full border ${user?.role === 'admin'
                              ? 'bg-indigo-500/10 text-indigo-300 border-indigo-500/25'
                              : 'bg-zinc-800/80 text-zinc-300 border-zinc-700'
                            }`}
                        >
                          {user?.role || '—'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={openPasswordModal}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-zinc-100 transition cursor-pointer"
                      >
                        <KeyRound className="w-3.5 h-3.5 text-indigo-400" />
                        Change Password
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowProfileModal(false)}
                        className="px-5 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-sm font-bold text-white transition cursor-pointer"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                </BorderGlow>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}

      {/* Change Password Modal rendered via Portal on document.body */}
      {createPortal(
        <AnimatePresence>
          {showPasswordModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closePasswordModal}
              className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-[9999]"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 12 }}
                transition={{ duration: 0.2 }}
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-md"
              >
                <button
                  type="button"
                  onClick={closePasswordModal}
                  aria-label="Close modal"
                  className="absolute -top-12 right-0 z-50 p-2 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-300 hover:text-white hover:bg-zinc-800 transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>

                <BorderGlow
                  edgeSensitivity={30}
                  glowColor="235 85 70"
                  backgroundColor="#121216"
                  borderRadius={24}
                  glowRadius={36}
                  glowIntensity={0.85}
                  coneSpread={25}
                  animated={false}
                  colors={['#3847ff', '#7c84ff', '#c7cbff']}
                  fillOpacity={0.35}
                  className="w-full"
                >
                  <form onSubmit={handlePasswordSubmit} className="p-6 space-y-5">
                    <div className="flex items-start gap-4">
                      <div className="w-11 h-11 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 flex items-center justify-center shrink-0">
                        <KeyRound className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-lg font-extrabold text-white tracking-tight">
                          Change Password
                        </h3>
                        <p className="text-sm text-zinc-400 mt-0.5">
                          Enter your current or temporary password to set a new
                          one.
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3.5">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                          Current / Temporary Password
                        </label>
                        <input
                          type="password"
                          required
                          placeholder="Enter current password"
                          value={pwForm.currentPassword}
                          onChange={(e) =>
                            setPwForm({
                              ...pwForm,
                              currentPassword: e.target.value,
                            })
                          }
                          className="w-full bg-zinc-950/90 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white placeholder-zinc-600 outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                          New Password
                        </label>
                        <input
                          type="password"
                          required
                          minLength={6}
                          placeholder="Min. 6 characters"
                          value={pwForm.newPassword}
                          onChange={(e) =>
                            setPwForm({
                              ...pwForm,
                              newPassword: e.target.value,
                            })
                          }
                          className="w-full bg-zinc-950/90 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white placeholder-zinc-600 outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                          Confirm New Password
                        </label>
                        <input
                          type="password"
                          required
                          minLength={6}
                          placeholder="Re-enter new password"
                          value={pwForm.confirmPassword}
                          onChange={(e) =>
                            setPwForm({
                              ...pwForm,
                              confirmPassword: e.target.value,
                            })
                          }
                          className="w-full bg-zinc-950/90 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white placeholder-zinc-600 outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2.5 pt-1">
                      <button
                        type="button"
                        disabled={updatingPassword}
                        onClick={closePasswordModal}
                        className="px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-sm font-semibold text-zinc-100 transition cursor-pointer disabled:opacity-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={updatingPassword}
                        className="px-5 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-sm font-bold text-white transition cursor-pointer disabled:opacity-50"
                      >
                        {updatingPassword ? 'Updating...' : 'Update Password'}
                      </button>
                    </div>
                  </form>
                </BorderGlow>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
}