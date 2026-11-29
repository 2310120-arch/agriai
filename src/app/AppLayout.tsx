import {
  BarChart3,
  Calculator,
  CloudRain,
  Compass,
  Info,
  LayoutDashboard,
  Leaf,
  Menu,
  MessageSquare,
  Sprout,
  TrendingUp,
  User,
  X,
} from 'lucide-react';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { LanguageSwitcher } from './LanguageSwitcher';

const NAV_ITEMS = [
  { to: '/dashboard', key: 'nav.dashboard', icon: LayoutDashboard },
  { to: '/crop-recommendation', key: 'nav.cropRec', icon: Sprout },
  { to: '/disease-detection', key: 'nav.disease', icon: Leaf },
  { to: '/weather', key: 'nav.weather', icon: CloudRain },
  { to: '/market', key: 'nav.market', icon: TrendingUp },
  { to: '/profitability', key: 'nav.profitability', icon: Calculator },
  { to: '/assistant', key: 'nav.assistant', icon: MessageSquare },
  { to: '/profile', key: 'nav.profile', icon: User },
  { to: '/about', key: 'nav.about', icon: Info },
];

export function AppLayout() {
  const { t } = useTranslation();
  const location = useLocation();
  const sidebarOpen = useAppStore((s) => s.sidebarOpen);
  const setSidebarOpen = useAppStore((s) => s.setSidebarOpen);
  const geminiConfigured = useAppStore((s) => s.geminiConfigured);
  const setGeminiConfigured = useAppStore((s) => s.setGeminiConfigured);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname, setSidebarOpen]);

  useEffect(() => {
    fetch('/api/health')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && typeof data.geminiConfigured === 'boolean') {
          setGeminiConfigured(data.geminiConfigured);
        }
      })
      .catch(() => {
        setGeminiConfigured(false);
      });
  }, [setGeminiConfigured]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && sidebarOpen) {
        setSidebarOpen(false);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sidebarOpen, setSidebarOpen]);

  const currentNav = NAV_ITEMS.find((item) => item.to === location.pathname);

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white border-r border-[#E2E8DF]">
      <div>
        <div className="flex items-center justify-between px-5 h-16 border-b border-[#F1F5EE]">
          <Link
            to="/"
            className="flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-[#14532D] whitespace-nowrap"
          >
            <span className="h-8 w-8 rounded-lg bg-[#14532D] text-white flex items-center justify-center shrink-0">
              <Compass className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>{t('brand')}</span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation menu"
            className="lg:hidden p-1.5 rounded-lg text-[#4B5563] hover:bg-[#F1F5EE] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Primary workspace navigation" className="p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#14532D] text-white'
                      : 'text-[#374151] hover:bg-[#F1F5EE] hover:text-[#14532D]'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{t(item.key)}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-[#F1F5EE] space-y-2.5">
        <div className="rounded-xl bg-[#F8FAF5] border border-[#E2E8DF] p-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#14532D]">
            <BarChart3 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{geminiConfigured ? t('common.aiReadyGlobal') : t('common.demoModeGlobal')}</span>
          </div>
          <p className="text-[11px] text-[#4B5563] mt-1 leading-relaxed">
            {t('common.noPartnership')}
          </p>
        </div>
        <Link
          to="/"
          className="block text-center rounded-lg border border-[#D1D9CE] px-3 py-2 text-xs font-medium text-[#374151] hover:bg-[#F1F5EE] transition-colors"
        >
          {t('common.backToHome')}
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAF5] text-[#1F2937]">
      {/* Desktop Persistent 256px Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {sidebarContent}
      </aside>

      {/* Mobile / Tablet Slide-over Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-[#1F2937]/40 backdrop-blur-[1px]"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 w-72 max-w-[85vw] z-10 shadow-xl">
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="lg:pl-64 flex flex-col min-h-screen">
        <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-sm border-b border-[#E2E8DF] px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 rounded-lg text-[#374151] hover:bg-[#F1F5EE] cursor-pointer"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <p className="text-sm font-display font-semibold text-[#1F2937] truncate">
                {currentNav ? t(currentNav.key) : t('brand')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <span
              className={`hidden sm:inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                geminiConfigured
                  ? 'bg-[#DCFCE7] border-[#86EFAC] text-[#14532D]'
                  : 'bg-[#FEF9C3] border-[#FDE047] text-[#713F12]'
              }`}
            >
              {geminiConfigured ? t('common.aiReadyGlobal') : t('common.demoModeGlobal')}
            </span>

            <LanguageSwitcher />

            <Link
              to="/profile"
              aria-label={t('nav.profile')}
              className="inline-flex items-center justify-center h-9 w-9 rounded-lg border border-[#D1D9CE] bg-white text-[#14532D] hover:bg-[#F1F5EE] transition-colors shrink-0"
            >
              <User className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
