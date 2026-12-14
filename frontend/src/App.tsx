import { useEffect } from 'react';
import { Route, Routes } from 'react-router-dom';
import { MainLayout } from './components/layout/MainLayout';
import { RegisterPage } from './pages/auth/register/RegisterPage';
import { LoginPage } from './pages/auth/login/LoginPage';
import { ProfilePage } from './pages/profile/ProfilePage';
import { HomePage } from './pages/home/HomePage';
import { PartnersPage } from './pages/partners/PartnersPage';
import { MatchesPage } from './pages/matches/MatchesPage';
import { TrainersPage } from './pages/trainers/TrainersPage';
import { AdminGuard } from './pages/admin/AdminGuard';
import { AdminUsersPage } from './pages/admin/users/AdminUsersPage';
import { AdminGymsPage } from './pages/admin/gyms/AdminGymsPage';
import { ensureFreshSession } from './state/session';

export function App() {
  useEffect(() => {
    void ensureFreshSession().catch(() => {});
  }, []);

  return (
    <MainLayout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/partners" element={<PartnersPage />} />
        <Route path="/matches" element={<MatchesPage />} />
        <Route path="/trainers" element={<TrainersPage />} />
        <Route path="/users" element={<AdminGuard><AdminUsersPage /></AdminGuard>} />
        <Route path="/gyms" element={<AdminGuard><AdminGymsPage /></AdminGuard>} />
        <Route path="*" element={null} />
      </Routes>
    </MainLayout>
  );
}
