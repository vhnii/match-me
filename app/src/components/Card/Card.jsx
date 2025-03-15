import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTimes, faHeart } from "@fortawesome/free-solid-svg-icons";
import axios from 'axios';
import './Card.css'


export default function Card( { user, onAction, onViewProfile } ) {

    if (!user) {
        return <div>Loading...</div>;
    }

    const { id, name = "Unknown", username ="N/A", age = "Unknown", profile_picture } = user;
    
    return (
        <div className="card" data-userid={id}>
            <div className="profile-image">
                <img src={profile_picture ? `http://localhost:8080/${profile_picture}` : "http://localhost:8080/uploads/avatar_placeholder.svg"} alt={name ? `${name}'s image` : "Placeholder avatar"} />
            </div>
            <div className="profile-info">
                <div className="name">
                    <h2>{name}</h2>
                    {/* <p>@{username}, {age} years old</p> */}
                </div>
            </div>
            <div className="buttons">
                <button className="decline-btn" onClick={ () => onAction('decline')}>
                    <FontAwesomeIcon icon={faTimes} />
                </button>
                <button className="accept-btn" onClick={ () => onAction('accept')}>
                    <FontAwesomeIcon icon={faHeart} />
                </button>
                <button className="view-btn" onClick={onViewProfile}>
                    <i className="fas fa-eye"></i> View Profile
                </button>
            </div>
        </div>
        
    );
}


Card.propTypes = {
    user: PropTypes.shape({
        id: PropTypes.string.isRequired,
        name: PropTypes.string,
        username: PropTypes.string,
        age: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        profile_picture: PropTypes.string
    }),
    onAction: PropTypes.func.isRequired,
    onViewProfile: PropTypes.func.isRequired
};