import { useNavigate } from "react-router-dom";
import './NotFound.css';

export default function NotFoundPage() {
  const navigate = useNavigate();
  
  return (
    <div className="not-found-container">
        <div className="not-found-image">
            <img src="http://localhost:8080/uploads/404.svg" alt="404 Not Found" />
        </div>
        <div className="not-found-text">
            <h1>Oops! Page Not Found</h1>
            <p>The page you’re looking for doesn’t exist or has been moved.</p>
            <button onClick={() => navigate("/")}>Go Home</button>
        </div>
    </div>
  );
}
