import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [user, setUser] = useState(null);


    useEffect(() => {
        const fetchUser = async () => {
            try {
                const response = await axios.get('http://localhost:8080/me', { withCredentials: true });
                if (response.status === 200) {
                    setIsLoggedIn(true);
                    setUser({
                        id: response.data.data.user.id,
                        name: response.data.data.user.name,
                        profile_picture: response.data.data.user.profile_picture ? `http://localhost:8080/${response.data.data.user.profile_picture}`
                        : `http://localhost:8080/uploads/avatar_placeholder.svg`
                    })
                }
            } catch (error) {
                setIsLoggedIn(false);
                setUser(null);
                if (error.response && error.response.status === 401) {
                    console.error('Unauthorized: Please log in.');
                } else {
                    console.error('Error checking login status:', error);
                }
            }
        };


        fetchUser();
    }, []);


    const logout = async () => {
        try {
            await axios.post('http://localhost:8080/logout', {}, { withCredentials: true });
            setIsLoggedIn(false);
            setUser(null)
        } catch (error) {
            console.error('Error logging out:', error);
        }
    };

    return (
        <AuthContext.Provider value={{ isLoggedIn, setIsLoggedIn, user, setUser, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);