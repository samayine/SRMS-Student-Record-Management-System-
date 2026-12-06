import { NavLink } from 'react-router-dom';
import Logo from '../../../assets/Logo.png';
import { FaHome, FaClipboard, FaCalendarAlt, FaClock, FaInfoCircle, FaChartBar } from 'react-icons/fa';

const navItems = [
  { to: '/teacher/dashboard', label: 'Dashboard', icon: FaHome, end: true },
  { to: '/teacher/dashboard/inputgrade', label: 'Input Grade', icon: FaClipboard },
  { to: '/teacher/dashboard/examschedule', label: 'Exam Schedule', icon: FaCalendarAlt },
  { to: '/teacher/dashboard/myschedule', label: 'My Schedule', icon: FaClock },
  { to: '/teacher/dashboard/performance', label: 'Performance', icon: FaChartBar },
  { to: '/teacher/dashboard/aboutus', label: 'About Us', icon: FaInfoCircle },
];

function SideBar() {
  return (
    <aside className="w-64 shrink-0 bg-white border-r shadow-lg flex flex-col p-6">
      <div className="flex flex-col items-center">
        <div className="flex items-center mb-6">
          <img
            src={Logo}
            alt="SRMS Logo"
            className="w-10 h-10 object-cover"
          />
          <h1 className="text-custom-blue font-bold text-2xl ml-3">SRMS</h1>
        </div>
      </div>

      <nav className="flex flex-col flex-grow">
        <ul className="space-y-2">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center p-3 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-teal-500 text-white font-semibold'
                      : 'text-gray-600 hover:text-teal-500 hover:bg-gray-100'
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
}

export default SideBar;
