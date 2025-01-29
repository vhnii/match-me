import React from 'react';
import { Link } from 'react-router-dom';
import './Header.css';

function Header() {
    return (
        <header className="header">
            <nav>
                <Link to="/register" className="nav-link">Register</Link>
                <Link to="/login" className="nav-link">Login</Link>
                <Link to="/profile" className="nav-link">Profile</Link>
            </nav>
        </header>
    );
}

export default Header;