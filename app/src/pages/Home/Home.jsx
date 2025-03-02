import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Home.css";
import Card from "../../components/Card/Card"

export default function Home() {
  const [recommendations, setRecommendations] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRecommendations = async () => {
      const data = [
        { 
          id: 1,
          name: 'John Doe',
          username: 'johndoe',
          age: 30,
          imageUrl: 'https://picsum.photos/200'
        },
        { 
          id: 2,
          name: 'Jane Smith',
          username: 'janesmith',
          age: 25,
          imageUrl: 'https://picsum.photos/200'
        },
        {
          id: 3,
          name: 'Mary Monroe',
          username: 'marymonroe',
          age: 32,
          imageUrl: 'https://picsum.photos/200'
        },
      ];
      setRecommendations(data);
    };

    fetchRecommendations();
  }, []);

  const handleAction = (action) => {
    console.log(`User ${action}d:`, recommendations[0]);

    setRecommendations(prev => prev.slice(1));
  };

  const handleViewProfile = (id) => {
    navigate(`/profile/${id}`)
  };


  if (recommendations.length === 0) {
    return (
      <div>
        <p>Unfortunately we've run out of recommendations for you. Check back later!</p>
      </div>
    );
  }

  return (

    <div className="card-container">
    {recommendations.map((user, index) => (
      <div key={user.id} className="card-wrapper" style={{ zIndex: recommendations.length - index }}>
        <Card 
          user={user} 
          onAction={handleAction} 
          onViewProfile={() => handleViewProfile(user.id)}
        />
      </div>
    ))}
  </div>
  );
}
