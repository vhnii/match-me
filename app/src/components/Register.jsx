import React, { useState } from 'react';
import axios from 'axios';
import '../Form.css';

function Register() {
    const [name, setName] = useState('');
    const [birthdate, setBirthdate] = useState('');
    const [gender, setGender] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [errorMsg, setErrorMsg] = useState(null);
    

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            setErrorMsg(`Error: Passwords do not match.`);
            return;
        }
        try {
            const response = await axios.post('http://localhost:8080/register', { name, birthdate, gender, email, password });

            if (response.status == 201) {
                setName('');
                setBirthdate('');
                setGender('');
                setEmail('');
                setPassword('');
                setConfirmPassword('');
            } else {
                setErrorMsg(`Error: ${response.message}`);
            }
            alert('User registered successfully');
        } catch (error) {
            setErrorMsg(`Error: ${error.response.data.message}`);
            console.error("Error registering user: ", error)
        }
    };

    return (
        <form className="form-container" onSubmit={handleSubmit}>
            <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Name"
                required
            />
            <input
                type="date"
                value={birthdate}
                onChange={(e) => setBirthdate(e.target.value)}
                placeholder="Birthdate"
                required
            />
            <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                required
            >
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
            </select>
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
            <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm Password"
                required
            />
            <button type="submit">Register</button>

            {errorMsg && (
                <div className="error-message">
                    {errorMsg}
                </div>
            )}
        </form>
    );
}

export default Register;