import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Header.css';
import axios from "axios";
import { useAuth } from './AuthContext';

function Header() {
    const { isLoggedIn, setIsLoggedIn } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const checkLoginStatus = async () => {
            try {
                const response = await axios.get('http://localhost:8080/me', { withCredentials: true });
                if (response.status === 200) {
                    setIsLoggedIn(true);
                }
            } catch (error) {
                setIsLoggedIn(false);
                if (error.response && error.response.status === 401) {
                    console.error('Unauthorized: Please log in.');
                } else {
                    console.error('Error checking login status:', error);
                }
            }
        };

        checkLoginStatus();
    }, [setIsLoggedIn]);

    const handleLogout = async () => {
        try {
            await axios.post('http://localhost:8080/logout', {}, { withCredentials: true });
            alert('Logout successful');
            setIsLoggedIn(false);
            navigate('/login');
        } catch (error) {
            alert('Error logging out');
            console.error('Error:', error);
        }
    };

    return (
        <header className="header">
            <nav>
                {isLoggedIn ? (
                    <>
                        <Link to="/profile" className="nav-link">Profile</Link>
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