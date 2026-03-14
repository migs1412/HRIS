import { BrowserRouter, Routes, Route } from "react-router-dom";
import AuthPage from "./pages/login/AuthPage";
import HomePage from "./pages/home/Home";
import DashboardLayout from "./components/layout/Layout";
import SystemModulesPage from "./pages/settings/SystemModulesPage";
import RolesPage from "./pages/settings/RolesPage";
import CompanyPage from "./pages/settings/CompaniesPage";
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
                </Route>

            </Routes>
        </BrowserRouter>
    );
}