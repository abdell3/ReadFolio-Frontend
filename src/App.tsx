import { Navigate, Route, Routes } from 'react-router-dom'

import Footer from './components/Footer'
import Navbar from './components/Navbar'
import PrivateRoute from './components/PrivateRoute'
import Experience from './pages/Experience'
import Home from './pages/Home'
import Login from './pages/Login'
import Projects from './pages/Projects'
import Skills from './pages/Skills'
import Dashboard from './pages/Dashboard'

const App = () => (
  <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100">
    <Navbar />
    <main className="flex-1">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/skills" element={<Skills />} />
        <Route path="/experience" element={<Experience />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </main>
    <Footer />
  </div>
)

export default App
