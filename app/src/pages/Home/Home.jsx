import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Home.css";
import Card from "../../components/Card/Card";

export default function Home() {
  const [recommendations, setRecommendations] = useState([]);
  const [filteredRecommendations, setFilteredRecommendations] = useState([]);
  const [userLocations, setUserLocations] = useState({});
  const [locations, setLocations] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const response = await axios.get(`http://localhost:8080/locations`);
        const locationData = response.data.data.locations.map(
          (loc) => loc.location
        );
        setLocations(["All", ...locationData]);
      } catch (err) {
        console.error("Failed to load locations:", err);
      }
    };

    fetchLocations();
  }, []);

  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await axios.get(
          `http://localhost:8080/recommendations`,
          { withCredentials: true }
        );
        const recommendationIds = response.data.data.recommendations;

        if (!recommendationIds || recommendationIds.length === 0) {
          setRecommendations([]);
          return;
        }

        // Fetch user's locations
        const locationResponse = await axios.get(
          `http://localhost:8080/users/locations?ids=${recommendationIds.join(
            ","
          )}`
        );
        const usersLocationMap = {};
        locationResponse.data.data.userLocations.forEach((user) => {
          usersLocationMap[user.id] = user.location;
        });
        setUserLocations(userLocations);

        // Fetch user name & photo for all recommendations
        const userDetails = await Promise.all(
          recommendationIds.map(async (id) => {
            const userResponse = await axios.get(
              `http://localhost:8080/users/${id}`,
              { withCredentials: true }
            );
            return {
              id,
              ...userResponse.data.data.user,
              location: usersLocationMap[id] || "Unknown",
            };
          })
        );

        setRecommendations(userDetails);
        setFilteredRecommendations(userDetails);
      } catch (err) {
        setError("Failed to load recommendations. Please try again later.");
        console.log(err);
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendations();
  }, []);

  useEffect(() => {
    if (selectedLocation === "All") {
      setFilteredRecommendations(recommendations);
    } else {
      setFilteredRecommendations(
        recommendations.filter((user) => user.location === selectedLocation)
      );
    }
  }, [selectedLocation, recommendations]);

  const handleAction = async (action, userID) => {
    if (filteredRecommendations.length === 0) return;

    console.log(`User ${action}:`, userID);
    const endpoint =
      action === "accept" ? "connections/accept" : "connections/reject";

    try {
      await axios.post(
        `http://localhost:8080/${endpoint}`,
        { targetUserID: userID },
        { withCredentials: true }
      );

      // Remove the user that was accepted/rejected from UI
      setRecommendations((prev) => prev.filter((user) => user.id !== userID));
    } catch (err) {
      console.error(`Failed to ${action}: `, err);
    }
  };

  const handleViewProfile = (id) => {
    navigate(`/profile/${id}`);
  };

  if (loading) {
    return <p style={{ color: "#f8f9fa" }}>Loading recommendations...</p>;
  }

  if (error) {
    return <p style={{ color: "#f8f9fa" }}>{error}</p>;
  }

  if (filteredRecommendations.length === 0) {
    return (
      <div>
        <p style={{ color: "#f8f9fa" }}>
          {selectedLocation === "All"
            ? "Unfortunately we've run out of recommendations for you. Check back later!"
            : `No recommendations available for ${selectedLocation}. Try selecting another location`}
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="location-filter">
        <label htmlFor="location"> Filter by location: </label>
        <select
          id="location"
          name="location"
          value={selectedLocation}
          onChange={(e) => setSelectedLocation(e.target.value)}
        >
          {locations.map((loc) => (
            <option key={loc} value={loc}>
              {loc}
            </option>
          ))}
        </select>
      </div>

      <div className="card-container">
        {filteredRecommendations.map((user) => (
          <div key={user.id} className="card-wrapper">
            <Card
              user={user}
              onAction={(action) => handleAction(action, user.id)}
              onViewProfile={() => handleViewProfile(user.id)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
