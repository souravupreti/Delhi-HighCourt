import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Scale,
  ArrowRight,
  CheckSquare,
  CalendarClock,
  Users,
  ShieldCheck,
  FileText,
  Monitor,
  Archive,
  Gavel,
} from 'lucide-react';
import MaskedHeading from '../components/MaskedHeading';
import BlurText from '../components/BlurText';
import TextType from '../components/TextType';
import SpecularButton from '../components/SpecularButton';
import AnimatedContent from '../components/AnimatedContent';
import Ribbons from '../components/Ribbons';
import PixelCard from '../components/PixelCard';
import SpotlightCard from '../components/SpotlightCard';

const FEATURES = [
  {
    icon: CheckSquare,
    title: 'Real-Time Task Pipeline',
    description:
      'Delegate court duties with clear priorities, due dates, and instant status tracking from Pending to Completed.',
  },
  {
    icon: CalendarClock,
    title: 'Effortless Attendance Logs',
    description:
      'Log daily work hours and case summaries in seconds, with instant filtering by date or staff member.',
  },
  {
    icon: Users,
    title: 'Unified Staff Directory',
    description:
      'Manage permanent staff, interns, and branch assignments in one place with quick access controls.',
  },
  {
    icon: ShieldCheck,
    title: 'Role-Based Oversight',
    description:
      'Dedicated administrative visibility for branch heads alongside a distraction-free workspace for court staff.',
  },
];

const BRANCH_CARDS = [
  {
    icon: Gavel,
    title: 'Judicial Branch',
    subtitle: 'Writ & Cause Lists',
  },
  {
    icon: FileText,
    title: 'Filing Section',
    subtitle: 'Digital Registry',
  },
  {
    icon: Monitor,
    title: 'IT & Admin',
    subtitle: 'Portal Oversight',
  },
  {
    icon: Archive,
    title: 'Record Room',
    subtitle: 'Case Archives',
  },
];

