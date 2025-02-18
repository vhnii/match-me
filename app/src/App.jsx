import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import { useState } from 'react';
import './App.css';
import Register from './components/Register';
import Login from './components/Login';
import Header from './components/Header';
import Chat from './pages/Chat/Chat';
import ProfileSetup from './pages/ProfileSetup/ProfileSetup';
import { NotificationProvider } from './context/NotificationProvider.jsx';

function App() {
    return (
        <Router>
                <Header />
                <main>
                    <NotificationProvider>
                        <Routes>
                            <Route path="/chat" element={<Chat />} />
                            <Route path="/register" element={<Register />} />
                            <Route path="/login" element={<Login />} />
                            <Route path="/setup" element={<ProfileSetup />} />
                        </Routes>
                    </NotificationProvider>
                </main>
            </Router>
    );
}

export default App;