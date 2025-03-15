import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import './App.css';
import Register from './components/Register';
import Login from './components/Login';
import Header from './components/Header';
import Home from './pages/Home/Home';
import Chat from './pages/Chat/Chat';
import ProfileSetup from './pages/ProfileSetup/ProfileSetup';
import Profile from './pages/Profile/Profile.jsx';
import NotFoundPage from './pages/NotFound/NotFound.jsx';
import { NotificationProvider } from './context/NotificationProvider.jsx';
import { AuthProvider } from './context/AuthContext.jsx';

function App() {
    return (
        <Router>
            <AuthProvider>
                <Header />
                <main>
                    <NotificationProvider>
                        <Routes>
                            <Route path="/" element={<Home />} />
                            <Route path="/chat" element={<Chat />} />
                            <Route path="/register" element={<Register />} />
                            <Route path="/login" element={<Login />} />
                            <Route path="/setup" element={<ProfileSetup />} />
                            <Route path="/profile" element={<Profile />} />
                            <Route path="/profile/:id" element={<Profile />} />
                            <Route path="*" element={<NotFoundPage />} />
                        </Routes>
                    </NotificationProvider>
                </main>
            </AuthProvider>
        </Router>
    );
}

export default App;