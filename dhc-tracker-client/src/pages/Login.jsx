import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { Scale, Lock, Mail, ArrowLeft, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import Ribbons from '../components/Ribbons';
import BorderGlow from '../components/BorderGlow';
import SpecularButton from '../components/SpecularButton';
import HoloCard from '../components/HoloCard';

// Swap this URL with your own local image import if you have one, e.g.:
// import cardImg from '../assets/dhc-pass.webp';
const CARD_IMAGE =
  'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=900&q=80';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Welcome to the Delhi High Court Portal');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 relative overflow-hidden flex flex-col">
      {/* Full-Page Interactive Ribbons Background */}
      <div className="fixed inset-0 z-0 opacity-60">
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

      {/* Minimal Top Bar matching Landing */}
      <header className="relative z-20 max-w-7xl w-full mx-auto px-6 md:px-8 pt-6 flex items-center justify-between pointer-events-none">
        <Link
          to="/welcome"
          className="flex items-center gap-3 pointer-events-auto group"
        >
          <Scale className="w-5 h-5 text-indigo-400" />
          <span className="h-4 w-px bg-zinc-800" />
          <span className="text-xs font-bold tracking-[0.22em] text-zinc-200 group-hover:text-white uppercase transition">
            DHC Registry
          </span>
        </Link>

        <Link
          to="/welcome"
          className="pointer-events-auto inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-white px-3 py-1.5 rounded-xl bg-zinc-900/70 border border-zinc-800 backdrop-blur-md transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back
        </Link>
      </header>

      {/* Main Split Content: HoloCard + Login Form */}
      <main className="relative z-10 flex-1 flex items-center justify-center p-6 pointer-events-none">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left: HoloCard */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="hidden lg:flex lg:col-span-5 flex-col items-center justify-center pointer-events-auto"
          >
            <HoloCard
              image={CARD_IMAGE}
              alt="Delhi High Court Registry"
              preset="bursts"
              foilColor="#e2e6ec"
              intensity={0.85}
              scale={1}
              edgeSparkle={0.8}
              frame={4}
              glare={0.5}
              tiltMax={14}
              hoverScale={1.04}
              radius={14}
              width={320}
              idle
              shadow
            />
          </motion.div>

          {/* Right: Login Card */}
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="lg:col-span-7 w-full max-w-md mx-auto pointer-events-auto"
          >
            <BorderGlow
              edgeSensitivity={30}
              glowColor="235 85 70"
              backgroundColor="#121216"
              borderRadius={24}
              glowRadius={38}
              glowIntensity={0.9}
              coneSpread={25}
              animated={false}
              colors={['#3847ff', '#7c84ff', '#c7cbff']}
              fillOpacity={0.35}
              className="w-full"
            >
              <div className="p-8 space-y-6">
                {/* Original Amber Logo Header */}
                <div className="text-center space-y-2">
                  <div className="w-12 h-12 bg-amber-500/15 text-amber-400 rounded-xl flex items-center justify-center mx-auto mb-3">
                    <Scale className="w-7 h-7" />
                  </div>
                  <h1 className="text-xl font-bold tracking-wide text-white">
                    DELHI HIGH COURT
                  </h1>
                  <p className="text-xs text-zinc-400 font-medium">
                    Employee &amp; Intern Task Tracker
                  </p>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                      Official Email
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="admin@delhihighcourt.nic.in"
                        className="w-full pl-10 pr-4 py-3 bg-zinc-950/90 border border-zinc-800 rounded-xl text-sm text-white placeholder-zinc-600 focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 outline-none transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5" />
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-4 py-3 bg-zinc-950/90 border border-zinc-800 rounded-xl text-sm text-white placeholder-zinc-600 focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 outline-none transition"
                      />
                    </div>
                  </div>

                  <div className="pt-2">
                    <SpecularButton
                      type="submit"
                      disabled={loading}
                      size="md"
                      radius={14}
                      tint="#ffffff"
                      tintOpacity={0.05}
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
                      proximity={250}
                      className="w-full"
                    >
                      <span>
                        {loading ? 'Signing in...' : 'Sign In to Portal'}
                      </span>
                      {!loading && <ArrowRight className="w-4 h-4" />}
                    </SpecularButton>
                  </div>
                </form>
              </div>
            </BorderGlow>
          </motion.div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-5 px-6 text-center text-xs text-zinc-600 pointer-events-none">
        Delhi High Court • Authorized Personnel Only
      </footer>
    </div>
  );
}