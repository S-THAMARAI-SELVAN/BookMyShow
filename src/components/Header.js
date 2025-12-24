import React from 'react';
import { Link } from 'react-router-dom';
import './Header.css';

const Header = () => {
  return (
    <header className="header">
      <div className="header__content">
        <Link to="/" className="header__logo">InstaClone</Link>
        <nav className="header__nav">
          <Link to="/" className="header__nav-link">Home</Link>
          <Link to="/profile" className="header__nav-link">Profile</Link>
        </nav>
      </div>
    </header>
  );
};

export default Header;