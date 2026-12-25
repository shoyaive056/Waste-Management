import { Link, NavLink, Outlet } from 'react-router-dom';
import { ArrowRight, Recycle } from 'lucide-react';
import { HOME, useAuth } from '../contexts/AuthContext';

export default function PublicLayout() {
  const { user } = useAuth();
  const navLinkStyle = ({ isActive }) =>
    `text-xs sm:text-sm font-medium transition-colors ${
      isActive ? 'text-[#34D399]' : 'text-[#9CAFA4] hover:text-[#F3F7F4]'
    }`;

  return (
    <div className="flex min-h-screen flex-col bg-[#0B0F0E] text-[#F3F7F4]">
      <header className="sticky top-0 z-30 border-b border-[#26352D] bg-[#0B0F0E]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#10B981]/30 bg-[#10B981]/15 text-[#10B981]">
              <Recycle className="h-4 w-4" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold tracking-tight text-[#F3F7F4] group-hover:text-[#34D399] transition-colors">
                Smart Waste Management
              </span>
              <span className="text-[10px] font-medium uppercase tracking-wider text-[#9CAFA4]">
                Municipal Operations
              </span>
            </div>
          </Link>

          <nav className="flex items-center gap-4 sm:gap-6" aria-label="Public Navigation">
            <NavLink to="/about" className={navLinkStyle}>
              About
            </NavLink>
            <NavLink to="/contact" className={navLinkStyle}>
              Contact
            </NavLink>

            <div className="h-4 w-px bg-[#26352D]" />

            {user ? (
              <Link to={HOME[user.role]} className="btn-primary px-3.5 py-1.5 text-xs">
                Open Dashboard
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <div className="flex items-center gap-2.5">
                <NavLink
                  to="/login"
                  className="text-xs sm:text-sm font-medium text-[#9CAFA4] hover:text-[#F3F7F4] transition-colors"
                >
                  Sign In
                </NavLink>
                <Link to="/register" className="btn-primary px-3.5 py-1.5 text-xs">
                  Register
                </Link>
              </div>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-[#26352D] bg-[#101614]">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-md border border-[#10B981]/30 bg-[#10B981]/15 text-[#10B981]">
              <Recycle className="h-3.5 w-3.5" />
            </div>
            <span className="text-xs font-semibold text-[#F3F7F4]">SWMS Platform</span>
          </div>
          <p className="text-xs text-[#9CAFA4] text-center sm:text-right">
            © {new Date().getFullYear()} Smart Waste Management System. Environmental & Civic Operations.
          </p>
        </div>
      </footer>
    </div>
  );
}
