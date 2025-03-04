import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Home.css";
import Card from "../../components/Card/Card"

export default function Home() {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRecommendations = async () => {

      try {
        setLoading(true);
        setError(null);

        const response = await axios.get(`http://localhost:8080/recommendations`, {withCredentials: true});
        const recommendationIds = response.data.data.recommendations;

        if (!recommendationIds || recommendationIds.length === 0) {
          setRecommendations([]);
          return;
        }

        // Fetch user name & photo for all recommendations
        const userDetails = await Promise.all(
          recommendationIds.map(async (id) => {
            const userResponse = await axios.get(`http://localhost:8080/users/${id}`)
            return { id , ...userResponse.data.data.user}
          })
        );

        setRecommendations(userDetails);
        
      } catch (err) {
        setError("Failed to load recommendations. Please try again later.");
        console.log(err)
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendations();
  }, []);

  const handleAction = async (action) => {
    if (recommendations.length === 0) return
    
    console.log(`User ${action}d:`, recommendations[0]);
    const userID = recommendations[0].id;
    const endpoint = action === "accept" ? "connections/accept" : "connections/reject";

    try {

      await axios.post(`http://localhost:8080/${endpoint}`, { targetUserID: userID }, { withCredentials: true })

      // Remove the user that was accepted/rejected from UI
      setRecommendations(prev => prev.slice(1));

    } catch (err) {
      console.error(`Failed to ${action} connection: `, err)
    }
  };

  const handleViewProfile = (id) => {
    navigate(`/profile/${id}`)
  };

  if (loading) {
    return <p style={{color: "#f8f9fa"}}>Loading recommendations...</p>;
  }

  if (error) {
    return <p style={{color: "#f8f9fa"}}>{error}</p>;
  }


  if (recommendations.length === 0) {
    return (
      <div>
        <p style={{color: "#f8f9fa"}}>Unfortunately we've run out of recommendations for you. Check back later!</p>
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
