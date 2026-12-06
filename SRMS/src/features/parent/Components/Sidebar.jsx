import { NavLink } from "react-router-dom";
import "../Styles/Sidebar.css";
import {
  FaHome,
  FaClipboard,
  FaCalendarAlt,
  FaChartLine,
  FaMoneyCheckAlt,
  FaInfoCircle,
} from "react-icons/fa";

const navItems = [
  { to: "/parent", label: "Dashboard", icon: FaHome, end: true },
  { to: "/parent/grade", label: "Grade Result", icon: FaClipboard },
  { to: "/parent/exams", label: "Exam Schedule", icon: FaCalendarAlt },
  { to: "/parent/performance", label: "Performance", icon: FaChartLine },
  { to: "/parent/paymentstatus", label: "Payment Status", icon: FaMoneyCheckAlt },
  { to: "/parent/about", label: "About Us", icon: FaInfoCircle },
];

const Sidebar = () => {
  return (
    <aside className="sidebar w-64 bg-white border-r shadow-lg flex flex-col pt-4">
      <nav className="sidebar__nav flex flex-col flex-grow">
        <ul className="sidebar__list space-y-2 p-4">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <li key={to} className="sidebar__item">
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center p-3 rounded-lg transition-colors ${
                    isActive
                      ? "bg-blue-500 text-white font-semibold shadow-sm"
                      : "text-gray-600 hover:text-blue-500 hover:bg-blue-100"
                  }`
                }
              >
                <Icon className="mr-3" />
                <span>{label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;
