import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  FilePlus2,
  History,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Map,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Recycle,
  Tags,
  Truck,
  User,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import NotificationDropdown from '../components/NotificationDropdown';

const NAV_GROUPS = {
  admin: [
    {
      group: 'Operations',
      items: [
        ['/admin', 'Overview', LayoutDashboard, true],
        ['/admin/complaints', 'Complaints', ClipboardList],
        ['/admin/map', 'Live Map', Map],
        ['/admin/analytics', 'Analytics', BarChart3],
      ],
    },
    {
      group: 'Management',
      items: [
        ['/admin/citizens', 'Manage Citizens', Users],
        ['/admin/teams', 'Manage Teams', Truck],
        ['/admin/categories', 'Waste Categories', Tags],
      ],
    },
    {
      group: 'Account',
      items: [
        ['/admin/notifications', 'Notifications', Bell],
        ['/admin/profile', 'Profile', User],
      ],
    },
  ],
  citizen: [
    {
      group: 'Workspace',
      items: [
        ['/citizen', 'Dashboard', LayoutDashboard, true],
        ['/citizen/submit', 'Report Waste', FilePlus2],
        ['/citizen/complaints', 'My Complaints', ClipboardList],
        ['/citizen/map', 'Map', Map],
      ],
    },
    {
      group: 'Account',
      items: [
        ['/citizen/notifications', 'Notifications', Bell],
        ['/citizen/profile', 'Profile', User],
      ],
    },
  ],
  team: [
    {
      group: 'Field Operations',
      items: [
        ['/team', 'Dashboard', LayoutDashboard, true],
        ['/team/tasks', 'Assigned Tasks', ListChecks],
        ['/team/history', 'Completed History', History],
        ['/team/map', 'Map', Map],
      ],
    },
    {
      group: 'Account',
      items: [
        ['/team/notifications', 'Notifications', Bell],
        ['/team/profile', 'Profile', User],
      ],
    },
  ],
};

const ROUTE_META = {
  '/admin': ['Overview', 'Municipal operations summary and live metrics'],
  '/admin/complaints': ['Complaints', 'Review, prioritize, and dispatch reports'],
  '/admin/map': ['Live Map', 'Geospatial distribution of city incidents'],
  '/admin/analytics': ['Analytics', 'Category breakdown, trends, and crew efficiency'],
  '/admin/citizens': ['Manage Citizens', 'Registered citizen accounts and status'],
  '/admin/teams': ['Manage Teams', 'Collection fleets, zones, and availability'],
  '/admin/categories': ['Waste Categories', 'Incident classification rules and state'],
  '/admin/notifications': ['Notifications', 'Recent operational alerts and updates'],
  '/admin/profile': ['Profile', 'Personal details and account preferences'],

  '/citizen': ['Dashboard', 'Your waste reporting activity and updates'],
  '/citizen/submit': ['Report Waste', 'Submit incident details, coordinates, and photo'],
  '/citizen/complaints': ['My Complaints', 'Track your submitted reports and progress'],
  '/citizen/map': ['Map', 'Map view of your reported waste incidents'],
  '/citizen/notifications': ['Notifications', 'Updates on your incident submissions'],
  '/citizen/profile': ['Profile', 'Manage contact and address details'],

  '/team': ['Dashboard', 'Active field dispatch summary and priorities'],
  '/team/tasks': ['Assigned Tasks', 'Open collection orders assigned to your crew'],
  '/team/history': ['Completed History', 'Archive of resolved field work orders'],
  '/team/map': ['Map', 'Geospatial view of assigned cleanup sites'],
  '/team/notifications': ['Notifications', 'Dispatch alerts and status updates'],
  '/team/profile': ['Profile', 'Crew leader contact and zone settings'],
};

const ROLE_BADGE = {
  citizen: { label: 'Citizen', cls: 'bg-[#10B981]/10 text-[#34D399] border-[#10B981]/25' },
  admin: { label: 'Administrator', cls: 'bg-sky-500/10 text-sky-300 border-sky-500/25' },
  team: { label: 'Collection Crew', cls: 'bg-[#F59E0B]/10 text-amber-300 border-[#F59E0B]/25' },
};

