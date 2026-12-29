import { Navigate, Route, Routes } from 'react-router-dom'
import ParentHome from './pages/ParentHome.jsx'
import ChildHome from './pages/ChildHome.jsx'
import Login from './pages/Login.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/parent" replace />} />
      <Route path="/parent" element={<ParentHome />} />
      <Route path="/child" element={<ChildHome />} />
      <Route path="/login" element={<Login />} />
      <Route path="*" element={<Navigate to="/parent" replace />} />
    </Routes>
  )
}