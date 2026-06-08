/*import Greeting from './components/Greeting';

function App() {
  return (
    <div className="App">
      <h1>Welcome to front_app 🚀</h1>
      <Greeting name="Malek" />
      <Greeting name="Sara" />
    </div>
  );
}

export default App;*/
// App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LoginPage from './pages/loginPage';
import SignupPage from './pages/signupPage';
import AdminHomePage from './pages/adminHomePage';
import ChefHomePage from './pages/chefHomePage';
import TechincalManagerHomePage from './pages/techincalManHomePage';
import './styles/index.css';


function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LoginPage />} />           
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/admin/home" element={<AdminHomePage />} />
        <Route path="/manager/home" element={<ChefHomePage />} />
        <Route path="/technicalManager/home" element={<TechincalManagerHomePage />} />
      </Routes>
    </Router>
  );
}

export default App;

