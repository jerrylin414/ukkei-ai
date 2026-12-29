import { Navigate, Route, Routes } from 'react-router-dom'
import LifeHome from './pages/LifeHome.jsx'
import ParentHome from './pages/ParentHome.jsx'
import ChildHome from './pages/ChildHome.jsx'
import Login from './pages/Login.jsx'
import PublicProfile, { EditProfile } from './pages/PublicProfile.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LifeHome />} />
      <Route path="/login" element={<Login />} />
      <Route path="/u/:id" element={<PublicProfile />} />
      <Route path="/me/edit" element={<EditProfile />} />
      <Route path="/parent" element={<ParentHome />} />
      <Route path="/child" element={<ChildHome />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
