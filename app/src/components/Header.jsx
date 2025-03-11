import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Header.css';
import { useAuth } from '../context/AuthContext';

function Header() {
    const { isLoggedIn, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <header className="header">
            <nav>
                {isLoggedIn ? (
                    <>
                        <Link to="/profile" className="nav-link">Profile</Link>
                        <Link to="/chat" className="nav-link">Chat</Link>
                        <Link to="/" className="nav-link">Recommendations</Link>
                        <button onClick={handleLogout} className="nav-link logout-button">Logout</button>
                    </>
                ) : (
                    <>
                        <Link to="/register" className="nav-link">Register</Link>
                        <Link to="/login" className="nav-link">Login</Link>
                    </>
                )}
            </nav>
        </header>
    );
}

export default Header;