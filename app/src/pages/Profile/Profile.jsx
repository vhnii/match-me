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

      // Name & profile_pic url
      const u = await axios.get(`http://localhost:8080/${endpointPrefix}`, {withCredentials: true});
      const uData = u.data.data?.user;

      // "About me"
      const p = await axios.get(`http://localhost:8080/${endpointPrefix}/profile`, {withCredentials: true});
      const pData = p.data.data?.user;

      // "bio"
      const b = await axios.get(`http://localhost:8080/${endpointPrefix}/bio`, {withCredentials: true});
      const bData = b.data.data?.bio;


      setProfilePicture(uData?.profile_picture || '');
      setBio(pData?.bio || '');
      setUsername(pData?.username);
      setHobbies(bData?.hobbies || []);
      setInterests(bData?.interests || []);
      setFoodPreferences(bData?.foodPreferences || []);
      setMusicPreferences(bData?.musicPreferences || []);
      setLocation(bData?.location);
      setlookingFor(bData?.lookingFor);


    } catch (err) {
      console.log(err)
    }
  }

  fetchUserData();


}, [id])



  return (
    <div className="user-profile-container">
      <div className="page-header">
        <h1>{id ? `${username || 'Unknown'}'s Profile` : `My Profile`}</h1>
      </div>

      <div className="profile-wrapper">
        <div className="profile-left">
          <div className="profile-card">
            <div className="profile-avatar">
              <img
                src={profilePicture || "/images/avatar_placeholder.svg"}
                alt="User Avatar"
              />
            </div>
            <h2>{username || 'Unknown'}</h2>
            {/* <p className="title">{username}</p> */}
            <p className="location">{location}</p>

            <div className="profile-actions">
              {/* <button className="btn follow-btn">Follow</button> */}
              {/* <button className="btn message-btn">Message</button> */}
            </div>
          </div>
        </div>

        <div className="profile-right">
          <div className="info-card">
            <div className="info-header">
              <h2>User Information</h2>
              {/* <button className="btn edit-btn">Edit</button> */}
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
