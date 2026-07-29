import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import AuthLayout from './layouts/AuthLayout';
import DashboardLayout from './layouts/DashboardLayout';
import ProtectedRoute from './layouts/ProtectedRoute';
import FacultyLogin from './pages/Faculty/Login';
import StudentLogin from './pages/Student/Login';
import FacultyDashboard from './pages/Faculty/Dashboard';
import StudentDashboard from './pages/Student/Dashboard';
import QuizActive from './pages/Student/QuizActive';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/student/login" replace />} />
          
          <Route element={<AuthLayout />}>
            <Route path="/faculty/login" element={<FacultyLogin />} />
            <Route path="/student/login" element={<StudentLogin />} />
          </Route>

          <Route element={<DashboardLayout allowedRoles={['FACULTY', 'ADMIN']} />}>
            <Route path="/faculty/dashboard" element={<FacultyDashboard />} />
          </Route>
          
          <Route element={<DashboardLayout allowedRoles={['STUDENT']} />}>
            <Route path="/student/dashboard" element={<StudentDashboard />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['STUDENT']} />}>
            <Route path="/quiz/active" element={<QuizActive />} />
            <Route path="/quiz/active/:quizId" element={<QuizActive />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
