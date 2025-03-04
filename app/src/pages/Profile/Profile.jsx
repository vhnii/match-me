import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import "./Profile.css";

function Profile() {
  const { id } = useParams();

  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [location, setLocation] = useState("");
  const [hobbies, setHobbies] = useState([]);
  const [interests, setInterests] = useState([]);
  const [foodPreferences, setFoodPreferences] = useState([]);
  const [musicPreferences, setMusicPreferences] = useState([]);
  const [lookingFor, setlookingFor] = useState("");
  const [profilePicture, setProfilePicture] = useState("");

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
        setProfilePicture(profileData?.profile_picture ? `http://localhost:8080/${profileData.profile_picture}` : '');
      } catch (err) {
        console.log(err);
      }
    };

    fetchUserData();
  }, [id]);

  return (
      <div className="user-profile-container">
        <div className="page-header">
          <h1>{id ? `${username || 'Unknown'}'s Profile` : `My Profile`}</h1>
        </div>

        <div className="profile-wrapper">
          <div className="profile-left">
            <div className="profile-card">
              <div className="profile-avatar">
                {profilePicture && <img src={profilePicture} alt={`${username}'s profile`} />}
              </div>
              <h2>{username || 'Unknown'}</h2>
              <p className="location">{location}</p>
            </div>
          </div>

          <div className="profile-right">
            <div className="info-card">
              <div className="info-header">
                <h2>User Information</h2>
              </div>
              <div className="info-details">
                <div className="info-item">
                  <label>About me</label>
                  <p>{bio || `No bio available...`}</p>
                  {lookingFor && lookingFor.length > 0 && (
                      <p>Looking for: {lookingFor}</p>
                  )}
                </div>

                <div className="info-flex">
                  <div className="info-item">
                    <label>Interests</label>
                    {interests && interests.length > 0 ? (
                        <ul>
                          {interests.map((interest, idx) => (
                              <li key={idx}>{interest}</li>
                          ))}
                        </ul>
                    ) : (
                        <p>No interests...</p>
                    )}
                  </div>
                  <div className="info-item">
                    <label>Hobbies</label>
                    {hobbies && hobbies.length > 0 ? (
                        <ul>
                          {hobbies.map((hobby, idx) => (
                              <li key={idx}>{hobby}</li>
                          ))}
                        </ul>
                    ) : (
                        <p>No hobbies...</p>
                    )}
                  </div>
                  <div className="info-item">
                    <label>Music Preferences</label>
                    {musicPreferences && musicPreferences.length > 0 ? (
                        <ul>
                          {musicPreferences.map((mItem, idx) => (
                              <li key={idx}>{mItem}</li>
                          ))}
                        </ul>
                    ) : (
                        <p>No music preferences...</p>
                    )}
                  </div>
                  <div className="info-item">
                    <label>Food Preferences</label>
                    {foodPreferences && foodPreferences.length > 0 ? (
                        <ul>
                          {foodPreferences.map((fItem, idx) => (
                              <li key={idx}>{fItem}</li>
                          ))}
                        </ul>
                    ) : (
                        <p>No food preferences...</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
  );
}

export default Profile;