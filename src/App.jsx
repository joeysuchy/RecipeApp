import { Routes, Route } from 'react-router-dom'
import { Home } from './pages/Home.jsx'
import { RecipePage } from './pages/RecipePage.jsx'
import { Signup } from './pages/Signup.jsx'
import { Login } from './pages/Login.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/recipe/:id" element={<RecipePage />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/login" element={<Login />} />
    </Routes>
  )
}