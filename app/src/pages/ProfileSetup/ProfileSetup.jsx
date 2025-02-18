import React, { useState } from 'react';
import axios from 'axios';
import './ProfileSetup.css';

function ProfileSetup() {
    const [username, setUsername] = useState('');
    const [bio, setBio] = useState('');
    const [hobbies, setHobbies] = useState('');
    const [interests, setInterests] = useState('');
    const [foodPreferences, setFoodPreferences] = useState('');
    const [musicPreferences, setMusicPreferences] = useState('');
    const [errorMsg, setErrorMsg] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg(null);
        try {
            await axios.post('http://localhost:8080/setup-profile', {
                username,
                bio,
                hobbies,
                interests,
                foodPreferences,
                musicPreferences
            }, {
                withCredentials: true
            });
            alert('Profile setup completed');
        } catch (error) {
            alert('Error setting up profile');
            if (error.response) {
                setErrorMsg(`Error: ${error.response.data.message}`);
                console.error('Error:', error.response?.data?.message);
            }
        }
    };

    return (
        <form className="form-container" onSubmit={handleSubmit}>
            <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Username"
                required
            />
            <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="About Me"
                required
            />
            <input
                type="text"
                value={hobbies}
                onChange={(e) => setHobbies(e.target.value)}
                placeholder="Hobbies (comma-separated)"
                required
            />
            <input
                type="text"
                value={interests}
                onChange={(e) => setInterests(e.target.value)}
                placeholder="Interests (comma-separated)"
                required
            />
            <input
                type="text"
                value={foodPreferences}
                onChange={(e) => setFoodPreferences(e.target.value)}
                placeholder="Favorite Foods (comma-separated)"
                required
            />
            <input
                type="text"
                value={musicPreferences}
                onChange={(e) => setMusicPreferences(e.target.value)}
                placeholder="Favorite Music Genres (comma-separated)"
                required
            />
            <button type="submit">Complete Profile</button>

            {errorMsg && (
                <div className="error-message">
                    {errorMsg}
                </div>
            )}
        </form>
    );
}

export default ProfileSetup;
