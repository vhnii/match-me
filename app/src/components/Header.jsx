import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Header.css';
import axios from "axios";

function Header() {
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await axios.post('http://localhost:8080/logout', {}, { withCredentials: true });
            alert('Logout successful');
            navigate('/login');
        } catch (error) {
            alert('Error logging out');
            console.error('Error:', error);
        }
    };

    return (
        <header className="header">
            <nav>
                <Link to="/register" className="nav-link">Register</Link>
                <Link to="/login" className="nav-link">Login</Link>
                <Link to="/profile" className="nav-link">Profile</Link>
                <button onClick={handleLogout} className="nav-link logout-button">Logout</button>
            </nav>
        </header>
    );
}

export default Header;