import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useSearchParams } from 'react-router-dom';
import Fuse from 'fuse.js';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import {
  UserPlus,
  X,
  Mail,
  Building2,
  ShieldCheck,
  User,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Pencil,
  Search,
} from 'lucide-react';
import BorderGlow from '../components/BorderGlow';
import SpecularButton from '../components/SpecularButton';
import Stepper, { Step } from '../components/Stepper';
import AnimatedList from '../components/AnimatedList';
import LatticeLoader from '../components/LatticeLoader';

export default function Users() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeStatus = searchParams.get('status') || 'all';

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [confirmUser, setConfirmUser] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'employee',
    department: '',
  });

  // Edit Employee Modal state
  const [editingUser, setEditingUser] = useState(null);
  const [editStep, setEditStep] = useState(1);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
    role: 'employee',
    department: '',
  });

  const isEditingSelf =
    editingUser &&
    (editingUser._id === user?._id || editingUser._id === user?.id);

  const setStatusFilter = (status) => {
    if (status === 'all') {
      setSearchParams({});
    } else {
      setSearchParams({ status });
    }
  };

  // Build Fuse.js index whenever the users list updates
  const fuse = useMemo(
    () =>
      new Fuse(users, {
        keys: [
          { name: 'name', weight: 0.45 },
          { name: 'department', weight: 0.25 },
          { name: 'email', weight: 0.2 },
          { name: 'role', weight: 0.1 },
        ],
        threshold: 0.2,
        minMatchCharLength: 2,
        ignoreLocation: true,
      }),
    [users]
  );

  // Instant in-memory fuzzy filtering
  const filteredUsers = useMemo(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) return users;
    return fuse.search(trimmed).map((result) => result.item);
  }, [fuse, users, searchQuery]);

  const fetchUsers = async (statusFilter = activeStatus) => {
    setLoading(true);
    try {
      const params = statusFilter !== 'all' ? { status: statusFilter } : {};
      const { data } = await api.get('/users', { params });
      setUsers(data);
    } catch {
      toast.error('Failed to load employees');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers(activeStatus);
  }, [activeStatus]);

  // Close modals on Escape
  useEffect(() => {
    if (!showModal && !confirmUser && !editingUser) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (confirmUser && !updatingStatus) setConfirmUser(null);
        else if (editingUser && !savingEdit) setEditingUser(null);
        else if (showModal) closeModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showModal, confirmUser, updatingStatus, editingUser, savingEdit]);

  const openModal = () => {
    setForm({
      name: '',
      email: '',
      password: '',
      role: 'employee',
      department: '',
    });
    setCurrentStep(1);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
  };

  const resetStepper = () => {
    setForm({
      name: '',
      email: '',
      password: '',
      role: 'employee',
      department: '',
    });
    setCurrentStep(1);
  };

  const openEditModal = (emp) => {
    setEditForm({
      name: emp.name || '',
      email: emp.email || '',
      role: emp.role || 'employee',
      department: emp.department || '',
    });
    setEditStep(1);
    setEditingUser(emp);
  };

  const closeEditModal = () => {
    if (!savingEdit) setEditingUser(null);
  };

  const handleCreate = async () => {
    if (
      !form.name.trim() ||
      !form.email.trim() ||
      form.password.length < 6 ||
      !form.department.trim()
    ) {
      toast.error('Please complete all required fields');
      return;
    }

    setSaving(true);
    try {
      await api.post('/users', form);
      toast.success('Employee added successfully');
      setCurrentStep(4);
      fetchUsers(activeStatus);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error creating user');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async () => {
    if (!editingUser) return;
    if (
      !editForm.name.trim() ||
      !editForm.email.trim() ||
      !editForm.department.trim()
    ) {
      toast.error('Please complete all required fields');
      return;
    }

    setSavingEdit(true);
    try {
      const { data } = await api.put(`/users/${editingUser._id}`, {
        name: editForm.name.trim(),
        email: editForm.email.trim(),
        role: isEditingSelf ? editingUser.role : editForm.role,
        department: editForm.department.trim(),
      });
      setUsers((prev) =>
        prev.map((u) => (u._id === editingUser._id ? { ...u, ...data } : u))
      );
      toast.success('Employee profile updated');
      setEditStep(4);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSavingEdit(false);
    }
  };

  const toggleStatus = async (emp) => {
    if (emp._id === user?._id || emp._id === user?.id) {
      toast.error('You cannot change your own account status');
      return;
    }
    try {
      await api.put(`/users/${emp._id}`, { isActive: !emp.isActive });
      setUsers((prev) => {
        const updated = prev.map((u) =>
          u._id === emp._id ? { ...u, isActive: !u.isActive } : u
        );
        if (activeStatus === 'active') return updated.filter((u) => u.isActive);
        if (activeStatus === 'deactivated') return updated.filter((u) => !u.isActive);
        return updated;
      });
      toast.success(`${emp.name} ${emp.isActive ? 'deactivated' : 'activated'}`);
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleConfirmStatusToggle = async () => {
    if (!confirmUser) return;
    setUpdatingStatus(true);
    await toggleStatus(confirmUser);
    setUpdatingStatus(false);
    setConfirmUser(null);
  };

  const handleNextClick = (e) => {
    if (currentStep === 1) {
      if (!form.name.trim()) {
        e.preventDefault();
        toast.error('Please enter the full name');
        return;
      }
      if (!form.email.trim() || !form.email.includes('@')) {
        e.preventDefault();
        toast.error('Please enter a valid official email');
        return;
      }
      if (form.password.length < 6) {
        e.preventDefault();
        toast.error('Temporary password must be at least 6 characters');
        return;
      }
    }
    if (currentStep === 2 && !form.department.trim()) {
      e.preventDefault();
      toast.error('Please enter a department or branch');
      return;
    }
    if (currentStep === 3) {
      if (!form.name.trim() || !form.email.trim() || form.password.length < 6) {
        e.preventDefault();
        toast.error('Account credentials are incomplete — check Step 1');
        setCurrentStep(1);
        return;
      }
      if (!form.department.trim()) {
        e.preventDefault();
        toast.error('Department is missing — check Step 2');
        setCurrentStep(2);
        return;
      }
    }
  };

  const handleEditNextClick = (e) => {
    if (editStep === 1) {
      if (!editForm.name.trim()) {
        e.preventDefault();
        toast.error('Please enter the full name');
        return;
      }
      if (!editForm.email.trim() || !editForm.email.includes('@')) {
        e.preventDefault();
        toast.error('Please enter a valid official email');
        return;
      }
    }
    if (editStep === 2 && !editForm.department.trim()) {
      e.preventDefault();
      toast.error('Please enter a department or branch');
      return;
    }
    if (editStep === 3) {
      if (!editForm.name.trim() || !editForm.email.trim()) {
        e.preventDefault();
        toast.error('Name or email is missing — check Step 1');
        setEditStep(1);
        return;
      }
      if (!editForm.department.trim()) {
        e.preventDefault();
        toast.error('Department is missing — check Step 2');
        setEditStep(2);
        return;
      }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Header + Matching Indigo SpecularButton */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-indigo-400 mb-1">
            Staff Directory
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-white via-zinc-100 to-indigo-200 bg-clip-text text-transparent">
            Employee Directory
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Manage court staff, interns, roles, and registry access
          </p>
        </div>

        <SpecularButton
          size="sm"
          radius={14}
          tint="#ffffff"
          tintOpacity={0.05}
          blur={8}
          textColor="#f5f5f5"
          lineColor="#7c84ff"
          baseColor="#525252"
          intensity={1}
          idleIntensity={0.4}
          shineSize={10}
          shineFade={34}
          thickness={1.2}
          glow={1}
          followMouse
          proximity={240}
          onClick={openModal}
        >
          <UserPlus className="w-4 h-4 text-indigo-400" />
          <span>Add Employee</span>
        </SpecularButton>
      </div>

      {/* Status Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { value: 'all', label: 'All Staff' },
          { value: 'active', label: 'Active' },
          { value: 'deactivated', label: 'Deactivated' },
        ].map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => setStatusFilter(tab.value)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${activeStatus === tab.value
                ? tab.value === 'active'
                  ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/40'
                  : tab.value === 'deactivated'
                    ? 'bg-rose-500/15 text-rose-400 border-rose-500/40'
                    : 'bg-indigo-500/15 text-indigo-300 border-indigo-500/40'
                : 'bg-zinc-900/70 text-zinc-400 border-zinc-800 hover:text-zinc-200'
              }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Fuzzy Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-zinc-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by name, email, department, or role..."
          className="w-full bg-zinc-900/70 backdrop-blur-xl border border-zinc-800 rounded-2xl pl-11 pr-10 py-3 text-sm text-white placeholder-zinc-500 outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Directory List inside Indigo BorderGlow */}
      <BorderGlow
        edgeSensitivity={30}
        glowColor="235 85 70"
        backgroundColor="#121216"
        borderRadius={22}
        glowRadius={36}
        glowIntensity={0.8}
        coneSpread={25}
        animated={false}
        colors={['#3847ff', '#7c84ff', '#c7cbff']}
        fillOpacity={0.32}
        className="w-full"
      >
        <div className="rounded-[22px] overflow-hidden">
          <div className="px-6 py-4 border-b border-zinc-800/80 flex items-center justify-between">
            <h2 className="font-bold text-white text-xs uppercase tracking-widest">
              Staff Directory
            </h2>
            <span className="text-xs font-mono text-zinc-400">
              {searchQuery.trim()
                ? `${filteredUsers.length} of ${users.length} ${users.length === 1 ? 'member' : 'members'
                }`
                : `${users.length} ${users.length === 1 ? 'member' : 'members'
                }`}
            </span>
          </div>
          {loading ? (
            <div className="py-16 flex items-center justify-center">
              <LatticeLoader
                status="working"
                label="Loading"
                doneLabel="Done in"
                errorLabel="Failed after"
                pattern="orbit"
                grid={3}
                shape="round"
                doneColor="#22c55e"
                errorColor="#ef4444"
                cellSize={6}
                gap={2}
                fontSize={14}
                step={90}
                idleOpacity={0.15}
                glow={false}
                glowColor=""
                showTimer
                color="#f5f5f5"
              />
            </div>
          ) : users.length === 0 ? (
            <div className="py-12 text-center text-sm text-zinc-500">
              No employees found.
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="py-12 text-center space-y-2.5">
              <p className="text-sm text-zinc-400">
                No employees matched{' '}
                <span className="text-zinc-100 font-semibold">
                  &ldquo;{searchQuery}&rdquo;
                </span>
                .
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition cursor-pointer"
              >
                Clear search
              </button>
            </div>
          ) : (
            <div className="p-3">
              <AnimatedList
                items={filteredUsers.map((emp) => ({ ...emp, id: emp._id }))}
                animation="pop"
                theme="dark"
                width="100%"
                maxHeight={440}
                radius={14}
                gap={8}
                stagger={0.05}
                fadeSize={56}
                frame
                showGradients
                displayScrollbar
                selectOnHover
                enableArrowNavigation
                loop={false}
                animateOnce={false}
                initialSelectedIndex={-1}
                renderItem={(emp) => (
                  <div className="w-full flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 px-1 py-1 min-w-0">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-2 font-semibold text-zinc-100">
                          {emp.role === 'admin' ? (
                            <ShieldCheck className="w-4 h-4 text-indigo-400" />
                          ) : (
                            <User className="w-4 h-4 text-zinc-500" />
                          )}
                          {emp.name}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-zinc-300 text-xs">
                          <Building2 className="w-3.5 h-3.5 text-zinc-500" />
                          {emp.department}
                        </span>
                      </div>
                      <p className="inline-flex items-center gap-1.5 font-mono text-xs text-zinc-400 mt-1">
                        <Mail className="w-3.5 h-3.5 text-zinc-500" />
                        {emp.email}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                      <span
                        className={`uppercase text-[11px] font-bold tracking-wider px-2.5 py-1 rounded-full border whitespace-nowrap ${emp.role === 'admin'
                            ? 'bg-indigo-500/10 text-indigo-300 border-indigo-500/25'
                            : 'bg-zinc-800/80 text-zinc-300 border-zinc-700'
                          }`}
                      >
                        {emp.role}
                      </span>

                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold border whitespace-nowrap ${emp.isActive
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                          }`}
                      >
                        {emp.isActive ? 'Active' : 'Deactivated'}
                      </span>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openEditModal(emp);
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl border border-indigo-500/30 text-indigo-300 hover:bg-indigo-500/10 transition cursor-pointer whitespace-nowrap"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </button>

                      {emp._id !== user?._id && emp._id !== user?.id && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setConfirmUser(emp);
                          }}
                          className={`text-xs font-semibold px-3.5 py-1.5 rounded-xl border transition cursor-pointer whitespace-nowrap ${emp.isActive
                              ? 'border-rose-500/30 text-rose-400 hover:bg-rose-500/10'
                              : 'border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10'
                            }`}
                        >
                          {emp.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      )}
                    </div>
                  </div>
                )}
              />
            </div>
          )}
        </div>
      </BorderGlow>

      {/* Activate / Deactivate Confirmation Popup Modal */}
      {createPortal(
        <AnimatePresence>
          {confirmUser && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !updatingStatus && setConfirmUser(null)}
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
                  onClick={() => !updatingStatus && setConfirmUser(null)}
                  aria-label="Close modal"
                  className="absolute -top-12 right-0 z-50 p-2 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-300 hover:text-white hover:bg-zinc-800 transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>

                <BorderGlow
                  edgeSensitivity={30}
                  glowColor={confirmUser.isActive ? '350 85 60' : '155 75 50'}
                  backgroundColor="#121216"
                  borderRadius={24}
                  glowRadius={36}
                  glowIntensity={0.85}
                  coneSpread={25}
                  animated={false}
                  colors={
                    confirmUser.isActive
                      ? ['#e11d48', '#fb7185', '#7c84ff']
                      : ['#10b981', '#34d399', '#7c84ff']
                  }
                  fillOpacity={0.35}
                  className="w-full"
                >
                  <div className="p-6 space-y-5">
                    <div className="flex items-start gap-4">
                      <div
                        className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 ${confirmUser.isActive
                            ? 'bg-rose-500/15 border-rose-500/30 text-rose-400'
                            : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                          }`}
                      >
                        {confirmUser.isActive ? (
                          <AlertTriangle className="w-5 h-5" />
                        ) : (
                          <CheckCircle2 className="w-5 h-5" />
                        )}
                      </div>
                      <div>
                        <h3 className="text-lg font-extrabold text-white tracking-tight">
                          {confirmUser.isActive
                            ? 'Deactivate Account?'
                            : 'Activate Account?'}
                        </h3>
                        <p className="text-sm text-zinc-400 mt-1 leading-relaxed">
                          {confirmUser.isActive ? (
                            <>
                              Are you sure you want to deactivate{' '}
                              <span className="text-zinc-100 font-semibold">
                                {confirmUser.name}
                              </span>
                              ? They will lose access to the portal until
                              reactivated.
                            </>
                          ) : (
                            <>
                              Are you sure you want to activate{' '}
                              <span className="text-zinc-100 font-semibold">
                                {confirmUser.name}
                              </span>
                              ? They will regain access to the portal
                              immediately.
                            </>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="rounded-xl bg-zinc-950/80 border border-zinc-800 p-3.5 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-zinc-400">Email</span>
                        <span className="font-mono text-zinc-200">
                          {confirmUser.email}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-zinc-400">Department</span>
                        <span className="font-semibold text-zinc-200">
                          {confirmUser.department}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2.5 pt-1">
                      <button
                        type="button"
                        disabled={updatingStatus}
                        onClick={() => setConfirmUser(null)}
                        className="px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-sm font-semibold text-zinc-100 transition cursor-pointer disabled:opacity-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={updatingStatus}
                        onClick={handleConfirmStatusToggle}
                        className={`px-5 py-2.5 rounded-xl text-sm font-bold text-white transition cursor-pointer disabled:opacity-50 ${confirmUser.isActive
                            ? 'bg-rose-600 hover:bg-rose-500'
                            : 'bg-emerald-600 hover:bg-emerald-500'
                          }`}
                      >
                        {updatingStatus
                          ? confirmUser.isActive
                            ? 'Deactivating...'
                            : 'Activating...'
                          : 'Confirm'}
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

      {/* Stepper Edit Employee Modal rendered via Portal on document.body */}
      {createPortal(
        <AnimatePresence>
          {editingUser && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeEditModal}
              className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-[9999]"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 12 }}
                transition={{ duration: 0.2 }}
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-[640px]"
              >
                {/* Floating Close Button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    closeEditModal();
                  }}
                  aria-label="Close modal"
                  className="absolute -top-12 right-0 z-50 p-2 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-300 hover:text-white hover:bg-zinc-800 transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>

                <Stepper
                  step={editStep}
                  onStepChange={setEditStep}
                  onFinalStepCompleted={handleUpdate}
                  indicator="numbers"
                  orientation="horizontal"
                  transition="slide"
                  width="100%"
                  radius={24}
                  frame
                  theme="dark"
                  accentColor="#7c84ff"
                  linear={false}
                  disableStepIndicators={false}
                  showFooter
                  backButtonText="Back"
                  nextButtonText="Continue"
                  completeButtonText={savingEdit ? 'Saving...' : 'Save Changes'}
                  nextButtonProps={{
                    disabled: savingEdit,
                    onClick: handleEditNextClick,
                  }}
                  completedContent={
                    <div className="py-6 text-center space-y-3">
                      <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
                        <CheckCircle2 className="w-7 h-7" />
                      </div>
                      <h3 className="text-xl font-extrabold text-white tracking-tight">
                        Profile Updated
                      </h3>
                      <p className="text-sm text-zinc-400">
                        Saved changes for{' '}
                        <span className="text-zinc-100 font-semibold">
                          {editForm.name}
                        </span>{' '}
                        ({editForm.department}).
                      </p>
                      <div className="flex items-center justify-center gap-2.5 pt-2">
                        <button
                          type="button"
                          onClick={closeEditModal}
                          className="px-5 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-sm font-bold text-white transition cursor-pointer"
                        >
                          Done
                        </button>
                      </div>
                    </div>
                  }
                >
                  {/* Step 1: Details */}
                  <Step title="Details">
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-xl font-extrabold text-white tracking-tight">
                          Edit staff profile
                        </h3>
                        <p className="text-sm text-zinc-400 mt-1">
                          Update the staff member&apos;s official name and email
                          address.
                        </p>
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                          Full Name
                        </label>
                        <input
                          required
                          placeholder="e.g., Priya Sharma"
                          value={editForm.name}
                          onChange={(e) =>
                            setEditForm({ ...editForm, name: e.target.value })
                          }
                          className="w-full bg-zinc-950/90 border border-zinc-800 rounded-xl px-4 py-3 text-[15px] text-white placeholder-zinc-600 outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                          Official Email
                        </label>
                        <input
                          type="email"
                          required
                          placeholder="name@delhihighcourt.nic.in"
                          value={editForm.email}
                          onChange={(e) =>
                            setEditForm({ ...editForm, email: e.target.value })
                          }
                          className="w-full bg-zinc-950/90 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition"
                        />
                      </div>
                    </div>
                  </Step>

                  {/* Step 2: Role & Branch */}
                  <Step title="Role & Branch">
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-xl font-extrabold text-white tracking-tight">
                          Update role &amp; department
                        </h3>
                        <p className="text-sm text-zinc-400 mt-1">
                          Adjust access level and assigned court branch.
                        </p>
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                          Access Role
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                          {[
                            { value: 'employee', label: 'Employee / Intern' },
                            { value: 'admin', label: 'Admin' },
                          ].map((opt) => {
                            const disabled =
                              isEditingSelf && opt.value !== 'admin';
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                disabled={disabled}
                                onClick={() =>
                                  !disabled &&
                                  setEditForm({ ...editForm, role: opt.value })
                                }
                                className={`py-3 rounded-xl text-sm font-semibold border transition ${disabled
                                    ? 'bg-zinc-950/40 text-zinc-600 border-zinc-800/60 cursor-not-allowed'
                                    : editForm.role === opt.value
                                      ? 'bg-indigo-500/15 text-indigo-300 border-indigo-500/40 cursor-pointer'
                                      : 'bg-zinc-950/70 text-zinc-400 border-zinc-800 hover:text-zinc-200 cursor-pointer'
                                  }`}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                        {isEditingSelf && (
                          <p className="text-xs text-zinc-500 mt-1.5">
                            You cannot remove your own admin role.
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                          Department / Branch
                        </label>
                        <input
                          required
                          placeholder="e.g., Filing Section, Judicial Branch, IT Cell"
                          value={editForm.department}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              department: e.target.value,
                            })
                          }
                          className="w-full bg-zinc-950/90 border border-zinc-800 rounded-xl px-4 py-3 text-[15px] text-white placeholder-zinc-600 outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition"
                        />
                      </div>
                    </div>
                  </Step>

                  {/* Step 3: Review */}
                  <Step title="Review">
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-xl font-extrabold text-white tracking-tight">
                          Review profile changes
                        </h3>
                        <p className="text-sm text-zinc-400 mt-1">
                          Confirm the updated details before saving.
                        </p>
                      </div>

                      <div className="rounded-xl bg-zinc-950/80 border border-zinc-800 p-4 space-y-3 text-sm">
                        <div className="flex items-center justify-between">
                          <span className="text-zinc-400">Full Name</span>
                          <span className="font-semibold text-white">
                            {editForm.name || '—'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-zinc-400">Email</span>
                          <span className="font-mono text-xs text-zinc-200">
                            {editForm.email || '—'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-zinc-400">Role</span>
                          <span className="uppercase text-xs font-bold text-indigo-300">
                            {editForm.role}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-zinc-400">Department</span>
                          <span className="font-semibold text-zinc-100">
                            {editForm.department || '—'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Step>
                </Stepper>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}

      {/* Stepper Add Employee Modal rendered via Portal on document.body */}
      {createPortal(
        <AnimatePresence>
          {showModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeModal}
              className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-[9999]"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 12 }}
                transition={{ duration: 0.2 }}
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-[640px]"
              >
                {/* Floating Close Button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    closeModal();
                  }}
                  aria-label="Close modal"
                  className="absolute -top-12 right-0 z-50 p-2 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-300 hover:text-white hover:bg-zinc-800 transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>

                <Stepper
                  step={currentStep}
                  onStepChange={setCurrentStep}
                  onFinalStepCompleted={handleCreate}
                  indicator="numbers"
                  orientation="horizontal"
                  transition="slide"
                  width="100%"
                  radius={24}
                  frame
                  theme="dark"
                  accentColor="#7c84ff"
                  linear={false}
                  disableStepIndicators={false}
                  showFooter
                  backButtonText="Back"
                  nextButtonText="Continue"
                  completeButtonText={saving ? 'Creating...' : 'Create Account'}
                  nextButtonProps={{
                    disabled: saving,
                    onClick: handleNextClick,
                  }}
                  completedContent={
                    <div className="py-6 text-center space-y-3">
                      <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
                        <CheckCircle2 className="w-7 h-7" />
                      </div>
                      <h3 className="text-xl font-extrabold text-white tracking-tight">
                        Account Created
                      </h3>
                      <p className="text-sm text-zinc-400">
                        Added{' '}
                        <span className="text-zinc-100 font-semibold">
                          {form.name}
                        </span>{' '}
                        to{' '}
                        <span className="text-indigo-300 font-semibold">
                          {form.department}
                        </span>
                        .
                      </p>
                      <div className="flex items-center justify-center gap-2.5 pt-2">
                        <button
                          type="button"
                          onClick={resetStepper}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-sm font-semibold text-zinc-100 transition cursor-pointer"
                        >
                          <RotateCcw className="w-4 h-4" /> Add Another
                        </button>
                        <button
                          type="button"
                          onClick={closeModal}
                          className="px-5 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-sm font-bold text-white transition cursor-pointer"
                        >
                          Done
                        </button>
                      </div>
                    </div>
                  }
                >
                  {/* Step 1: Credentials */}
                  <Step title="Credentials">
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-xl font-extrabold text-white tracking-tight">
                          Staff member details
                        </h3>
                        <p className="text-sm text-zinc-400 mt-1">
                          Enter the official name, email, and initial password.
                        </p>
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                          Full Name
                        </label>
                        <input
                          required
                          placeholder="e.g., Priya Sharma"
                          value={form.name}
                          onChange={(e) =>
                            setForm({ ...form, name: e.target.value })
                          }
                          className="w-full bg-zinc-950/90 border border-zinc-800 rounded-xl px-4 py-3 text-[15px] text-white placeholder-zinc-600 outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                            Official Email
                          </label>
                          <input
                            type="email"
                            required
                            placeholder="name@delhihighcourt.nic.in"
                            value={form.email}
                            onChange={(e) =>
                              setForm({ ...form, email: e.target.value })
                            }
                            className="w-full bg-zinc-950/90 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                            Temporary Password
                          </label>
                          <input
                            type="password"
                            required
                            minLength={6}
                            placeholder="Min. 6 characters"
                            value={form.password}
                            onChange={(e) =>
                              setForm({ ...form, password: e.target.value })
                            }
                            className="w-full bg-zinc-950/90 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition"
                          />
                        </div>
                      </div>
                    </div>
                  </Step>

                  {/* Step 2: Role & Branch */}
                  <Step title="Role & Branch">
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-xl font-extrabold text-white tracking-tight">
                          Assign role &amp; department
                        </h3>
                        <p className="text-sm text-zinc-400 mt-1">
                          Choose access level and court branch for this account.
                        </p>
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                          Access Role
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                          {[
                            { value: 'employee', label: 'Employee / Intern' },
                            { value: 'admin', label: 'Admin' },
                          ].map((opt) => (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() =>
                                setForm({ ...form, role: opt.value })
                              }
                              className={`py-3 rounded-xl text-sm font-semibold border transition cursor-pointer ${form.role === opt.value
                                  ? 'bg-indigo-500/15 text-indigo-300 border-indigo-500/40'
                                  : 'bg-zinc-950/70 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                                }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                          Department / Branch
                        </label>
                        <input
                          required
                          placeholder="e.g., Filing Section, Judicial Branch, IT Cell"
                          value={form.department}
                          onChange={(e) =>
                            setForm({ ...form, department: e.target.value })
                          }
                          className="w-full bg-zinc-950/90 border border-zinc-800 rounded-xl px-4 py-3 text-[15px] text-white placeholder-zinc-600 outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition"
                        />
                      </div>
                    </div>
                  </Step>

                  {/* Step 3: Review */}
                  <Step title="Review">
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-xl font-extrabold text-white tracking-tight">
                          Review new account
                        </h3>
                        <p className="text-sm text-zinc-400 mt-1">
                          Confirm the details below before creating the user.
                        </p>
                      </div>

                      <div className="rounded-xl bg-zinc-950/80 border border-zinc-800 p-4 space-y-3 text-sm">
                        <div className="flex items-center justify-between">
                          <span className="text-zinc-400">Full Name</span>
                          <span className="font-semibold text-white">
                            {form.name || '—'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-zinc-400">Email</span>
                          <span className="font-mono text-xs text-zinc-200">
                            {form.email || '—'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-zinc-400">Role</span>
                          <span className="uppercase text-xs font-bold text-indigo-300">
                            {form.role}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-zinc-400">Department</span>
                          <span className="font-semibold text-zinc-100">
                            {form.department || '—'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Step>
                </Stepper>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </motion.div>
  );
}