export default function Landing() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handlePrimaryAction = () => {
    navigate(user ? '/' : '/login');
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 relative overflow-x-hidden flex flex-col">
      {/* Full-Page Interactive Ribbons Background */}
      <div className="fixed inset-0 z-0 opacity-65">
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

      {/* Top Minimal Header */}
      <header className="relative z-30 max-w-7xl w-full mx-auto px-6 md:px-8 pt-6 flex items-center justify-between pointer-events-none">
        <div className="flex items-center gap-3 pointer-events-auto">
          <Scale className="w-5 h-5 text-indigo-400" />
          <span className="h-4 w-px bg-zinc-800" />
          <span className="text-xs font-bold tracking-[0.22em] text-zinc-200 uppercase">
            DHC Registry
          </span>
        </div>

        <div className="pointer-events-auto">
          <SpecularButton
            size="sm"
            radius={14}
            tint="#ffffff"
            tintOpacity={0.04}
            textColor="#f5f5f5"
            lineColor="#ffffff"
            baseColor="#525252"
            intensity={1}
            idleIntensity={0.35}
            shineSize={10}
            shineFade={34}
            thickness={1.2}
            glow={1}
            followMouse
            proximity={250}
            onClick={handlePrimaryAction}
          >
            <span>{user ? 'Dashboard' : 'Staff Sign In'}</span>
            <ArrowRight className="w-4 h-4" />
          </SpecularButton>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 min-h-[540px] flex items-center justify-center pointer-events-none">
        <div className="max-w-5xl w-full mx-auto px-6 md:px-8 py-16 text-center flex flex-col items-center space-y-6">
          <div className="w-full">
            <MaskedHeading
              text="DELHI HIGH COURT"
              mediaType="image"
              src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1600&q=80"
              fillScale={1.25}
              parallax={26}
              reveal="scale"
              trigger="view"
              spotlight={false}
              spotlightRadius={180}
              outline={false}
              duration={1.1}
              stagger={0.09}
              drift={18}
              hoverZoom={0}
              align="center"
              brightness={1.25}
              saturation={0}
              grayscale={true}
              outlineWidth={1}
              weight={700}
              tracking={-0.03}
              lineHeight={1.06}
              textScale={0.1}
            />
          </div>

          <div className="max-w-2xl mx-auto">
            <BlurText
              text="Internal task coordination, daily attendance logging, and branch oversight built for court staff and interns."
              effect="blur"
              animateBy="words"
              direction="top"
              staggerFrom="start"
              trigger="view"
              delay={120}
              stepDuration={0.35}
              blur={10}
              distance={40}
              className="text-lg sm:text-xl text-zinc-300 font-medium justify-center leading-relaxed"
              loop={false}
              focusOnHover={false}
            />
          </div>

          <div className="min-h-[36px] flex items-center justify-center text-sm font-mono text-indigo-300 bg-zinc-950/80 backdrop-blur-md border border-zinc-800 px-4 py-2 rounded-xl">
            <TextType
              text={[
                'Assign and monitor court tasks in real time',
                'Log daily attendance hours in 3 quick steps',
                'Manage active staff, interns, and branches',
              ]}
              typingSpeed={65}
              pauseDuration={1500}
              deletingSpeed={40}
              deleteMode="backspace"
              typeEffect="none"
              mistakes={0}
              cursorStyle="underscore"
              cursorGlide
              showCursor
              cursorColor="#7c84ff"
              prefixColor="#71717a"
              cursorBlinkDuration={0.5}
              cursorCharacter="_"
              prefix="> "
            />
          </div>

          <div className="pt-4 pointer-events-auto">
            <SpecularButton
              size="lg"
              radius={18}
              tint="#ffffff"
              tintOpacity={0.05}
              textColor="#f5f5f5"
              lineColor="#7c84ff"
              baseColor="#525252"
              intensity={1}
              idleIntensity={0.35}
              shineSize={10}
              shineFade={34}
              thickness={1.2}
              glow={1}
              followMouse
              proximity={250}
              onClick={handlePrimaryAction}
            >
              <span>{user ? 'Open Dashboard' : 'Enter Staff Portal'}</span>
              <ArrowRight className="w-5 h-5" />
            </SpecularButton>
          </div>
        </div>
      </section>

      {/* Main Content: Core Operations + PixelCard Branches Below */}
      <main className="relative z-10 max-w-5xl w-full mx-auto px-6 md:px-8 py-20 space-y-24 pointer-events-none">
        {/* Core Operations Section */}
        <section className="space-y-10">
          <AnimatedContent
            distance={80}
            direction="vertical"
            duration={0.8}
            ease="power3.out"
            blur={0}
            stagger={0.08}
            threshold={0.1}
          >
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-indigo-400">
                Core Operations
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                Built for speed, clarity, and daily accountability.
              </h2>
              <p className="text-base text-zinc-400 leading-relaxed">
                Replace scattered spreadsheets and manual registers with a single
                workspace where every branch tracks filings, tasks, and work
                hours in real time.
              </p>
            </div>
          </AnimatedContent>

          <AnimatedContent
            distance={60}
            direction="vertical"
            duration={0.8}
            ease="power3.out"
            blur={0}
            stagger={0.08}
            threshold={0.1}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pointer-events-auto">
              {FEATURES.map((feat) => (
                <SpotlightCard
                  key={feat.title}
                  theme="dark"
                  spotlightColor="#ffffff"
                  intensity={0.15}
                  spotlightSize={240}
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
                  <div className="p-2 space-y-2.5 h-full">
                    <feat.icon className="w-5 h-5 text-indigo-400" />
                    <h3 className="text-base font-bold text-white">
                      {feat.title}
                    </h3>
                    <p className="text-sm text-zinc-400 leading-relaxed">
                      {feat.description}
                    </p>
                  </div>
                </SpotlightCard>
              ))}
            </div>
          </AnimatedContent>
        </section>

        {/* Bottom Section: PixelCard Court Branches */}
        <section className="space-y-8">
          <AnimatedContent
            distance={60}
            direction="vertical"
            duration={0.8}
            ease="power3.out"
            blur={0}
            stagger={0.08}
            threshold={0.1}
          >
            <div className="text-center space-y-2">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-zinc-400">
                Active Departments
              </p>
              <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Hover to explore court branches
              </h3>
            </div>
          </AnimatedContent>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 place-items-center pointer-events-auto">
            {BRANCH_CARDS.map((branch) => (
              <PixelCard
                key={branch.title}
                colors={['#f8fafc', '#f1f5f9', '#cbd5e1']}
                glowColor="#cbd5e1"
                shape="square"
                origin="center"
                gap={5}
                pixelSize={2}
                speed={35}
                revealDuration={600}
                spotlight={0.5}
                glow={0.5}
                opacity={0.35}
                fade={0.7}
                trigger="hover"
                radius={24}
                clickPulse
                intro
                theme="dark"
              >
                <div className="relative z-10 flex flex-col items-center justify-center text-center p-6 space-y-3">
                  <branch.icon className="w-8 h-8 text-zinc-200" />
                  <div>
                    <p className="text-sm font-bold text-white">
                      {branch.title}
                    </p>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      {branch.subtitle}
                    </p>
                  </div>
                </div>
              </PixelCard>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-zinc-900 py-6 px-6 text-center text-xs text-zinc-500 pointer-events-none">
        Delhi High Court • Internal Work &amp; Attendance Registry • Authorized
        Staff Only
      </footer>
    </div>
  );
}