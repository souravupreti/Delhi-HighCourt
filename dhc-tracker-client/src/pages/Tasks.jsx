import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Trash2,
  X,
  Calendar,
  User,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Pencil,
} from 'lucide-react';
import BorderGlow from '../components/BorderGlow';
import HoldButton from '../components/HoldButton';
import SpecularButton from '../components/SpecularButton';
import Stepper, { Step } from '../components/Stepper';
import AnimatedList from '../components/AnimatedList';
import LatticeLoader from '../components/LatticeLoader';

const PRIORITIES = ['Low', 'Medium', 'High'];
const STATUSES = ['Pending', 'In Progress', 'Completed'];

export default function Tasks() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeStatus = searchParams.get('status') || 'All';
  const activePriority = searchParams.get('priority') || 'All';

  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [confirmDeleteTask, setConfirmDeleteTask] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    assignedTo: '',
    priority: 'Medium',
    dueDate: '',
  });

  // Edit Task Modal state
  const [editingTask, setEditingTask] = useState(null);
  const [editStep, setEditStep] = useState(1);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    assignedTo: '',
    priority: 'Medium',
    dueDate: '',
    status: 'Pending',
  });

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value === 'All') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next);
  };

  const fetchTasks = async (
    statusFilter = activeStatus,
    priorityFilter = activePriority
  ) => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter !== 'All') params.status = statusFilter;
      if (priorityFilter !== 'All') params.priority = priorityFilter;

      const { data } = await api.get('/tasks', { params });
      setTasks(data);
    } catch {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks(activeStatus, activePriority);
  }, [activeStatus, activePriority]);

  useEffect(() => {
    if (user.role === 'admin') {
      api.get('/users').then((res) => {
        setEmployees(res.data.filter((u) => u.isActive));
      });
    }
  }, [user.role]);

  // Close modals on Escape
  useEffect(() => {
    if (!showModal && !selectedTask && !confirmDeleteTask && !editingTask) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (confirmDeleteTask) {
          if (!deleting) setConfirmDeleteTask(null);
        } else if (editingTask) {
          if (!savingEdit) setEditingTask(null);
        } else {
          closeModal();
          setSelectedTask(null);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showModal, selectedTask, confirmDeleteTask, deleting, editingTask, savingEdit]);

  const openModal = () => {
    setForm({
      title: '',
      description: '',
      assignedTo: '',
      priority: 'Medium',
      dueDate: '',
    });
    setCurrentStep(1);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
  };

  const resetStepper = () => {
    setForm({
      title: '',
      description: '',
      assignedTo: '',
      priority: 'Medium',
      dueDate: '',
    });
    setCurrentStep(1);
  };

  const openEditModal = (task) => {
    if (task.status === 'Completed') {
      toast.error('Completed tasks cannot be edited');
      return;
    }
    setSelectedTask(null);
    setEditForm({
      title: task.title || '',
      description: task.description || '',
      assignedTo: task.assignedTo?._id || task.assignedTo || '',
      priority: task.priority || 'Medium',
      dueDate: task.dueDate ? task.dueDate.split('T')[0] : '',
      status: task.status || 'Pending',
    });
    setEditStep(1);
    setEditingTask(task);
  };

  const closeEditModal = () => {
    if (!savingEdit) setEditingTask(null);
  };

  const handleCreate = async () => {
    if (!form.title.trim() || !form.assignedTo) {
      toast.error('Please fill in the task title and assignee');
      return;
    }

    setSaving(true);
    try {
      await api.post('/tasks', form);
      toast.success('Task assigned successfully');
      setCurrentStep(4);
      fetchTasks(activeStatus, activePriority);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error creating task');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async () => {
    if (!editingTask) return;
    if (!editForm.title.trim() || !editForm.assignedTo) {
      toast.error('Please fill in the task title and assignee');
      return;
    }

    setSavingEdit(true);
    try {
      await api.put(`/tasks/${editingTask._id}`, {
        title: editForm.title.trim(),
        description: editForm.description,
        assignedTo: editForm.assignedTo,
        priority: editForm.priority,
        dueDate: editForm.dueDate || null,
        status: editForm.status,
      });
      toast.success('Task updated successfully');
      setEditStep(4);
      fetchTasks(activeStatus, activePriority);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update task');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    const existing = tasks.find((t) => t._id === id);
    if (existing?.status === 'Completed') {
      toast.error('Completed tasks cannot be modified');
      return;
    }
    try {
      await api.patch(`/tasks/${id}/status`, { status });
      setTasks((prev) => {
        const updated = prev.map((t) => (t._id === id ? { ...t, status } : t));
        return activeStatus !== 'All'
          ? updated.filter((t) => t.status === activeStatus)
          : updated;
      });
      setSelectedTask((prev) =>
        prev && prev._id === id ? { ...prev, status } : prev
      );
      toast.success(`Status updated to ${status}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/tasks/${id}`);
      setTasks((prev) => prev.filter((t) => t._id !== id));
      setSelectedTask((prev) => (prev && prev._id === id ? null : prev));
      toast.success('Task deleted');
    } catch {
      toast.error('Failed to delete task');
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteTask) return;
    setDeleting(true);
    await handleDelete(confirmDeleteTask._id);
    setDeleting(false);
    setConfirmDeleteTask(null);
  };

  const selectedEmployee = employees.find((e) => e._id === form.assignedTo);
  const editSelectedEmployee = employees.find(
    (e) => e._id === editForm.assignedTo
  );

  const handleNextClick = (e) => {
    if (currentStep === 1 && !form.title.trim()) {
      e.preventDefault();
      toast.error('Please enter a task title first');
      return;
    }
    if (currentStep === 2 && !form.assignedTo) {
      e.preventDefault();
      toast.error('Please select an employee to assign');
      return;
    }
    if (currentStep === 3) {
      if (!form.title.trim()) {
        e.preventDefault();
        toast.error('Task title is missing — go back to Step 1');
        setCurrentStep(1);
        return;
      }
      if (!form.assignedTo) {
        e.preventDefault();
        toast.error('Please select an employee — go back to Step 2');
        setCurrentStep(2);
        return;
      }
    }
  };

  const handleEditNextClick = (e) => {
    if (editStep === 1 && !editForm.title.trim()) {
      e.preventDefault();
      toast.error('Please enter a task title first');
      return;
    }
    if (editStep === 2 && !editForm.assignedTo) {
      e.preventDefault();
      toast.error('Please select an employee to assign');
      return;
    }
    if (editStep === 3) {
      if (!editForm.title.trim()) {
        e.preventDefault();
        toast.error('Task title is missing — go back to Step 1');
        setEditStep(1);
        return;
      }
      if (!editForm.assignedTo) {
        e.preventDefault();
        toast.error('Please select an employee — go back to Step 2');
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
            Task Registry
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-white via-zinc-100 to-indigo-200 bg-clip-text text-transparent">
            Court Tasks
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            {user.role === 'admin'
              ? 'Assign, prioritize, and track active court operations'
              : 'Review and update your assigned court tasks'}
          </p>
        </div>

        {user.role === 'admin' && (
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
            <span>Assign Task</span>
          </SpecularButton>
        )}
      </div>

      {/* Status & Priority Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {['All', 'Pending', 'In Progress', 'Completed'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => updateFilter('status', st)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${activeStatus === st
                  ? 'bg-indigo-500/15 text-indigo-300 border-indigo-500/40'
                  : 'bg-zinc-900/70 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {['All', 'High', 'Medium', 'Low'].map((pr) => (
            <button
              key={pr}
              type="button"
              onClick={() => updateFilter('priority', pr)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${activePriority === pr
                  ? pr === 'High'
                    ? 'bg-rose-500/15 text-rose-400 border-rose-500/40'
                    : pr === 'Medium'
                      ? 'bg-amber-500/15 text-amber-400 border-amber-500/40'
                      : 'bg-indigo-500/15 text-indigo-300 border-indigo-500/40'
                  : 'bg-zinc-900/70 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                }`}
            >
              {pr === 'All' ? 'All Priorities' : pr}
            </button>
          ))}
        </div>
      </div>

      {/* Tasks List inside Indigo BorderGlow */}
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
              Task Queue
            </h2>
            <span className="text-xs font-mono text-zinc-400">
              {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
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
          ) : tasks.length === 0 ? (
            <div className="py-14 text-center text-base text-zinc-500 font-medium">
              No tasks found.
            </div>
          ) : (
            <div className="p-3">
              <AnimatedList
                items={tasks.map((task) => ({ ...task, id: task._id }))}
                onItemSelect={(task) => setSelectedTask(task)}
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
                renderItem={(task) => (
                  <div className="w-full flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 px-1 py-1 min-w-0">
                    <div className="min-w-0 flex-1">
                      <p className="text-base font-bold text-white leading-snug truncate">
                        {task.title}
                      </p>
                      {task.description && (
                        <p className="text-sm text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
                          {task.description}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                      <span className="inline-flex items-center gap-1.5 text-sm text-zinc-200 font-semibold whitespace-nowrap">
                        <User className="w-4 h-4 text-zinc-500" />
                        {task.assignedTo?.name || '—'}
                      </span>

                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold tracking-wide border whitespace-nowrap ${task.priority === 'High'
                            ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                            : task.priority === 'Medium'
                              ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                              : 'bg-zinc-800 text-zinc-300 border-zinc-700'
                          }`}
                      >
                        {task.priority}
                      </span>

                      <span className="inline-flex items-center gap-1.5 text-zinc-300 font-mono text-xs whitespace-nowrap">
                        <Calendar className="w-4 h-4 text-zinc-500" />
                        {task.dueDate ? task.dueDate.split('T')[0] : '—'}
                      </span>

                      <select
                        value={task.status}
                        disabled={task.status === 'Completed'}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) =>
                          handleStatusChange(task._id, e.target.value)
                        }
                        className={`text-sm font-semibold border rounded-lg px-3 py-1.5 outline-none transition ${task.status === 'Completed'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25 cursor-not-allowed opacity-90'
                            : 'bg-zinc-950 text-zinc-100 border-zinc-700 focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 cursor-pointer'
                          }`}
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>

                      {user.role === 'admin' && (
                        <>
                          {task.status !== 'Completed' && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                openEditModal(task);
                              }}
                              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl border border-indigo-500/30 text-indigo-300 hover:bg-indigo-500/10 transition cursor-pointer whitespace-nowrap"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              Edit
                            </button>
                          )}

                          <div onClick={(e) => e.stopPropagation()}>
                            <HoldButton
                              doneLabel="Confirm..."
                              backgroundColor="#27272a"
                              fillColor="#e11d48"
                              textColor="#f4f4f5"
                              fillTextColor="#ffffff"
                              size="sm"
                              radius={10}
                              fillDirection="right"
                              holdTime={1500}
                              releaseTime={200}
                              pressScale={0.97}
                              wave
                              waveAmplitude={5}
                              glow
                              resetAfter={1000}
                              onHold={() => setConfirmDeleteTask(task)}
                            >
                              <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                                <Trash2 className="w-3.5 h-3.5" />
                                Hold to delete
                              </span>
                            </HoldButton>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )}
              />
            </div>
          )}
        </div>
      </BorderGlow>

      {/* Delete Task Confirmation Popup Modal */}
      {createPortal(
        <AnimatePresence>
          {confirmDeleteTask && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !deleting && setConfirmDeleteTask(null)}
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
                  onClick={() => !deleting && setConfirmDeleteTask(null)}
                  aria-label="Close modal"
                  className="absolute -top-12 right-0 z-50 p-2 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-300 hover:text-white hover:bg-zinc-800 transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>

                <BorderGlow
                  edgeSensitivity={30}
                  glowColor="350 85 60"
                  backgroundColor="#121216"
                  borderRadius={24}
                  glowRadius={36}
                  glowIntensity={0.85}
                  coneSpread={25}
                  animated={false}
                  colors={['#e11d48', '#fb7185', '#7c84ff']}
                  fillOpacity={0.35}
                  className="w-full"
                >
                  <div className="p-6 space-y-5">
                    <div className="flex items-start gap-4">
                      <div className="w-11 h-11 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-400 flex items-center justify-center shrink-0">
                        <AlertTriangle className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-lg font-extrabold text-white tracking-tight">
                          Delete Task?
                        </h3>
                        <p className="text-sm text-zinc-400 mt-1 leading-relaxed">
                          Are you sure you want to permanently delete{' '}
                          <span className="text-zinc-100 font-semibold">
                            {confirmDeleteTask.title}
                          </span>
                          ? This action cannot be undone.
                        </p>
                      </div>
                    </div>

                    <div className="rounded-xl bg-zinc-950/80 border border-zinc-800 p-3.5 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-zinc-400">Assigned To</span>
                        <span className="font-semibold text-zinc-200">
                          {confirmDeleteTask.assignedTo?.name || '—'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-zinc-400">Priority</span>
                        <span className="font-semibold text-zinc-200">
                          {confirmDeleteTask.priority}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-zinc-400">Status</span>
                        <span className="font-semibold text-zinc-200">
                          {confirmDeleteTask.status}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2.5 pt-1">
                      <button
                        type="button"
                        disabled={deleting}
                        onClick={() => setConfirmDeleteTask(null)}
                        className="px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-sm font-semibold text-zinc-100 transition cursor-pointer disabled:opacity-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={deleting}
                        onClick={handleConfirmDelete}
                        className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-sm font-bold text-white transition cursor-pointer disabled:opacity-50"
                      >
                        {deleting ? 'Deleting...' : 'Confirm'}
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

      {/* Stepper Edit Task Modal rendered via Portal on document.body */}
      {createPortal(
        <AnimatePresence>
          {editingTask && (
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
                        Task Updated
                      </h3>
                      <p className="text-sm text-zinc-400">
                        Saved changes for{' '}
                        <span className="text-zinc-100 font-semibold">
                          {editForm.title}
                        </span>
                        .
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
                  {/* Step 1: Task Details */}
                  <Step title="Task Details">
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-xl font-extrabold text-white tracking-tight">
                          Edit task details
                        </h3>
                        <p className="text-sm text-zinc-400 mt-1">
                          Update the title or instructions for this court task.
                        </p>
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                          Task Title
                        </label>
                        <input
                          required
                          placeholder="e.g., Verify 25 new civil writ petitions"
                          value={editForm.title}
                          onChange={(e) =>
                            setEditForm({ ...editForm, title: e.target.value })
                          }
                          className="w-full bg-zinc-950/90 border border-zinc-800 rounded-xl px-4 py-3 text-[15px] text-white placeholder-zinc-600 outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                          Description (Optional)
                        </label>
                        <textarea
                          rows={3}
                          placeholder="Add case batch numbers, filing counter notes, or instructions..."
                          value={editForm.description}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              description: e.target.value,
                            })
                          }
                          className="w-full bg-zinc-950/90 border border-zinc-800 rounded-xl px-4 py-3 text-[15px] text-white placeholder-zinc-600 outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 resize-none transition"
                        />
                      </div>
                    </div>
                  </Step>

                  {/* Step 2: Assignment & Status */}
                  <Step title="Assignment">
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-xl font-extrabold text-white tracking-tight">
                          Update assignee, schedule &amp; status
                        </h3>
                        <p className="text-sm text-zinc-400 mt-1">
                          Reassign the task or adjust priority, deadline, and
                          progress.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                            Assign To
                          </label>
                          <select
                            required
                            value={editForm.assignedTo}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                assignedTo: e.target.value,
                              })
                            }
                            className="w-full bg-zinc-950/90 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition"
                          >
                            <option value="">Select Employee / Intern</option>
                            {employees.map((emp) => (
                              <option key={emp._id} value={emp._id}>
                                {emp.name} ({emp.department})
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                            Status
                          </label>
                          <select
                            value={editForm.status}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                status: e.target.value,
                              })
                            }
                            className="w-full bg-zinc-950/90 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition"
                          >
                            {STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                            Priority
                          </label>
                          <div className="flex gap-2">
                            {PRIORITIES.map((level) => (
                              <button
                                key={level}
                                type="button"
                                onClick={() =>
                                  setEditForm({ ...editForm, priority: level })
                                }
                                className={`flex-1 py-2.5 rounded-xl text-sm font-semibold border transition cursor-pointer ${editForm.priority === level
                                    ? level === 'High'
                                      ? 'bg-rose-500/15 text-rose-400 border-rose-500/40'
                                      : level === 'Medium'
                                        ? 'bg-indigo-500/15 text-indigo-300 border-indigo-500/40'
                                        : 'bg-zinc-800 text-white border-zinc-600'
                                    : 'bg-zinc-950/70 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                                  }`}
                              >
                                {level}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                            Due Date
                          </label>
                          <input
                            type="date"
                            value={editForm.dueDate}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                dueDate: e.target.value,
                              })
                            }
                            className="w-full bg-zinc-950/90 border border-zinc-800 rounded-xl px-4 py-2.5 text-[15px] font-mono text-white outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition"
                          />
                        </div>
                      </div>
                    </div>
                  </Step>

                  {/* Step 3: Review */}
                  <Step title="Review">
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-xl font-extrabold text-white tracking-tight">
                          Review task changes
                        </h3>
                        <p className="text-sm text-zinc-400 mt-1">
                          Confirm the updated details before saving.
                        </p>
                      </div>

                      <div className="rounded-xl bg-zinc-950/80 border border-zinc-800 p-4 space-y-3 text-sm">
                        <div className="flex items-start justify-between gap-4">
                          <span className="text-zinc-400 shrink-0">Task</span>
                          <span className="font-semibold text-white text-right">
                            {editForm.title || '—'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-zinc-400">Assigned To</span>
                          <span className="font-semibold text-indigo-300">
                            {editSelectedEmployee
                              ? `${editSelectedEmployee.name} (${editSelectedEmployee.department})`
                              : '—'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-zinc-400">Priority</span>
                          <span className="font-semibold text-zinc-100">
                            {editForm.priority}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-zinc-400">Status</span>
                          <span className="font-semibold text-zinc-100">
                            {editForm.status}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-zinc-400">Due Date</span>
                          <span className="font-mono text-zinc-100">
                            {editForm.dueDate || 'No deadline'}
                          </span>
                        </div>
                        {editForm.description && (
                          <div className="pt-2.5 border-t border-zinc-800/80">
                            <span className="block text-xs uppercase tracking-wider font-bold text-zinc-400 mb-1">
                              Description
                            </span>
                            <p className="text-sm text-zinc-200 leading-relaxed">
                              {editForm.description}
                            </p>
                          </div>
                        )}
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

      {/* Stepper Assign Task Modal rendered via Portal on document.body */}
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
                  completeButtonText={saving ? 'Assigning...' : 'Assign Task'}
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
                        Task Assigned
                      </h3>
                      <p className="text-sm text-zinc-400">
                        Assigned{' '}
                        <span className="text-zinc-100 font-semibold">
                          {form.title}
                        </span>{' '}
                        to{' '}
                        <span className="text-indigo-300 font-semibold">
                          {selectedEmployee?.name || 'staff member'}
                        </span>
                        .
                      </p>
                      <div className="flex items-center justify-center gap-2.5 pt-2">
                        <button
                          type="button"
                          onClick={resetStepper}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-sm font-semibold text-zinc-100 transition cursor-pointer"
                        >
                          <RotateCcw className="w-4 h-4" /> Assign Another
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
                  {/* Step 1: Task Details */}
                  <Step title="Task Details">
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-xl font-extrabold text-white tracking-tight">
                          What needs to be done?
                        </h3>
                        <p className="text-sm text-zinc-400 mt-1">
                          Enter a clear title and optional instructions for the
                          court task.
                        </p>
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                          Task Title
                        </label>
                        <input
                          required
                          placeholder="e.g., Verify 25 new civil writ petitions"
                          value={form.title}
                          onChange={(e) =>
                            setForm({ ...form, title: e.target.value })
                          }
                          className="w-full bg-zinc-950/90 border border-zinc-800 rounded-xl px-4 py-3 text-[15px] text-white placeholder-zinc-600 outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                          Description (Optional)
                        </label>
                        <textarea
                          rows={3}
                          placeholder="Add case batch numbers, filing counter notes, or instructions..."
                          value={form.description}
                          onChange={(e) =>
                            setForm({ ...form, description: e.target.value })
                          }
                          className="w-full bg-zinc-950/90 border border-zinc-800 rounded-xl px-4 py-3 text-[15px] text-white placeholder-zinc-600 outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 resize-none transition"
                        />
                      </div>
                    </div>
                  </Step>

                  {/* Step 2: Assignment & Schedule */}
                  <Step title="Assignment">
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-xl font-extrabold text-white tracking-tight">
                          Who is responsible &amp; when is it due?
                        </h3>
                        <p className="text-sm text-zinc-400 mt-1">
                          Pick an active staff member, priority level, and
                          deadline.
                        </p>
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                          Assign To
                        </label>
                        <select
                          required
                          value={form.assignedTo}
                          onChange={(e) =>
                            setForm({ ...form, assignedTo: e.target.value })
                          }
                          className="w-full bg-zinc-950/90 border border-zinc-800 rounded-xl px-4 py-3 text-[15px] text-white outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition"
                        >
                          <option value="">Select Employee / Intern</option>
                          {employees.map((emp) => (
                            <option key={emp._id} value={emp._id}>
                              {emp.name} ({emp.department})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                            Priority
                          </label>
                          <div className="flex gap-2">
                            {PRIORITIES.map((level) => (
                              <button
                                key={level}
                                type="button"
                                onClick={() =>
                                  setForm({ ...form, priority: level })
                                }
                                className={`flex-1 py-2.5 rounded-xl text-sm font-semibold border transition cursor-pointer ${form.priority === level
                                    ? level === 'High'
                                      ? 'bg-rose-500/15 text-rose-400 border-rose-500/40'
                                      : level === 'Medium'
                                        ? 'bg-indigo-500/15 text-indigo-300 border-indigo-500/40'
                                        : 'bg-zinc-800 text-white border-zinc-600'
                                    : 'bg-zinc-950/70 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                                  }`}
                              >
                                {level}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                            Due Date
                          </label>
                          <input
                            type="date"
                            value={form.dueDate}
                            onChange={(e) =>
                              setForm({ ...form, dueDate: e.target.value })
                            }
                            className="w-full bg-zinc-950/90 border border-zinc-800 rounded-xl px-4 py-2.5 text-[15px] font-mono text-white outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition"
                          />
                        </div>
                      </div>
                    </div>
                  </Step>

                  {/* Step 3: Review */}
                  <Step title="Review">
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-xl font-extrabold text-white tracking-tight">
                          Review task assignment
                        </h3>
                        <p className="text-sm text-zinc-400 mt-1">
                          Confirm the details below before creating the task.
                        </p>
                      </div>

                      <div className="rounded-xl bg-zinc-950/80 border border-zinc-800 p-4 space-y-3 text-sm">
                        <div className="flex items-start justify-between gap-4">
                          <span className="text-zinc-400 shrink-0">Task</span>
                          <span className="font-semibold text-white text-right">
                            {form.title || '—'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-zinc-400">Assigned To</span>
                          <span className="font-semibold text-indigo-300">
                            {selectedEmployee
                              ? `${selectedEmployee.name} (${selectedEmployee.department})`
                              : '—'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-zinc-400">Priority</span>
                          <span className="font-semibold text-zinc-100">
                            {form.priority}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-zinc-400">Due Date</span>
                          <span className="font-mono text-zinc-100">
                            {form.dueDate || 'No deadline'}
                          </span>
                        </div>
                        {form.description && (
                          <div className="pt-2.5 border-t border-zinc-800/80">
                            <span className="block text-xs uppercase tracking-wider font-bold text-zinc-400 mb-1">
                              Description
                            </span>
                            <p className="text-sm text-zinc-200 leading-relaxed">
                              {form.description}
                            </p>
                          </div>
                        )}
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

      {/* Task Detail Modal rendered via Portal on document.body */}
      {createPortal(
        <AnimatePresence>
          {selectedTask && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedTask(null)}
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
                    setSelectedTask(null);
                  }}
                  aria-label="Close task details"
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
                          Task Details
                        </p>
                        <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight break-words">
                          {selectedTask.title}
                        </h3>
                      </div>

                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold tracking-wide border shrink-0 ${selectedTask.priority === 'High'
                            ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                            : selectedTask.priority === 'Medium'
                              ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                              : 'bg-zinc-800 text-zinc-300 border-zinc-700'
                          }`}
                      >
                        {selectedTask.priority} Priority
                      </span>
                    </div>

                    <div className="rounded-xl bg-zinc-950/80 border border-zinc-800 p-4 space-y-3 text-sm">
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-zinc-400">Assigned To</span>
                        <span className="inline-flex items-center gap-1.5 font-semibold text-indigo-300">
                          <User className="w-4 h-4 text-indigo-400" />
                          {selectedTask.assignedTo?.name || '—'}
                          {selectedTask.assignedTo?.department
                            ? ` (${selectedTask.assignedTo.department})`
                            : ''}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-4">
                        <span className="text-zinc-400">Due Date</span>
                        <span className="inline-flex items-center gap-1.5 font-mono text-zinc-100">
                          <Calendar className="w-4 h-4 text-zinc-500" />
                          {selectedTask.dueDate
                            ? selectedTask.dueDate.split('T')[0]
                            : 'No deadline'}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-4">
                        <span className="text-zinc-400">Status</span>
                        <select
                          value={selectedTask.status}
                          disabled={selectedTask.status === 'Completed'}
                          onChange={(e) =>
                            handleStatusChange(selectedTask._id, e.target.value)
                          }
                          className={`text-sm font-semibold border rounded-lg px-3 py-1.5 outline-none transition ${selectedTask.status === 'Completed'
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25 cursor-not-allowed opacity-90'
                              : 'bg-zinc-900 text-zinc-100 border-zinc-700 focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 cursor-pointer'
                            }`}
                        >
                          <option value="Pending">Pending</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </div>

                      <div className="pt-2.5 border-t border-zinc-800/80">
                        <span className="block text-xs uppercase tracking-wider font-bold text-zinc-400 mb-1.5">
                          Description
                        </span>
                        <p className="text-sm text-zinc-200 leading-relaxed whitespace-pre-wrap">
                          {selectedTask.description ||
                            'No description provided.'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-1">
                      {user.role === 'admin' ? (
                        <div className="flex items-center gap-2.5">
                          <HoldButton
                            doneLabel="Confirm..."
                            backgroundColor="#27272a"
                            fillColor="#e11d48"
                            textColor="#f4f4f5"
                            fillTextColor="#ffffff"
                            size="sm"
                            radius={10}
                            fillDirection="right"
                            holdTime={1500}
                            releaseTime={200}
                            pressScale={0.97}
                            wave
                            waveAmplitude={5}
                            glow
                            resetAfter={1000}
                            onHold={() => setConfirmDeleteTask(selectedTask)}
                          >
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                              <Trash2 className="w-3.5 h-3.5" />
                              Hold to delete
                            </span>
                          </HoldButton>

                          {selectedTask.status !== 'Completed' && (
                            <button
                              type="button"
                              onClick={() => openEditModal(selectedTask)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-indigo-500/30 text-indigo-300 hover:bg-indigo-500/10 text-xs font-semibold transition cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              Edit Task
                            </button>
                          )}
                        </div>
                      ) : (
                        <span />
                      )}

                      <button
                        type="button"
                        onClick={() => setSelectedTask(null)}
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