import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
// import { useNotification } from '../context/NotificationProvider.jsx';
import '../Form.css';

function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errorMsg, setErrorMsg] = useState(null);
    const navigate = useNavigate();
    // const { addNotification } = useNotification();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg(null);
        try {
            const response = await axios.post('http://localhost:8080/login', { email, password }, {
                headers: {
                    'Content-Type': 'application/json',
                },
                withCredentials: true
            });

            if (response.status === 200) {
                if (response.data.data.profileCompleted === false || response.data.data.profileCompleted === undefined) {
                    navigate('/setup');
                  } else {  
                    navigate('/');
                }
            } else {
                setErrorMsg(`Login failed: ${response.message}`);
                // addNotification(`Login failed: ${response.message}`);
            }
        } catch (error) {
            if (error.response) {
                setErrorMsg(`Login failed: ${error.response.data.message}`);
                // addNotification(`Error: ${error.response.data.message}`);
                console.error('Login error:', error.response?.data?.message);
            }
        }
    };

    return (
        <form className="form-container" onSubmit={handleSubmit}>
            <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                required
            />
            <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                required
            />
            <button type="submit">Login</button>

            {errorMsg && (
                <div className="error-message">
                    {errorMsg}
                </div>
            )}
        </form>
    );
}

export default Login;