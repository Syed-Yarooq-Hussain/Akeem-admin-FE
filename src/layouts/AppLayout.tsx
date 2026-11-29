import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import {
  Activity,
  BriefcaseBusiness,
  ChartNoAxesCombined,
  ChevronDown,
  ChevronLeft,
  Globe2,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Moon,
  Search,
  Settings,
  Sun,
  Users,
  X,
  Bell,
} from "lucide-react";
import { navItems } from "../constants/websites";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useWebsiteFilter } from "../context/WebsiteContext";
import { useWebsites, useDashboardStats } from "../hooks/useData";
import { Select } from "../components/ui";

const iconMap = {
  layout: LayoutDashboard,
  globe: Globe2,
  messages: MessageSquareText,
  briefcase: BriefcaseBusiness,
  users: Users,
  chart: ChartNoAxesCombined,
  settings: Settings,
};

export function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [search, setSearch] = useState("");
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const { websiteId, setWebsiteId } = useWebsiteFilter();
  const { data: websites = [] } = useWebsites();
  const activity = useDashboardStats(websiteId);
  const location = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    const dedicatedId = location.pathname.match(/^\/dashboard\/websites\/([^/]+)$/)?.[1];
    if (dedicatedId) setWebsiteId(dedicatedId);
  }, [location.pathname, setWebsiteId]);
  const currentTitle =
    navItems.find(
      (item) =>
        location.pathname === item.path ||
        (item.path !== "/dashboard" && location.pathname.startsWith(item.path)),
    )?.label || "Website overview";

  const sidebar = (
    <aside
      className={`flex h-full flex-col border-r border-line bg-white transition-all dark:border-slate-800 dark:bg-slate-900 ${collapsed ? "w-[76px]" : "w-[250px]"}`}
    >
      <div
        className={`flex h-[72px] items-center border-b border-line px-5 dark:border-slate-800 ${collapsed ? "justify-center px-2" : "gap-3"}`}
      >
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand text-white">
          <Activity size={19} />
        </div>
        {!collapsed && (
          <div>
            <p className="font-bold tracking-tight text-ink dark:text-white">
              Control<span className="text-brand">Hub</span>
            </p>
            <p className="text-[10px] font-medium uppercase tracking-[.15em] text-slate-400">
              Admin workspace
            </p>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          aria-label="Toggle sidebar"
          className={`ml-auto rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 ${collapsed ? "hidden" : ""}`}
        >
          <ChevronLeft size={17} />
        </button>
      </div>
      {collapsed && (
        <button
          onClick={() => setCollapsed(false)}
          aria-label="Expand sidebar"
          className="mx-auto mt-3 rounded-lg p-2 text-slate-400 hover:bg-slate-100"
        >
          <ChevronLeft size={17} className="rotate-180" />
        </button>
      )}
      <nav className="flex-1 space-y-1 px-3 py-5">
        {navItems.map((item) => {
          const Icon = iconMap[item.icon as keyof typeof iconMap];
          return (
            <NavLink
              key={item.path}
              to={item.path}
              title={collapsed ? item.label : undefined}
              onClick={() => setMobileOpen(false)}
              end={item.path === "/dashboard"}
              className={({ isActive }) =>
                `flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition ${isActive ? "bg-brand-soft text-brand dark:bg-brand/20 dark:text-violet-300" : "text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"} ${collapsed ? "justify-center px-2" : ""}`
              }
            >
              <Icon size={18} strokeWidth={1.8} />
              {!collapsed && item.label}
            </NavLink>
          );
        })}
      </nav>
      <div
        className={`border-t border-line p-3 dark:border-slate-800 ${collapsed ? "hidden" : ""}`}
      >
        <div className="flex items-center gap-3 rounded-lg bg-slate-50 p-3 dark:bg-slate-800/70">
          <div className="grid h-9 w-9 place-items-center rounded-full bg-violet-100 text-sm font-semibold text-violet-700">
            {(user?.name || user?.email || "A").slice(0, 1).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ink dark:text-white">
              {user?.name || "Administrator"}
            </p>
            <p className="truncate text-xs text-muted dark:text-slate-400">
              {user?.email}
            </p>
          </div>
          <button
            title="Log out"
            onClick={logout}
            className="text-slate-400 hover:text-rose-600"
          >
            <LogOut size={17} />
          </button>
        </div>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen bg-[#f7f8fc] dark:bg-slate-950">
      <div className="fixed inset-y-0 left-0 z-30 hidden lg:block">
        {sidebar}
      </div>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-slate-950/40"
          />
          <div className="relative h-full w-[280px]">
            {sidebar}
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-5 rounded p-1 text-slate-500"
            >
              <X size={20} />
            </button>
          </div>
        </div>
      )}
      <div
        className={`min-h-screen transition-[padding] ${collapsed ? "lg:pl-[76px]" : "lg:pl-[250px]"}`}
      >
        <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between gap-4 border-b border-line bg-white/90 px-4 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90 sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <button
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
            <div className="hidden text-sm text-slate-400 sm:block">
              Workspace <span className="mx-1">/</span>
              <span className="font-semibold text-ink dark:text-slate-100">
                {currentTitle}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <label className="hidden items-center gap-2 rounded-lg border border-line bg-white px-2.5 dark:border-slate-700 dark:bg-slate-900 md:flex">
              <Globe2 size={16} className="text-slate-400" />
              <Select
                aria-label="Filter by website"
                value={websiteId}
                onChange={(event) => {
                  setWebsiteId(event.target.value);
                  if (/\/websites\/[^/]+$/.test(location.pathname))
                    navigate(
                      event.target.value === "all"
                        ? "/dashboard"
                        : "/dashboard/websites/" + event.target.value,
                    );
                }}
                className="max-w-[170px] border-0 bg-transparent px-1 focus:ring-0"
              >
                <option value="all">All websites</option>
                {websites.map((site) => (
                  <option key={site.id} value={String(site.id)}>
                    {site.name}
                  </option>
                ))}
              </Select>
            </label>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                navigate(
                  `/dashboard/contacts?search=${encodeURIComponent(search)}`,
                );
              }}
              className="hidden h-10 items-center gap-2 rounded-lg border border-line px-3 lg:flex dark:border-slate-700"
            >
              <Search size={16} className="text-slate-400" />
              <input
                aria-label="Search contacts"
                maxLength={100}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search..."
                className="w-28 bg-transparent text-sm outline-none placeholder:text-slate-400 xl:w-36"
              />
            </form>
            <button
              onClick={() => setNotificationOpen(!notificationOpen)}
              aria-label="Notifications"
              className="relative rounded-lg p-2.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Bell size={18} />
            </button>
            {notificationOpen && (
              <div className="absolute right-20 top-16 z-50 w-64 rounded-xl border border-line bg-white p-4 text-sm shadow-lg dark:border-slate-700 dark:bg-slate-900">
                <p className="font-semibold">Recent activity</p>
                {activity.isPending ? (
                  <p className="mt-2 text-muted">Loading activity…</p>
                ) : activity.isError ? (
                  <p className="mt-2 text-muted">Activity unavailable.</p>
                ) : (
                  <div className="mt-3 grid gap-2">
                    <NavLink
                      onClick={() => setNotificationOpen(false)}
                      to="/dashboard/contacts"
                    >
                      {activity.data?.totalContacts ?? 0} contact submissions
                    </NavLink>
                    <NavLink
                      onClick={() => setNotificationOpen(false)}
                      to="/dashboard/applications"
                    >
                      {activity.data?.totalApplications ?? 0} job applications
                    </NavLink>
                  </div>
                )}
              </div>
            )}
            <button
              onClick={toggle}
              aria-label="Toggle theme"
              className="rounded-lg p-2.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <div className="hidden h-8 w-px bg-line dark:bg-slate-700 sm:block" />
            <button
              aria-label="Account settings"
              onClick={() => navigate("/dashboard/settings")}
              className="hidden items-center gap-2 rounded-lg px-2 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 sm:flex"
            >
              <span className="grid h-7 w-7 place-items-center rounded-full bg-brand-soft text-xs font-bold text-brand">
                {(user?.name || user?.email || "A").slice(0, 1).toUpperCase()}
              </span>
              <span className="hidden xl:inline">{user?.name || "Admin"}</span>
              <ChevronDown size={14} />
            </button>
          </div>
        </header>
        <main className="mx-auto max-w-[1600px] px-4 py-6 sm:px-7 sm:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
