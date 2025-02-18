import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import { useState } from 'react';
import './App.css';
import Register from './components/Register';
import Login from './components/Login';
import Header from './components/Header';
import Chat from './pages/Chat/Chat';
import ProfileSetup from './pages/ProfileSetup/ProfileSetup';

function App() {
    return (
        <Router>
                <Header />
                <main>
                        <Routes>
                            <Route path="/chat" element={<Chat />} />
                            <Route path="/register" element={<Register />} />
                            <Route path="/login" element={<Login />} />
                            <Route path="/setup" element={<ProfileSetup />} />
                        </Routes>
                </main>
            </Router>
    );
}

export default App;