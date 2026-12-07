import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { FaBars, FaSignOutAlt, FaTimes } from "react-icons/fa";
import { useAuth } from "../../context/authHelpers";
import Logo from "../../assets/Logo.png";

const ACCENT_THEMES = {
  blue: {
    activeNav: "bg-custom-blue text-white shadow-sm",
    hoverNav: "text-gray-600 hover:bg-blue-50 hover:text-custom-blue",
    badge: "bg-blue-100 text-custom-blue",
    headerBorder: "border-b border-gray-200",
  },
  teal: {
    activeNav: "bg-teal-600 text-white shadow-sm",
    hoverNav: "text-gray-600 hover:bg-teal-50 hover:text-teal-700",
    badge: "bg-teal-100 text-teal-800",
    headerBorder: "border-b border-gray-200",
  },
};

function getInitials(name) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function UserBadge({ userName, avatarSrc }) {
  return (
    <>
      {avatarSrc ? (
        <img
          src={avatarSrc}
          alt={userName}
          className="w-8 h-8 rounded-full object-cover border border-gray-200"
        />
      ) : (
        <span className="w-8 h-8 rounded-full bg-custom-blue text-white text-xs font-semibold flex items-center justify-center">
          {getInitials(userName)}
        </span>
      )}
      <span className="text-sm font-medium text-gray-700 hidden sm:inline">
        {userName}
      </span>
    </>
  );
}

UserBadge.propTypes = {
  userName: PropTypes.string.isRequired,
  avatarSrc: PropTypes.string,
};

/**
 * Shared responsive shell providing a fixed desktop sidebar, mobile slide-over
 * navigation drawer, top bar with active page title, and role sign-out link.
 */
function DashboardLayout({
  roleLabel,
  userName,
  avatarSrc,
  navItems,
  pageTitle,
  accent = "blue",
  onProfileClick,
  children,
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const theme = ACCENT_THEMES[accent] || ACCENT_THEMES.blue;

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [drawerOpen]);

  const activeNavItem =
    navItems.find((item) =>
      item.end
        ? location.pathname === item.to
        : location.pathname.startsWith(item.to)
    ) || navItems[0];

  const resolvedTitle = pageTitle || activeNavItem?.label || `${roleLabel} Portal`;

  const renderNavContent = () => (
    <div className="flex flex-col h-full bg-white border-r border-gray-200">
      <div className="h-16 px-5 flex items-center justify-between border-b border-gray-200 shrink-0">
        <div className="flex items-center gap-3">
          <img src={Logo} alt="SRMS Logo" className="w-9 h-9 object-cover" />
          <div>
            <span className="text-xl font-bold text-custom-blue tracking-tight block leading-none">
              SRMS
            </span>
            <span className="text-xs text-gray-500">{roleLabel} Portal</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          aria-label="Close navigation menu"
          className="lg:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100"
        >
          <FaTimes />
        </button>
      </div>

      <nav aria-label={`${roleLabel} navigation`} className="flex-1 overflow-y-auto p-4">
        <ul className="space-y-1.5">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive ? theme.activeNav : theme.hoverNav
                  }`
                }
              >
                <Icon className="text-base shrink-0" />
                <span>{label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-4 border-t border-gray-200 shrink-0">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors"
        >
          <FaSignOutAlt className="text-base shrink-0" />
          <span>Switch Role / Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100 flex print:bg-white print:block">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 z-20 print:hidden">
        {renderNavContent()}
      </aside>

      {/* Mobile slide-over drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex print:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-64 max-w-[80vw] h-full z-50 shadow-xl">
            {renderNavContent()}
          </aside>
        </div>
      )}

      {/* Main content area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0 min-h-screen print:pl-0 print:min-h-0">
        <header
          className={`sticky top-0 z-10 h-16 bg-white ${theme.headerBorder} px-4 sm:px-6 flex items-center justify-between gap-4 print:hidden`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100"
            >
              <FaBars />
            </button>
            <h1 className="text-lg sm:text-xl font-semibold text-gray-900 truncate">
              {resolvedTitle}
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span
              className={`hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${theme.badge}`}
            >
              {roleLabel}
            </span>
            {onProfileClick ? (
              <button
                type="button"
                onClick={onProfileClick}
                aria-label="Open profile settings"
                className="flex items-center gap-2.5 rounded-full py-1 pl-1 pr-3 hover:bg-gray-100 transition-colors"
              >
                <UserBadge userName={userName} avatarSrc={avatarSrc} />
              </button>
            ) : (
              <div className="flex items-center gap-2.5">
                <UserBadge userName={userName} avatarSrc={avatarSrc} />
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 print:p-0">{children}</main>
      </div>
    </div>
  );
}

DashboardLayout.propTypes = {
  roleLabel: PropTypes.string.isRequired,
  userName: PropTypes.string.isRequired,
  avatarSrc: PropTypes.string,
  navItems: PropTypes.arrayOf(
    PropTypes.shape({
      to: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      icon: PropTypes.elementType.isRequired,
      end: PropTypes.bool,
    })
  ).isRequired,
  pageTitle: PropTypes.string,
  accent: PropTypes.oneOf(["blue", "teal"]),
  onProfileClick: PropTypes.func,
  children: PropTypes.node.isRequired,
};

export default DashboardLayout;