function resolveMeta(pathname, role) {
  if (ROUTE_META[pathname]) return ROUTE_META[pathname];
  if (pathname.includes('/complaints/') || pathname.includes('/tasks/')) {
    return ['Incident Details', 'Full timeline, location map, and status controls'];
  }
  return ROLE_BADGE[role]?.label ? [`${ROLE_BADGE[role].label} Portal`, 'Smart Waste Management System'] : ['Dashboard', ''];
}

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const nav = useNavigate();
  const { pathname } = useLocation();

  const base = '/' + user.role;
  const groups = NAV_GROUPS[user.role] || [];
  const [pageTitle, pageDesc] = resolveMeta(pathname, user.role);
  const badge = ROLE_BADGE[user.role] || ROLE_BADGE.citizen;
  const initials = (user.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  useEffect(() => {
    const onOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const renderSidebar = (isCollapsed = false) => (
    <div className="flex h-full flex-col bg-[#101614] text-[#F3F7F4] select-none">
      {/* Brand header */}
      <div
        className={`flex h-16 shrink-0 items-center border-b border-[#26352D] ${
          isCollapsed ? 'justify-center px-2' : 'justify-between px-4'
        }`}
      >
        <Link to={base} className="flex items-center gap-2.5 min-w-0" onClick={() => setMobileOpen(false)}>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#10B981]/30 bg-[#10B981]/15 text-[#10B981]">
            <Recycle className="h-5 w-5" />
          </div>
          {!isCollapsed && (
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-bold tracking-tight text-[#F3F7F4]">SWMS</span>
                <span className="rounded bg-[#1B2520] border border-[#26352D] px-1.5 py-0.2 text-[10px] font-medium text-[#34D399]">
                  OPS
                </span>
              </div>
              <p className="truncate text-[11px] text-[#9CAFA4]">Smart Waste Management</p>
            </div>
          )}
        </Link>
      </div>

      {/* Navigation groups */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-4 space-y-5" aria-label="Sidebar Navigation">
        {groups.map((grp) => (
          <div key={grp.group} className="space-y-1">
            {!isCollapsed && (
              <div className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[#9CAFA4]/65">
                {grp.group}
              </div>
            )}
            {grp.items.map(([to, label, Icon, end]) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                title={isCollapsed ? label : undefined}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `group relative flex items-center rounded-lg text-[13px] font-medium transition-colors ${
                    isCollapsed ? 'justify-center px-2 py-2.5' : 'gap-3 px-3 py-2'
                  } ${
                    isActive
                      ? 'bg-[#10B981]/12 text-[#34D399] border border-[#10B981]/25'
                      : 'text-[#9CAFA4] border border-transparent hover:bg-[#1B2520] hover:text-[#F3F7F4]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && !isCollapsed && (
                      <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r bg-[#10B981]" />
                    )}
                    <Icon
                      className={`h-4 w-4 shrink-0 transition-colors ${
                        isActive ? 'text-[#10B981]' : 'text-[#9CAFA4] group-hover:text-[#F3F7F4]'
                      }`}
                    />
                    {!isCollapsed && <span className="truncate">{label}</span>}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* Bottom user profile & logout */}
      <div className="border-t border-[#26352D] p-2.5 space-y-2 bg-[#0E1412]">
        <Link
          to={`${base}/profile`}
          onClick={() => setMobileOpen(false)}
          title={isCollapsed ? `${user.name} (${user.email})` : undefined}
          className={`flex items-center rounded-lg border border-[#26352D]/80 bg-[#151D19] hover:border-[#34493E] transition-colors ${
            isCollapsed ? 'justify-center p-2' : 'gap-2.5 px-2.5 py-2'
          }`}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#10B981]/15 border border-[#10B981]/30 text-xs font-semibold text-[#34D399]">
            {initials}
          </div>
          {!isCollapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-[#F3F7F4]">{user.name}</p>
              <p className="truncate text-[11px] text-[#9CAFA4]">{user.email}</p>
            </div>
          )}
        </Link>

        <button
          onClick={() => {
            logout();
            nav('/login');
          }}
          title={isCollapsed ? 'Sign out' : undefined}
          className={`flex w-full items-center rounded-lg text-xs font-medium text-[#9CAFA4] hover:bg-[#EF4444]/10 hover:text-red-300 transition-colors ${
            isCollapsed ? 'justify-center py-2' : 'gap-2.5 px-3 py-2'
          }`}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!isCollapsed && <span>Sign out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className={`min-h-screen bg-[#0B0F0E] flex flex-col transition-all duration-200 ${collapsed ? 'lg:pl-[72px]' : 'lg:pl-64'}`}>
      {/* Desktop fixed left sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 hidden border-r border-[#26352D] lg:block transition-all duration-200 ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        {renderSidebar(collapsed)}
      </aside>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="fixed inset-y-0 left-0 w-64 border-r border-[#26352D] shadow-card-hover">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-4 z-10 rounded-lg p-1.5 text-[#9CAFA4] hover:bg-[#1B2520] hover:text-[#F3F7F4]"
              aria-label="Close sidebar"
            >
              <X className="h-4 w-4" />
            </button>
            {renderSidebar(false)}
          </div>
        </div>
      )}

      {/* Top Header */}
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[#26352D] bg-[#0B0F0E]/90 px-4 backdrop-blur-md sm:px-6">
        <div className="flex items-center gap-3 min-w-0">
          <button
            className="rounded-lg border border-[#26352D] bg-[#151D19] p-2 text-[#9CAFA4] hover:bg-[#1B2520] hover:text-[#F3F7F4] lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
          >
            <Menu className="h-4 w-4" />
          </button>

          <button
            className="hidden lg:inline-flex rounded-lg border border-[#26352D] bg-[#151D19] p-1.5 text-[#9CAFA4] hover:bg-[#1B2520] hover:text-[#F3F7F4] transition-colors"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs text-[#9CAFA4]">
              <Link to={base} className="hover:text-[#F3F7F4] transition-colors capitalize">
                {user.role}
              </Link>
              <ChevronRight className="h-3 w-3 text-[#9CAFA4]/60 shrink-0" />
              <span className="font-medium text-[#F3F7F4] truncate">{pageTitle}</span>
            </div>
            {pageDesc && (
              <p className="hidden md:block text-[11px] text-[#9CAFA4] truncate">{pageDesc}</p>
            )}
          </div>
        </div>

        {/* Right Header Controls */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <span className={`hidden sm:inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${badge.cls}`}>
            {badge.label}
          </span>

          <NotificationDropdown base={base} />

          <div className="h-5 w-px bg-[#26352D]" />

          {/* User Profile Dropdown */}
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setMenuOpen((o) => !o)}
              className="flex items-center gap-2 rounded-lg border border-[#26352D] bg-[#151D19] px-2 py-1.5 hover:bg-[#1B2520] hover:border-[#34493E] transition-colors"
              aria-expanded={menuOpen}
              aria-label="Open profile menu"
            >
              <div className="flex h-6 w-6 items-center justify-center rounded-md bg-[#10B981]/15 text-[11px] font-semibold text-[#34D399]">
                {initials}
              </div>
              <span className="hidden sm:block max-w-[120px] truncate text-xs font-medium text-[#F3F7F4]">
                {user.name}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-[#9CAFA4]" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 z-50 mt-2 w-52 overflow-hidden rounded-xl border border-[#26352D] bg-[#151D19] shadow-card-hover py-1">
                <div className="border-b border-[#26352D] px-3.5 py-2.5">
                  <p className="truncate text-xs font-semibold text-[#F3F7F4]">{user.name}</p>
                  <p className="truncate text-[11px] text-[#9CAFA4]">{user.email}</p>
                </div>
                <Link
                  to={`${base}/profile`}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 px-3.5 py-2 text-xs text-[#F3F7F4] hover:bg-[#1B2520] transition-colors"
                >
                  <User className="h-3.5 w-3.5 text-[#9CAFA4]" />
                  Profile Settings
                </Link>
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    logout();
                    nav('/login');
                  }}
                  className="flex w-full items-center gap-2.5 px-3.5 py-2 text-xs text-red-300 hover:bg-[#EF4444]/10 transition-colors"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-8 space-y-6">
        <Outlet />
      </main>
    </div>
  );
}
