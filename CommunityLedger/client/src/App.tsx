import { BrowserRouter, Routes, Route } from "react-router-dom";
import AuthPage from "./pages/login/AuthPage";
import HomePage from "./pages/home/Home";
import DashboardLayout from "./components/layout/Layout";
import SystemModulesPage from "./pages/settings/SystemModulesPage";
import RolesPage from "./pages/settings/RolesPage";
import CompanyPage from "./pages/settings/CompaniesPage";
<<<<<<< HEAD
=======
import DepartmentPage from "./pages/settings/DepartmentPage";
import PositionsPage from "./pages/settings/PositionsPage";
import LookupsPage from "./pages/settings/LookupsPage";
import AnnouncementsPage from "./pages/settings/AnnouncementsPage";
import EmployeesPage from "./pages/employees/EmployeesPage";
>>>>>>> 27a06ed (Additional)
import { Toaster } from "react-hot-toast";

export default function App() {
    return (
        <BrowserRouter>

            {/* Global Toast Container */}
            <Toaster position="top-right" reverseOrder={false} />

            <Routes>
                <Route path="/" element={<AuthPage />} />

                <Route element={<DashboardLayout />}>
                    <Route path="/home" element={<HomePage />} />
                    <Route path="/Settings/SystemModules" element={<SystemModulesPage />} />
                    <Route path="/Settings/Roles" element={<RolesPage />} />
                    <Route path="/Settings/Company" element={<CompanyPage />} />
<<<<<<< HEAD
=======
                    <Route path="/Settings/Department" element={<DepartmentPage />} />
                    <Route path="/Settings/Position" element={<PositionsPage />} />
                    <Route path="/Settings/Lookups" element={<LookupsPage />} />
                    <Route path="/Settings/Announcement" element={<AnnouncementsPage />} />
                    <Route path="/Employees" element={<EmployeesPage />} />
>>>>>>> 27a06ed (Additional)
                </Route>

            </Routes>
        </BrowserRouter>
    );
}