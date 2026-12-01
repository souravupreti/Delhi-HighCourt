import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import CardNav from './CardNav';
import Ribbons from './Ribbons';

const dhcLogo =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23f59e0b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z'/%3E%3Cpath d='m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z'/%3E%3Cpath d='M7 21h10'/%3E%3Cpath d='M12 3v18'/%3E%3Cpath d='M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2'/%3E%3C/svg%3E";

// Bridges CardNav's `href` prop to React Router's `to` prop (no page reloads)
const RouterLink = ({ href, ...props }) => <Link to={href} {...props} />;

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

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
      links: [{ label: 'Sign Out', onClick: handleLogout }],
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
    </div>
  );
}