import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Home.css";
import Card from "../../components/Card/Card";

const categoryOptions = {
  interests: ['Technology', 'Music', 'Movies', 'Science', 'Art', 'History', 'Politics', 'Fashion', 'Environment', 'Literature', 'Reading', 'Travel', 'Fitness', 'Cooking'],
  hobbies: ['Reading', 'Gaming', 'Cooking', 'Hiking', 'Photography', 'Sports', 'Traveling', 'Painting', 'Dancing', 'Fashion', 'Art', 'Outdoors'],
  musicPreferences: ['Classical', 'DnB', 'EDM', 'Hip-Hop', 'Indie', 'Jazz', 'Pop', 'Rock', 'Techno'],
  foodPreferences: ['Meat-Lover', 'Pescatarian', 'Vegetarian', 'Vegan']
};

export default function Home() {
  const [recommendations, setRecommendations] = useState([]);
  const [filteredRecommendations, setFilteredRecommendations] = useState([]);
  const [userLocations, setUserLocations] = useState({});
  const [locations, setLocations] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // New states for filtering
  const [filterOpen, setFilterOpen] = useState(false);
  const [filters, setFilters] = useState({
    interests: "",
    hobbies: "",
    musicPreferences: "",
    foodPreferences: "",
    lookingFor: "All"
  });
  const [lookingForOptions, setLookingForOptions] = useState(["All"]);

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

    // Populate looking for options
    setLookingForOptions([
      "All",
      "Casual Dating",
      "Relationship",
      "Networking",
      "Friendship",
      "Chat Buddies"
    ]);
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
          setLoading(false);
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
        setUserLocations(usersLocationMap);

        // Fetch detailed profile information for all recommendations
        const userDetails = await Promise.all(
            recommendationIds.map(async (id) => {
              const userResponse = await axios.get(
                  `http://localhost:8080/users/${id}`,
                  { withCredentials: true }
              );

              const profileResponse = await axios.get(
                  `http://localhost:8080/users/${id}/profile`,
                  { withCredentials: true }
              );

              const profileData = profileResponse.data.data.user || {};

              return {
                id,
                ...userResponse.data.data.user,
                location: usersLocationMap[id] || "Unknown",
                interests: profileData.interests || "",
                hobbies: profileData.hobbies || "",
                music_preferences: profileData.music_preferences || "",
                food_preferences: profileData.food_preferences || "",
                looking_for: profileData.looking_for || ""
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
    applyFilters();
  }, [selectedLocation, filters, recommendations]);

  const applyFilters = () => {
    let filtered = [...recommendations];

    // Filter by location
    if (selectedLocation !== "All") {
      filtered = filtered.filter((user) => user.location === selectedLocation);
    }

    // Filter by interests
    if (filters.interests) {
      filtered = filtered.filter(user => {
        if (!user.interests) return false;
        return user.interests.toLowerCase().includes(filters.interests.toLowerCase());
      });
    }

    // Filter by hobbies
    if (filters.hobbies) {
      filtered = filtered.filter(user => {
        if (!user.hobbies) return false;
        return user.hobbies.toLowerCase().includes(filters.hobbies.toLowerCase());
      });
    }

    // Filter by music preferences
    if (filters.musicPreferences) {
      filtered = filtered.filter(user => {
        if (!user.music_preferences) return false;
        return user.music_preferences.toLowerCase().includes(filters.musicPreferences.toLowerCase());
      });
    }

    // Filter by food preferences
    if (filters.foodPreferences) {
      filtered = filtered.filter(user => {
        if (!user.food_preferences) return false;
        return user.food_preferences.toLowerCase().includes(filters.foodPreferences.toLowerCase());
      });
    }

    // Filter by looking for
    if (filters.lookingFor !== "All") {
      filtered = filtered.filter(user =>
          user.looking_for && user.looking_for.includes(filters.lookingFor)
      );
    }

    setFilteredRecommendations(filtered);
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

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

  const toggleFilters = () => {
    setFilterOpen(!filterOpen);
  };

  const clearFilters = () => {
    setFilters({
      interests: "",
      hobbies: "",
      musicPreferences: "",
      foodPreferences: "",
      lookingFor: "All"
    });
    setSelectedLocation("All");
  };

  if (loading) {
    return <p style={{ color: "#f8f9fa" }}>Loading recommendations...</p>;
  }

  if (error) {
    return <p style={{ color: "#f8f9fa" }}>{error}</p>;
  }

  return (
      <div className="home-container">
        <div className="filters-section">
          <div className="filter-header">
            <h2>Find Your Match</h2>
            <button
                className="filter-toggle-btn"
                onClick={toggleFilters}
            >
              {filterOpen ? "Hide Filters" : "Show Filters"}
            </button>
          </div>

          <div className="location-filter">
            <label htmlFor="location">Filter by location:</label>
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

          {filterOpen && (
              <div className="advanced-filters">
                <h3>Advanced Filters</h3>

                <div className="filter-row">
                  <div className="filter-group">
                    <label htmlFor="interests">Interests:</label>
                    <select
                        id="interests"
                        name="interests"
                        value={filters.interests}
                        onChange={handleFilterChange}
                    >
                      <option value="">All Interests</option>
                      {categoryOptions.interests.map(option => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                      ))}
                    </select>
                  </div>

                  <div className="filter-group">
                    <label htmlFor="hobbies">Hobbies:</label>
                    <select
                        id="hobbies"
                        name="hobbies"
                        value={filters.hobbies}
                        onChange={handleFilterChange}
                    >
                      <option value="">All Hobbies</option>
                      {categoryOptions.hobbies.map(option => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="filter-row">
                  <div className="filter-group">
                    <label htmlFor="musicPreferences">Music Preferences:</label>
                    <select
                        id="musicPreferences"
                        name="musicPreferences"
                        value={filters.musicPreferences}
                        onChange={handleFilterChange}
                    >
                      <option value="">All Music</option>
                      {categoryOptions.musicPreferences.map(option => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                      ))}
                    </select>
                  </div>

                  <div className="filter-group">
                    <label htmlFor="foodPreferences">Food Preferences:</label>
                    <select
                        id="foodPreferences"
                        name="foodPreferences"
                        value={filters.foodPreferences}
                        onChange={handleFilterChange}
                    >
                      <option value="">All Food</option>
                      {categoryOptions.foodPreferences.map(option => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="filter-row">
                  <div className="filter-group">
                    <label htmlFor="lookingFor">Looking For:</label>
                    <select
                        id="lookingFor"
                        name="lookingFor"
                        value={filters.lookingFor}
                        onChange={handleFilterChange}
                    >
                      {lookingForOptions.map(option => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                      ))}
                    </select>
                  </div>

                  <div className="filter-actions">
                    <button
                        className="clear-filters-btn"
                        onClick={clearFilters}
                    >
                      Clear All Filters
                    </button>
                  </div>
                </div>
              </div>
          )}
        </div>

        {filteredRecommendations.length === 0 ? (
            <p id="no-recommendations">
              {recommendations.length === 0
                  ? "Unfortunately we've run out of recommendations for you. Check back later!"
                  : "No matches found with the current filters. Try adjusting your criteria."}
            </p>
        ) : (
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
        )}
      </div>
  );
}