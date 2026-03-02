import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AuthPage from "./pages/login/AuthPage";
import DashboardLayout from "./components/layout/Layout";

import DashboardIndex from "./pages/dashboard/Index";
import DevelopersPage from "./pages/maintenance/Developers";
import SitePage from "./pages/maintenance/Sites";
import EmployeePage from "./pages/maintenance/Employees";
import RolesPage from "./pages/maintenance/Roles";
import RoleManage from "./pages/maintenance/RoleManage";
import EmployeeMasterlist from "./pages/employeeMasterlist/EmployeeMasterlist";
import { useModuleAccess } from "./hooks/useModuleAccess";
import EmployeeMasterlistForm from "./pages/employeeMasterlist/EmployeeMasterlistForm";

function RequireModule({
    moduleCode,
    children,
}: {
    moduleCode: string;
    children: React.ReactNode;
}) {
    const { access, loading } = useModuleAccess(moduleCode);

    if (loading) return <div className="p-6">Loading...</div>;
    if (!access?.hasModuleAccess) return <Navigate to="/dashboard" replace />;

    return <>{children}</>;
}

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<AuthPage />} />

                <Route element={<DashboardLayout />}>
                    <Route path="/dashboard" element={<DashboardIndex />} />

                    {/* ✅ Guard ONLY by TOP-LEVEL module */}
                    <Route
                        path="/Maintenance/Developers"
                        element={
                            <RequireModule moduleCode="Developers">
                                <DevelopersPage />
                            </RequireModule>
                        }
                    />
                    <Route
                        path="/Maintenance/Sites"
                        element={
                            <RequireModule moduleCode="Sites">
                                <SitePage />
                            </RequireModule>
                        }
                    />
                    <Route
                        path="/Maintenance/Employees"
                        element={
                            <RequireModule moduleCode="Employees">
                                <EmployeePage />
                            </RequireModule>
                        }
                    />

                    <Route
                        path="/Maintenance/Roles"
                        element={
                            <RequireModule moduleCode="AdminAccess">
                                <RolesPage />
                            </RequireModule>
                        }
                    />
                    <Route
                        path="/Maintenance/AdminAccess"
                        element={
                            <RequireModule moduleCode="AdminAccess">
                                <RolesPage />
                            </RequireModule>
                        }
                    />
                    <Route
                        path="/Maintenance/Roles/New"
                        element={
                            <RequireModule moduleCode="AdminAccess">
                                <RoleManage />
                            </RequireModule>
                        }
                    />
                    <Route
                        path="/Maintenance/Roles/:id"
                        element={
                            <RequireModule moduleCode="AdminAccess">
                                <RoleManage />
                            </RequireModule>
                        }
                    />
                    <Route
                        path="/Employees"
                        element={
                            <RequireModule moduleCode="Employees">
                                <EmployeeMasterlist />
                            </RequireModule>
                        }
                    />
                    <Route
                        path="/Employees/Edit/:id"
                        element={
                            <RequireModule moduleCode="Employees">
                                <EmployeeMasterlistForm />
                            </RequireModule>
                        }
                    />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}