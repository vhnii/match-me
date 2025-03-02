import React, { useState } from 'react';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTimes, faHeart } from "@fortawesome/free-solid-svg-icons";
import axios from 'axios';
import './Card.css'


export default function Card( { user, onAction, onViewProfile } ) {

    if (!user) {
        return <div>Loading...</div>;
    }

    const { name, username, age, imageUrl } = user;
    

    return (
        <div className="card">
            <div className="profile-image">
                <img src={imageUrl} alt={`${name}'s image`} />
            </div>
            <div className="profile-info">
                <div className="name">
                    <h2>{name}</h2>
                    <p>@{username}, {age} years old</p>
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