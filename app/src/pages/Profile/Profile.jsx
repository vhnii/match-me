import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {faEnvelope} from "@fortawesome/free-solid-svg-icons";
import axios from "axios";
import "./Profile.css";

function Profile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [editMode, setEditMode] = useState(false);

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState(null);
  const [bio, setBio] = useState("");
  const [location, setLocation] = useState("");
  const [hobbies, setHobbies] = useState([]);
  const [interests, setInterests] = useState([]);
  const [foodPreferences, setFoodPreferences] = useState([]);
  const [musicPreferences, setMusicPreferences] = useState([]);
  const [lookingFor, setlookingFor] = useState("");
  const [profilePicture, setProfilePicture] = useState("");
  const [newProfilePicture, setNewProfilePicture] = useState(null);
  const [removeProfilePicture, setRemoveProfilePicture] = useState(false);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const endpointPrefix = id ? `users/${id}` : `me`;

        // Fetch profile data
        const response = await axios.get(`http://localhost:8080/${endpointPrefix}/profile`, { withCredentials: true });
        const profileData = response.data.data?.user;

        setUsername(profileData?.username || '');
        setBio(profileData?.bio || '');
        setLocation(profileData?.location || '');
        setHobbies(profileData?.hobbies ? profileData.hobbies.split(', ') : []);
        setInterests(profileData?.interests ? profileData.interests.split(', ') : []);
        setFoodPreferences(profileData?.food_preferences ? profileData.food_preferences.split(', ') : []);
        setMusicPreferences(profileData?.music_preferences ? profileData.music_preferences.split(', ') : []);
        setlookingFor(profileData?.looking_for || '');
        setProfilePicture(profileData?.profile_picture && profileData?.profile_picture !== "null" && profileData?.profile_picture !== "undefined" ? `http://localhost:8080/${profileData.profile_picture}` : '');
        
        // if logged in user (profile owner) then set their e-mail
        if (!id) {
          setEmail(profileData?.email || null);
        }
      
      } catch (err) {
        console.log(err);
      }
    };

    fetchUserData();
  }, [id]);

  const handleDisconnect = async (targetUserID) => {
    try {
      await axios.post('http://localhost:8080/connections/disconnect', { targetUserID }, { withCredentials: true });
      alert('User disconnected successfully');
    } catch (error) {
      alert('Error disconnecting user');
      console.error('Error:', error);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append('username', username);
    formData.append('bio', bio);
    formData.append('location', location);
    formData.append('hobbies', hobbies.join(', '));
    formData.append('interests', interests.join(', '));
    formData.append('foodPreferences', foodPreferences.join(', '));
    formData.append('musicPreferences', musicPreferences.join(', '));
    formData.append('lookingFor', lookingFor);
    if (newProfilePicture) {
      formData.append('profile_picture', newProfilePicture);
    }
    if (removeProfilePicture) {
      formData.append('remove_profile_picture', true);
    }

    try {
      await axios.post('http://localhost:8080/update-profile', formData, {
        withCredentials: true,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });


      if (newProfilePicture) {
        setProfilePicture(`http://localhost:8080/uploads/${newProfilePicture.name}`);
      } else if (removeProfilePicture) {
        setProfilePicture(`http://localhost:8080/uploads/avatar_placeholder.svg`);
      }

      alert('Profile updated successfully');
      setEditMode(false); // Exit edit mode after saving
    } catch (error) {
      alert('Error updating profile');
      console.error('Error:', error);
    }
  };

  const handleRemoveProfilePicture = () => {
    setRemoveProfilePicture(true);
    alert('Profile picture removed');
  };

  return (
      <div className="user-profile-container">
        <div className="page-header">
          <h1>{id ? `${username || 'Unknown'}'s Profile` : `My Profile`}</h1>
        </div>

        <div className="profile-wrapper">
          <div className="profile-left">
            <div className="profile-card">
              <div className="profile-avatar">
                <img src={profilePicture || "http://localhost:8080/uploads/avatar_placeholder.svg"} alt={`${username}'s profile`} />
              </div>
              <h2>{username || 'Unknown'}</h2>
              {email && (
                <p className="email"><FontAwesomeIcon icon={faEnvelope} />{email}</p>
              )}
              <p className="location">{location}</p>
              {id && (
                <button type="button" className="btn cta" onClick={() => navigate(`/chat?userId=${id}`)}>Go to Chat</button>
              )}
            </div>
          </div>

          <div className="profile-right">
            <div className="info-card">
              <div className="info-header">
                <h2>User Information</h2>
              </div>
              <div className="info-details">
                {editMode ? (
                    <form onSubmit={handleUpdateProfile}>
                      <div className="info-item">
                        <label>Username</label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                        />
                      </div>
                      <div className="info-item">
                        <label>About me</label>
                        <textarea
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            required
                        />
                      </div>
                      <div className="info-item">
                        <label>Location</label>
                        <input
                            type="text"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            required
                        />
                      </div>
                      <div className="info-item">
                        <label>Hobbies</label>
                        <input
                            type="text"
                            value={hobbies.join(', ')}
                            onChange={(e) => setHobbies(e.target.value.split(', '))}
                            required
                        />
                      </div>
                      <div className="info-item">
                        <label>Interests</label>
                        <input
                            type="text"
                            value={interests.join(', ')}
                            onChange={(e) => setInterests(e.target.value.split(', '))}
                            required
                        />
                      </div>
                      <div className="info-item">
                        <label>Food Preferences</label>
                        <input
                            type="text"
                            value={foodPreferences.join(', ')}
                            onChange={(e) => setFoodPreferences(e.target.value.split(', '))}
                            required
                        />
                      </div>
                      <div className="info-item">
                        <label>Music Preferences</label>
                        <input
                            type="text"
                            value={musicPreferences.join(', ')}
                            onChange={(e) => setMusicPreferences(e.target.value.split(', '))}
                            required
                        />
                      </div>
                      <div className="info-item">
                        <label>Looking For</label>
                        <input
                            type="text"
                            value={lookingFor}
                            onChange={(e) => setlookingFor(e.target.value)}
                            required
                        />
                      </div>
                      <div className="info-item">
                        <label>Profile Picture</label>
                        <input
                            type="file"
                            onChange={(e) => setNewProfilePicture(e.target.files[0])}
                            accept="image/*"
                        />
                        {profilePicture && (
                            <button type="button" onClick={handleRemoveProfilePicture}>
                              Remove Profile Picture
                            </button>
                        )}
                      </div>
                      <button type="submit" className="save-btn">Save</button>
                      <button type="button" className="cancel-btn" onClick={() => setEditMode(false)}>Cancel</button>
                    </form>
                ) : (
                    <>
                      <div className="info-item">
                        <label>Username</label>
                        <p>{username}</p>
                      </div>
                      <div className="info-item">
                        <label>About me</label>
                        <p>{bio}</p>
                      </div>
                      <div className="info-item">
                        <label>Location</label>
                        <p>{location}</p>
                      </div>
                      <div className="info-item">
                        <label>Hobbies</label>
                        <p>{hobbies.join(', ')}</p>
                      </div>
                      <div className="info-item">
                        <label>Interests</label>
                        <p>{interests.join(', ')}</p>
                      </div>
                      <div className="info-item">
                        <label>Food Preferences</label>
                        <p>{foodPreferences.join(', ')}</p>
                      </div>
                      <div className="info-item">
                        <label>Music Preferences</label>
                        <p>{musicPreferences.join(', ')}</p>
                      </div>
                      <div className="info-item">
                        <label>Looking For</label>
                        <p>{lookingFor}</p>
                      </div>
                    </>
                )}
              </div>
              {!id && !editMode && (
                  <button className="edit-btn" onClick={() => setEditMode(true)}>
                    Edit
                  </button>
              )}
              {id && (
                <button className="disconnect-btn" onClick={() => handleDisconnect(id)}>Disconnect</button>
              )}
            </div>
          </div>
        </div>
      </div>
  );
}

export default Profile;