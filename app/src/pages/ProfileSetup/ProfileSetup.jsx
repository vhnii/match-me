import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './ProfileSetup.css';
import Modal from './Modal';

function ProfileSetup() {
    const [username, setUsername] = useState('');
    const [bio, setBio] = useState('');
    const [location, setLocation] = useState('');
    const [locations, setLocations] = useState([]);

    // Change these to arrays for checkbox selections
    const [hobbies, setHobbies] = useState([]);
    const [interests, setInterests] = useState([]);
    const [foodPreferences, setFoodPreferences] = useState([]);
    const [musicPreferences, setMusicPreferences] = useState([]);
    const [lookingFor, setLookingFor] = useState('');

    const [profilePicture, setProfilePicture] = useState(null);
    const [errorMsg, setErrorMsg] = useState(null);

    // Modal states
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalCategory, setModalCategory] = useState('');
    const [availableOptions, setAvailableOptions] = useState([]);
    const [selectedOptions, setSelectedOptions] = useState([]);

    // Predefined options for each category
    const categoryOptions = {
        hobbies: ['Reading', 'Gaming', 'Cooking', 'Hiking', 'Photography', 'Sports', 'Traveling', 'Painting', 'Dancing', 'Fashion', 'Art', 'Outdoors'],
        interests: ['Technology', 'Music', 'Movies', 'Science', 'Art', 'History', 'Politics', 'Fashion', 'Environment', 'Literature', 'Reading', 'Travel', 'Fitness', 'Cooking'],
        foodPreferences: ['Meat-Lover', 'Pescatarian', 'Vegetarian', 'Vegan'],
        musicPreferences: ['Classical', 'DnB', 'EDM', 'Hip-Hop', 'Indie', 'Jazz', 'Pop', 'Rock', 'Techno'],
        lookingFor: ['Casual Dating', 'Relationship', 'Networking', 'Friendship', 'Chat Buddies']
    };

    // Fetch locations
    useEffect(() => {
        const fetchLocations = async () => {
            try {
                const response = await axios.get('http://localhost:8080/locations', {withCredentials: true});
                setLocations(response.data.data.locations);
            } catch (error) {
                console.error('Error fetching locations: ', error)
            }
        };

        fetchLocations();
    }, []);

    const openModal = (category) => {
        setModalCategory(category);
        setAvailableOptions(categoryOptions[category]);

        // Set currently selected options
        let currentSelected = [];
        switch(category) {
            case 'hobbies':
                currentSelected = hobbies;
                break;
            case 'interests':
                currentSelected = interests;
                break;
            case 'foodPreferences':
                currentSelected = foodPreferences;
                break;
            case 'musicPreferences':
                currentSelected = musicPreferences;
                break;
            case 'lookingFor':
                currentSelected = [lookingFor];
                break;
        }

        setSelectedOptions(currentSelected);
        setIsModalOpen(true);
    };

    const handleCheckboxChange = (option) => {
        if (modalCategory === 'lookingFor') {
            setSelectedOptions([option]);
            return;
        }

        setSelectedOptions(prev =>
            prev.includes(option)
                ? prev.filter(item => item !== option)
                : [...prev, option]
        );
    };

    const saveModalSelections = () => {
        switch(modalCategory) {
            case 'hobbies':
                setHobbies(selectedOptions);
                break;
            case 'interests':
                setInterests(selectedOptions);
                break;
            case 'foodPreferences':
                setFoodPreferences(selectedOptions);
                break;
            case 'musicPreferences':
                setMusicPreferences(selectedOptions);
                break;
            case 'lookingFor':
                setLookingFor(selectedOptions[0] || '');
                break;
        }
        setIsModalOpen(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg(null);

        const formData = new FormData();
        formData.append('username', username);
        formData.append('bio', bio);
        formData.append('location', location);
        formData.append('hobbies', hobbies.join(', '));
        formData.append('interests', interests.join(', '));
        formData.append('foodPreferences', foodPreferences.join(', '));
        formData.append('musicPreferences', musicPreferences.join(', '));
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
        <>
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

                <div className="category-selector" onClick={() => openModal('hobbies')}>
                    <span>{hobbies.length ? hobbies.join(', ') : 'Select Hobbies'}</span>
                </div>

                <div className="category-selector" onClick={() => openModal('interests')}>
                    <span>{interests.length ? interests.join(', ') : 'Select Interests'}</span>
                </div>

                <div className="category-selector" onClick={() => openModal('foodPreferences')}>
                    <span>{foodPreferences.length ? foodPreferences.join(', ') : 'Select Food Preferences'}</span>
                </div>

                <div className="category-selector" onClick={() => openModal('musicPreferences')}>
                    <span>{musicPreferences.length ? musicPreferences.join(', ') : 'Select Music Preferences'}</span>
                </div>

                <div className="category-selector" onClick={() => openModal('lookingFor')}>
                    <span>{lookingFor || 'What are you looking for?'}</span>
                </div>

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

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
                <div className="modal-header">
                    <h2>Select {modalCategory === 'lookingFor' ? 'what you are looking for' : modalCategory}</h2>
                </div>
                <div className="checkbox-container">
                    {availableOptions.map(option => (
                        <label key={option} className="checkbox-item">
                            <input
                                type={modalCategory === 'lookingFor' ? 'radio' : 'checkbox'}
                                value={option}
                                checked={selectedOptions.includes(option)}
                                onChange={() => handleCheckboxChange(option)}
                            />
                            {option}
                        </label>
                    ))}
                </div>
                <div className="modal-actions">
                    <button type="button" onClick={saveModalSelections}>Save</button>
                    <button type="button" onClick={() => setIsModalOpen(false)}>Cancel</button>
                </div>
            </Modal>
        </>
    );
}

export default ProfileSetup;