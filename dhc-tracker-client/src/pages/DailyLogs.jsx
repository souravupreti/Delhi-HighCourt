import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  Clock,
  Filter,
  RotateCcw,
  CheckCircle2,
  Plus,
  X,
} from 'lucide-react';
import Stepper, { Step } from '../components/Stepper';
import SpecularButton from '../components/SpecularButton';
import BorderGlow from '../components/BorderGlow';
import AnimatedList from '../components/AnimatedList';
import LatticeLoader from '../components/LatticeLoader';

const QUICK_HOURS = [4, 6, 7.5, 8, 9];

export default function DailyLogs() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const today = new Date().toISOString().split('T')[0];

  const [logs, setLogs] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterDate, setFilterDate] = useState('');
  const [filterUser, setFilterUser] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [selectedLog, setSelectedLog] = useState(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    date: today,
    hoursWorked: 8,
    notes: '',
  });

  // Open popup automatically when triggered from top CardNav (?log=true)
  useEffect(() => {
    if (searchParams.get('log') === 'true') {
      setShowModal(true);
    }
  }, [searchParams]);

  // Close popup on Escape key
  useEffect(() => {
    if (!showModal && !selectedLog) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        closeModal();
        setSelectedLog(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showModal, selectedLog]);

  const openModal = () => {
    setForm({ date: today, hoursWorked: 8, notes: '' });
    setCurrentStep(1);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    if (searchParams.has('log')) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('log');
      setSearchParams(nextParams, { replace: true });
    }
  };

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterDate) params.append('date', filterDate);
      if (filterUser) params.append('userId', filterUser);
      const { data } = await api.get(`/logs?${params.toString()}`);
      setLogs(data);
    } catch {
      toast.error('Failed to load daily logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [filterDate, filterUser]);

  useEffect(() => {
    if (user.role === 'admin') {
      api.get('/users').then((res) => setEmployees(res.data));
    }
  }, [user.role]);

  const handleSaveLog = async () => {
    if (!form.date || !form.hoursWorked || !form.notes.trim()) {
      toast.error('Please fill in date, hours, and work summary');
      return;
    }

    setSaving(true);
    try {
      await api.post('/logs', {
        ...form,
        hoursWorked: Number(form.hoursWorked),
      });
      toast.success('Daily work log saved');
      setCurrentStep(4);
      fetchLogs();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving log');
    } finally {
      setSaving(false);
    }
  };

  const resetStepper = () => {
    setForm({ date: today, hoursWorked: 8, notes: '' });
    setCurrentStep(1);
  };

  const handleNextClick = (e) => {
    const hrs = Number(form.hoursWorked);
    if (currentStep === 1 && (!form.date || hrs < 0.5 || hrs > 24)) {
      e.preventDefault();
      toast.error('Enter a valid date and hours (0.5 – 24)');
      return;
    }
    if (currentStep === 2 && !form.notes.trim()) {
      e.preventDefault();
      toast.error('Please enter a brief work summary');
      return;
    }
    if (currentStep === 3) {
      if (!form.date || hrs < 0.5 || hrs > 24) {
        e.preventDefault();
        toast.error('Date or hours missing — go back to Step 1');
        setCurrentStep(1);
        return;
      }
      if (!form.notes.trim()) {
        e.preventDefault();
        toast.error('Work summary is missing — go back to Step 2');
        setCurrentStep(2);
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
            Attendance Registry
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-white via-zinc-100 to-indigo-200 bg-clip-text text-transparent">
            Daily Work Logs
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Record daily work hours and review attendance summaries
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
          <Plus className="w-4 h-4 text-indigo-400" />
          <span>Log Work</span>
        </SpecularButton>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-zinc-900/55 backdrop-blur-xl p-4 sm:px-5 rounded-2xl border border-zinc-800/80 shadow-lg shadow-black/20">
        <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-wider text-zinc-300 shrink-0">
          <span className="w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Filter className="w-3.5 h-3.5" />
          </span>
          <span>Filter Logs</span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex items-center">
            <Calendar className="w-3.5 h-3.5 text-indigo-400 absolute left-3 pointer-events-none" />
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="[color-scheme:dark] bg-zinc-950/90 border border-zinc-800 hover:border-zinc-700 rounded-xl pl-9 pr-3 py-2 text-xs sm:text-sm font-mono text-zinc-100 outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition cursor-pointer"
            />
          </div>

          {user.role === 'admin' && (
            <select
              value={filterUser}
              onChange={(e) => setFilterUser(e.target.value)}
              className="[color-scheme:dark] bg-zinc-950/90 border border-zinc-800 hover:border-zinc-700 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-zinc-100 outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition cursor-pointer min-w-[170px]"
            >
              <option value="">All Employees</option>
              {employees.map((emp) => (
                <option key={emp._id} value={emp._id}>
                  {emp.name}
                </option>
              ))}
            </select>
          )}

          {(filterDate || filterUser) && (
            <button
              type="button"
              onClick={() => {
                setFilterDate('');
                setFilterUser('');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-indigo-500/10 text-indigo-300 border border-indigo-500/25 hover:bg-indigo-500/20 hover:text-indigo-200 cursor-pointer transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Logs List inside Indigo BorderGlow */}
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
              Attendance Logs
            </h2>
            <span className="text-xs font-mono text-zinc-400">
              {logs.length} {logs.length === 1 ? 'entry' : 'entries'}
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
          ) : logs.length === 0 ? (
            <div className="py-12 text-center text-sm text-zinc-500">
              No logs found for the selected filter.
            </div>
          ) : (
            <div className="p-3">
              <AnimatedList
                items={logs.map((log) => ({ ...log, id: log._id }))}
                onItemSelect={(log) => setSelectedLog(log)}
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
                renderItem={(log) => (
                  <div className="w-full flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 px-1 py-1 min-w-0">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-zinc-100">
                          {log.user?.name}
                        </p>
                        {log.user?.department && (
                          <span className="text-xs text-zinc-500">
                            • {log.user.department}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-zinc-300 mt-1 leading-relaxed">
                        {log.notes}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/25 text-xs font-mono font-semibold whitespace-nowrap">
                        <Clock className="w-3 h-3 text-indigo-400" />{' '}
                        {log.hoursWorked} hrs
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs text-zinc-300 whitespace-nowrap">
                        <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                        {log.date}
                      </span>
                    </div>
                  </div>
                )}
              />
            </div>
          )}
        </div>
      </BorderGlow>

      {/* Stepper Popup Modal rendered via Portal on document.body */}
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
                  onFinalStepCompleted={handleSaveLog}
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
                  completeButtonText={saving ? 'Saving...' : 'Save Log'}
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
                        Work Log Recorded
                      </h3>
                      <p className="text-sm text-zinc-400">
                        Logged{' '}
                        <span className="font-mono text-indigo-300 font-semibold">
                          {form.hoursWorked} hrs
                        </span>{' '}
                        for{' '}
                        <span className="font-mono text-zinc-100">
                          {form.date}
                        </span>
                        .
                      </p>
                      <div className="flex items-center justify-center gap-2.5 pt-2">
                        <button
                          type="button"
                          onClick={resetStepper}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-sm font-semibold text-zinc-100 transition cursor-pointer"
                        >
                          <RotateCcw className="w-4 h-4" /> Log Another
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
                  {/* Step 1: Date & Hours */}
                  <Step title="Date & Hours">
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-xl font-extrabold text-white tracking-tight">
                          When &amp; how long did you work?
                        </h3>
                        <p className="text-sm text-zinc-400 mt-1">
                          Select the attendance date and total hours logged.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                            Date
                          </label>
                          <input
                            type="date"
                            required
                            value={form.date}
                            onChange={(e) =>
                              setForm({ ...form, date: e.target.value })
                            }
                            className="w-full bg-zinc-950/90 border border-zinc-800 rounded-xl px-4 py-3 text-sm font-mono text-white outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                            Hours Worked
                          </label>
                          <input
                            type="number"
                            step="0.5"
                            min="0.5"
                            max="24"
                            required
                            value={form.hoursWorked}
                            onChange={(e) =>
                              setForm({ ...form, hoursWorked: e.target.value })
                            }
                            className="w-full bg-zinc-950/90 border border-zinc-800 rounded-xl px-4 py-3 text-sm font-mono text-white outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition"
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <span className="text-xs text-zinc-500 font-medium">
                          Quick pick:
                        </span>
                        {QUICK_HOURS.map((hrs) => (
                          <button
                            key={hrs}
                            type="button"
                            onClick={() =>
                              setForm({ ...form, hoursWorked: hrs })
                            }
                            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border transition cursor-pointer ${Number(form.hoursWorked) === hrs
                                ? 'bg-indigo-500/15 text-indigo-300 border-indigo-500/40'
                                : 'bg-zinc-950/70 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                              }`}
                          >
                            {hrs}h
                          </button>
                        ))}
                      </div>
                    </div>
                  </Step>

                  {/* Step 2: Work Summary */}
                  <Step title="Summary">
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-xl font-extrabold text-white tracking-tight">
                          What did you work on?
                        </h3>
                        <p className="text-sm text-zinc-400 mt-1">
                          Briefly describe the filings, petitions, or IT tasks
                          completed.
                        </p>
                      </div>
                      <textarea
                        rows={4}
                        required
                        placeholder="e.g., Digitized 40 writ petition files and updated the registry index..."
                        value={form.notes}
                        onChange={(e) =>
                          setForm({ ...form, notes: e.target.value })
                        }
                        className="w-full bg-zinc-950/90 border border-zinc-800 rounded-xl px-4 py-3 text-[15px] text-white placeholder-zinc-600 outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 resize-none transition"
                      />
                    </div>
                  </Step>

                  {/* Step 3: Review */}
                  <Step title="Review">
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-xl font-extrabold text-white tracking-tight">
                          Review your work log
                        </h3>
                        <p className="text-sm text-zinc-400 mt-1">
                          Confirm the details below before saving to the
                          registry.
                        </p>
                      </div>

                      <div className="rounded-xl bg-zinc-950/80 border border-zinc-800 p-4 space-y-3 text-sm">
                        <div className="flex items-center justify-between">
                          <span className="text-zinc-400">Date</span>
                          <span className="font-mono text-zinc-100">
                            {form.date}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-zinc-400">Hours Logged</span>
                          <span className="font-mono font-semibold text-indigo-300">
                            {form.hoursWorked} hrs
                          </span>
                        </div>
                        <div className="pt-2.5 border-t border-zinc-800/80">
                          <span className="block text-xs uppercase tracking-wider font-bold text-zinc-400 mb-1">
                            Work Summary
                          </span>
                          <p className="text-sm text-zinc-200 leading-relaxed">
                            {form.notes || '—'}
                          </p>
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

      {/* Log Detail Modal rendered via Portal on document.body */}
      {createPortal(
        <AnimatePresence>
          {selectedLog && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedLog(null)}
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
                    setSelectedLog(null);
                  }}
                  aria-label="Close log details"
                  className="absolute -top-12 right-0 z-50 p-2 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-300 hover:text-white hover:bg-zinc-800 transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>

                <BorderGlow
                  edgeSensitivity={30}
                  glowColor="235 85 70"
                  backgroundColor="#121216"
                  borderRadius={24}
                  glowRadius={38}
                  glowIntensity={0.85}
                  coneSpread={25}
                  animated={false}
                  colors={['#3847ff', '#7c84ff', '#c7cbff']}
                  fillOpacity={0.35}
                  className="w-full"
                >
                  <div className="p-6 sm:p-8 space-y-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0 flex-1">
                        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-indigo-400">
                          Work Log Details
                        </p>
                        <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight break-words">
                          {selectedLog.user?.name || 'Staff Member'}
                        </h3>
                        {selectedLog.user?.department && (
                          <p className="text-xs text-zinc-400">
                            {selectedLog.user.department}
                          </p>
                        )}
                      </div>

                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/25 text-xs font-mono font-semibold shrink-0">
                        <Clock className="w-3.5 h-3.5 text-indigo-400" />
                        {selectedLog.hoursWorked} hrs
                      </span>
                    </div>

                    <div className="rounded-xl bg-zinc-950/80 border border-zinc-800 p-4 space-y-3 text-sm">
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-zinc-400">Date</span>
                        <span className="inline-flex items-center gap-1.5 font-mono text-zinc-100">
                          <Calendar className="w-4 h-4 text-zinc-500" />
                          {selectedLog.date}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-4">
                        <span className="text-zinc-400">Hours Worked</span>
                        <span className="font-mono font-semibold text-indigo-300">
                          {selectedLog.hoursWorked} hrs
                        </span>
                      </div>

                      <div className="pt-2.5 border-t border-zinc-800/80">
                        <span className="block text-xs uppercase tracking-wider font-bold text-zinc-400 mb-1.5">
                          Work Summary
                        </span>
                        <p className="text-sm text-zinc-200 leading-relaxed whitespace-pre-wrap">
                          {selectedLog.notes || 'No notes provided.'}
                        </p>
                      </div>
                    </div>

                    <div className="flex justify-end pt-1">
                      <button
                        type="button"
                        onClick={() => setSelectedLog(null)}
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
    </motion.div>
  );
}