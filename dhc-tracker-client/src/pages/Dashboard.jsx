import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Clock,
  ListTodo,
  Users,
  ArrowRight,
  Plus,
} from 'lucide-react';
import SpecularButton from '../components/SpecularButton';
import BorderGlow from '../components/BorderGlow';
import SpotlightCard from '../components/SpotlightCard';
import AnimatedList from '../components/AnimatedList';
import LatticeLoader from '../components/LatticeLoader';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [logs, setLogs] = useState([]);
  const [usersCount, setUsersCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const requests = [api.get('/tasks'), api.get(`/logs?date=${today}`)];
        if (user.role === 'admin') {
          requests.push(api.get('/users?status=active'));
        }

        const [tasksRes, logsRes, usersRes] = await Promise.all(requests);
        setTasks(tasksRes.data);
        setLogs(logsRes.data);
        if (usersRes) {
          setUsersCount(usersRes.data.length);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, [user.role, today]);

  const pendingCount = tasks.filter((t) => t.status === 'Pending').length;
  const inProgressCount = tasks.filter((t) => t.status === 'In Progress').length;
  const completedCount = tasks.filter((t) => t.status === 'Completed').length;
  const todayHours = logs.reduce((sum, l) => sum + Number(l.hoursWorked || 0), 0);
  const completionRate =
    tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  if (loading) {
    return (
      <div className="min-h-[320px] flex items-center justify-center">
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
    );
  }

  const kpis = [
    {
      label: 'Pending Tasks',
      value: pendingCount,
      icon: ListTodo,
      color: 'text-amber-400',
      bg: 'bg-amber-500/10 border-amber-500/20',
      to: '/tasks?status=Pending',
    },
    {
      label: 'In Progress',
      value: inProgressCount,
      icon: Clock,
      color: 'text-sky-400',
      bg: 'bg-sky-500/10 border-sky-500/20',
      to: '/tasks?status=In Progress',
    },
    {
      label: 'Completed Tasks',
      value: completedCount,
      icon: CheckCircle2,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10 border-emerald-500/20',
      to: '/tasks?status=Completed',
    },
    {
      label: user.role === 'admin' ? 'Active Staff' : "Today's Hours",
      value: user.role === 'admin' ? usersCount : `${todayHours}h`,
      sub: user.role === 'admin' ? `${todayHours}h logged today` : 'Logged today',
      icon: Users,
      color: 'text-indigo-400',
      bg: 'bg-indigo-500/10 border-indigo-500/20',
      to: user.role === 'admin' ? '/users?status=active' : '/logs',
    },
  ];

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
            DHC Registry Overview
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-white via-zinc-100 to-indigo-200 bg-clip-text text-transparent">
            Welcome, {user.name.split(' ')[0]}
          </h1>
          <p className="text-sm text-zinc-400 mt-1.5 flex items-center gap-2">
            <span className="font-mono text-xs px-2.5 py-0.5 rounded-md bg-zinc-900/90 border border-zinc-800 text-zinc-300">
              {today}
            </span>
            <span>•</span>
            <span>{user.department}</span>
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
          onClick={() => navigate('/logs?log=true')}
        >
          <Plus className="w-4 h-4 text-indigo-400" />
          <span>Log Today&apos;s Work</span>
        </SpecularButton>
      </div>

      {/* KPI Grid using SpotlightCard (matches Landing page) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, idx) => (
          <motion.div
            key={kpi.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            onClick={() => navigate(kpi.to)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                navigate(kpi.to);
              }
            }}
            className="cursor-pointer transition-transform duration-200 hover:-translate-y-0.5 focus:outline-none"
          >
            <SpotlightCard
              theme="dark"
              spotlightColor="#ffffff"
              intensity={0.15}
              spotlightSize={220}
              softness={0.7}
              shape="circle"
              borderGlow={0.6}
              proximity={80}
              smoothing={0.3}
              grain={0}
              ambient={false}
              flare
              className="h-full"
            >
              <div className="p-1 flex flex-col justify-between h-full">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                    {kpi.label}
                  </span>
                  <div className={`p-2 rounded-xl border ${kpi.bg}`}>
                    <kpi.icon className={`w-4 h-4 ${kpi.color}`} />
                  </div>
                </div>
                <div className="mt-4">
                  <p className="text-3xl font-extrabold text-white font-mono">
                    {kpi.value}
                  </p>
                  {kpi.sub && (
                    <p className="text-xs text-zinc-500 mt-1 font-medium">
                      {kpi.sub}
                    </p>
                  )}
                </div>
              </div>
            </SpotlightCard>
          </motion.div>
        ))}
      </div>

      {/* Task Completion Progress */}
      <div className="bg-zinc-900/50 backdrop-blur-xl p-5 rounded-2xl border border-zinc-800/80">
        <div className="flex items-center justify-between text-xs font-bold mb-2.5">
          <span className="text-zinc-400 uppercase tracking-wider">
            Overall Task Completion
          </span>
          <span className="font-mono text-indigo-300">{completionRate}%</span>
        </div>
        <div className="w-full h-2 bg-zinc-950 rounded-full overflow-hidden border border-zinc-800">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${completionRate}%` }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="h-full bg-gradient-to-r from-[#3847ff] via-[#7c84ff] to-emerald-400 rounded-full"
          />
        </div>
      </div>

      {/* Recent Tasks inside Indigo BorderGlow (matches Login page) */}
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
              Recent Tasks
            </h2>
            <Link
              to="/tasks"
              className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1 transition"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {tasks.length === 0 ? (
            <div className="p-10 text-center text-sm text-zinc-500">
              No tasks assigned yet.
            </div>
          ) : (
            <div className="p-3">
              <AnimatedList
                items={tasks.slice(0, 5).map((task) => ({
                  ...task,
                  id: task._id,
                }))}
                onItemSelect={() => navigate('/tasks')}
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
                  <div className="w-full flex items-center justify-between gap-4 px-1 py-0.5 min-w-0">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-zinc-100 truncate">
                        {task.title}
                      </p>
                      <p className="text-xs text-zinc-400 mt-0.5 truncate">
                        Assigned to:{' '}
                        <span className="text-zinc-300">
                          {task.assignedTo?.name || 'Unassigned'}
                        </span>{' '}
                        • Priority:{' '}
                        <span className="text-zinc-300">{task.priority}</span>
                      </p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold shrink-0 border ${task.status === 'Completed'
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        : task.status === 'In Progress'
                          ? 'bg-sky-500/10 text-sky-400 border-sky-500/20'
                          : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                        }`}
                    >
                      {task.status}
                    </span>
                  </div>
                )}
              />
            </div>
          )}
        </div>
      </BorderGlow>
    </motion.div>
  );
}