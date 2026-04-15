import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useTheme } from "../hooks/useTheme";
import { ActionIcon, BrandIcon, EditorIcon, HistoryIcon, LogoutIcon, UserIcon } from "./IconLibrary";

const Header = ({ onLogout }) => {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const toggleLabel = isDark ? "Switch to light theme" : "Switch to dark theme";

  return (
    <header className="app-header">
      <div className="brand">
        <BrandIcon className="brand-icon" size={26} />
        <div>
          <h1>Cloud Screenshot Studio</h1>
          <p className="tagline">Capture · Edit · Cloud save</p>
        </div>
      </div>
      <nav className="header-nav">
        <Link to="/" className="nav-link">
          <EditorIcon className="nav-icon" size={18} />
          <span>Editor</span>
        </Link>
        <Link to="/history" className="nav-link">
          <HistoryIcon className="nav-icon" size={18} />
          <span>History</span>
        </Link>
      </nav>
      <button
        type="button"
        className="ghost-button theme-toggle"
        onClick={toggleTheme}
        aria-label={toggleLabel}
      >
        <ActionIcon name={isDark ? "sun" : "moon"} size={20} />
      </button>
      <div className="profile">
        <div className="profile-avatar">
          <UserIcon size={22} />
        </div>
        <div>
          <span className="greeting">{user ? `Hi, ${user.name}` : "Welcome"}</span>
          <p className="status">Capture · Edit · Cloud save</p>
        </div>
        <button className="ghost-button icon-button" onClick={onLogout}>
          <LogoutIcon className="nav-icon" size={18} />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
};

export default Header;
