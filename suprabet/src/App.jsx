import { AuthProvider } from "./context/AuthProvider"
import { UserProvider } from "./context/UserContext.jsx"
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import ProtectedRoute from "./components/ProtectedRoute"
import Login from "./pages/auth/Login"
import Register from "./pages/auth/Register"

import AdminDashboard from "./pages/admin/AdminDashboard"
import ManageEvents from "./pages/admin/ManageEvents"
import EventResult from "./pages/admin/EventResult"

import UserDashboard from "./pages/user/UserDashboard"
import BetHistory from "./pages/user/BetHistory"
import Ranking from "./pages/user/Ranking"
import Achievements from "./pages/user/Achievements"
import UserLayout from "./components/UserLayout"
import AdminLayout from "./components/AdminLayout/AdminLayout"
import Events from "./components/AdminLayout/Events"

import ManageUsers from "./pages/admin/ManageUsers"
import Statistics from "./pages/admin/Statistics"




import NotFound from "./pages/NotFound"

export default function App() {
  return (
    <AuthProvider>
      <UserProvider>
        <BrowserRouter>
          <Routes>

            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route element={<ProtectedRoute role="admin" />}>
              <Route element={<AdminLayout />}>
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/admin/events" element={<ManageEvents />} />
                <Route path="/admin/events/:id/result" element={<EventResult />} />
                <Route path="/admin/users" element={<ManageUsers />} />
                <Route path="/admin/statistics" element={<Statistics />} />
              </Route>
            </Route>

            <Route element={<ProtectedRoute role="user" />}>
              <Route element={<UserLayout />}>
                <Route path="/dashboard" element={<UserDashboard />} />
                <Route path="/events" element={<Events />} />
                <Route path="/bets" element={<BetHistory />} />
                <Route path="/ranking" element={<Ranking />} />
                <Route path="/achievements" element={<Achievements />} />
              </Route>
            </Route>

            <Route path="*" element={<NotFound />} />

          </Routes>
        </BrowserRouter>
      </UserProvider>
    </AuthProvider>
  )
}