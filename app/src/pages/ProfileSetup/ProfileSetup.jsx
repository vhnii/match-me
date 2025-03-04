import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './ProfileSetup.css';

function ProfileSetup() {
    const [username, setUsername] = useState('');
    const [bio, setBio] = useState('');
    const [location, setLocation] = useState('');
    const [locations, setLocations] = useState([]);
    const [hobbies, setHobbies] = useState('');
    const [interests, setInterests] = useState('');
    const [foodPreferences, setFoodPreferences] = useState('');
    const [musicPreferences, setMusicPreferences] = useState('');
    const [lookingFor, setlookingFor] = useState('');
    const [profilePicture, setProfilePicture] = useState(null);
    const [errorMsg, setErrorMsg] = useState(null);

    // Fetch locations
    useEffect(() => {
        const fetchLocations = async () => {
            try {
                const response = await axios.get('http://localhost:8080/locations', {withCredentials: true});
                console.log("response: ", response)
                setLocations(response.data.data.locations);
            } catch (error) {
                console.error('Error fetching locations: ', error)
            }
        };

        fetchLocations();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg(null);

        const formData = new FormData();
        formData.append('username', username);
        formData.append('bio', bio);
        formData.append('location', location);
        formData.append('hobbies', hobbies);
        formData.append('interests', interests);
        formData.append('foodPreferences', foodPreferences);
        formData.append('musicPreferences', musicPreferences);
        formData.append('lookingFor', lookingFor);
        if (profilePicture) {
            formData.append('profile_picture', profilePicture);
        }

        try {
            await axios.post('http://localhost:8080/setup-profile', formData, {
                withCredentials: true,
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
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
            <select value={location} onChange={(e) => { setLocation(e.target.value)}} required>
                <option value="">Select Location</option>
                {locations.map((loc) => (
                    <option key={loc.id} value={loc.location}>
                        {loc.location}
                    </option>
                ))}
            </select>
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
            <input
                type="text"
                value={lookingFor}
                onChange={(e) => setlookingFor(e.target.value)}
                placeholder="What are you looking for?"
                required
            />
            <input
                type="file"
                onChange={(e) => setProfilePicture(e.target.files[0])}
                accept="image/*"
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
