import PropTypes from "prop-types";
import "../Styles/Header.css";

import SchoolLogo from "../../../assets/Logo.png";
import { FaSearch } from "react-icons/fa";
import studentIcon from "../../../assets/Vector.png";

const Header = ({ userName, pageTitle }) => {
  return (
    <header className="w-full h-16 bg-white px-6 fixed top-0 left-0 flex items-center justify-between border-b shadow-sm z-20">
      <div className="flex items-center">
        <img
          src={SchoolLogo}
          alt="SRMS Logo"
          className="w-9 h-9 object-cover"
        />
        <h1 className="text-custom-blue text-xl font-bold ml-3">SRMS</h1>
      </div>
      {/* Page Title */}
      <h2 className="text-lg font-semibold text-gray-800">{pageTitle}</h2>

      {/* Search Input */}
      <div className="relative w-1/3 hidden sm:block">
        <input
          type="text"
          placeholder="Search"
          className="border border-gray-300 rounded-lg py-1.5 px-3 w-full pl-9 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <FaSearch className="absolute top-1/2 left-3 transform -translate-y-1/2 text-gray-500" />
      </div>

      {/* User Profile */}
      <div className="flex items-center space-x-3">
        <img src={studentIcon} alt="User" className="rounded-full w-9 h-9" />
        <span className="text-gray-700 font-medium">{userName}</span>
      </div>
    </header>
  );
};

Header.propTypes = {
  userName: PropTypes.string.isRequired,
  pageTitle: PropTypes.string.isRequired,
};

export default Header;
