import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import { useState } from 'react';
import './App.css';
import Register from './components/Register';
import Login from './components/Login';
import Header from './components/Header';
import Chat from './pages/Chat';
import { Link } from 'react-router-dom';

function App() {
    return (
        <Router>
            <Header />
            <main>
                <Routes>
                    <Route path="/chat" element={<Chat />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/login" element={<Login />} />
                </Routes>
            </main>
        </Router>
    );
}

export default App;