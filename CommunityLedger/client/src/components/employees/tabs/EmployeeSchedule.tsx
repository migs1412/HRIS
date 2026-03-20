// components/employees/tabs/ScheduleTab.tsx
import React, { useState, useEffect, useCallback } from 'react';
import type { EmployeeScheduleDto, WeeklyScheduleResponse } from '../../../types/employee';
import { employeesApi } from '../../../api/employeesApi';

interface ScheduleTabProps {
    employeeId: number;
    employeeName: string;
}

const DAYS_OF_WEEK = [
    { value: 0, label: 'Sunday', short: 'Sun' },
    { value: 1, label: 'Monday', short: 'Mon' },
    { value: 2, label: 'Tuesday', short: 'Tue' },
    { value: 3, label: 'Wednesday', short: 'Wed' },
    { value: 4, label: 'Thursday', short: 'Thu' },
    { value: 5, label: 'Friday', short: 'Fri' },
    { value: 6, label: 'Saturday', short: 'Sat' },
];

// Helper function to calculate total hours between two times
const calculateTotalHours = (shiftFrom: string | null, shiftTo: string | null, breakStart: string | null, breakEnd: string | null): number => {
    if (!shiftFrom || !shiftTo) return 0;

    const toMinutes = (time: string): number => {
        const [hours, minutes] = time.split(':').map(Number);
        return hours * 60 + minutes;
    };

    let totalMinutes = toMinutes(shiftTo) - toMinutes(shiftFrom);

    // Subtract break time if both break times are provided
    if (breakStart && breakEnd) {
        const breakMinutes = toMinutes(breakEnd) - toMinutes(breakStart);
        if (breakMinutes > 0) {
            totalMinutes -= breakMinutes;
        }
    }

    // Convert minutes to hours with 2 decimal places
    const totalHours = totalMinutes / 60;
    return Math.round(totalHours * 100) / 100;
};

export const ScheduleTab: React.FC<ScheduleTabProps> = ({ employeeId, employeeName }) => {
    const [schedules, setSchedules] = useState<EmployeeScheduleDto[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [editingDay, setEditingDay] = useState<number | null>(null);
    const [editForm, setEditForm] = useState<EmployeeScheduleDto | null>(null);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        loadSchedules();
    }, [employeeId]);

    const loadSchedules = async () => {
        try {
            setLoading(true);
            setError(null);
            const weeklyData = await employeesApi.getWeeklySchedule(employeeId);
            if (weeklyData) {
                const scheduleDtos: EmployeeScheduleDto[] = weeklyData.schedules.map(day => ({
                    dayOfWeek: day.dayOfWeek,
                    totalHoursPerDay: day.totalHoursPerDay,
                    shiftFrom: day.shiftFrom,
                    shiftTo: day.shiftTo,
                    breakStart: day.breakStart,
                    breakEnd: day.breakEnd,
                    isRestDay: day.isRestDay,
                }));
                setSchedules(scheduleDtos);
            } else {
                setSchedules([]);
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load schedules');
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (day: number) => {
        const existing = schedules.find(s => s.dayOfWeek === day);
        setEditingDay(day);
        if (existing) {
            setEditForm({ ...existing });
        } else {
            const defaultShiftFrom = '09:00:00';
            const defaultShiftTo = '18:00:00';
            const defaultBreakStart = '12:00:00';
            const defaultBreakEnd = '13:00:00';
            setEditForm({
                dayOfWeek: day,
                totalHoursPerDay: calculateTotalHours(defaultShiftFrom, defaultShiftTo, defaultBreakStart, defaultBreakEnd),
                shiftFrom: defaultShiftFrom,
                shiftTo: defaultShiftTo,
                breakStart: defaultBreakStart,
                breakEnd: defaultBreakEnd,
                isRestDay: false,
            });
        }
    };

    const handleCancelEdit = () => {
        setEditingDay(null);
        setEditForm(null);
    };

    // Auto-calculate total hours when times change
    const updateFormWithAutoCalculate = useCallback((updates: Partial<EmployeeScheduleDto>) => {
        if (!editForm) return;

        const newForm = { ...editForm, ...updates };

        // Auto-calculate total hours if not a rest day and shift times are present
        if (!newForm.isRestDay && newForm.shiftFrom && newForm.shiftTo) {
            newForm.totalHoursPerDay = calculateTotalHours(
                newForm.shiftFrom,
                newForm.shiftTo,
                newForm.breakStart,
                newForm.breakEnd
            );
        } else if (newForm.isRestDay) {
            newForm.totalHoursPerDay = 0;
        }

        setEditForm(newForm);
    }, [editForm]);

    const handleSave = async () => {
        if (!editForm) return;

        try {
            setSaving(true);
            setError(null);

            // Prepare data for saving
            let dataToSave: EmployeeScheduleDto;

            if (editForm.isRestDay) {
                // For rest days, set all times to null and total hours to 0
                dataToSave = {
                    dayOfWeek: editForm.dayOfWeek,
                    totalHoursPerDay: 0,
                    shiftFrom: null,
                    shiftTo: null,
                    breakStart: null,
                    breakEnd: null,
                    isRestDay: true,
                };
            } else {
                // Validate working day
                if (!editForm.shiftFrom || !editForm.shiftTo) {
                    setError('Shift start and end times are required for working days');
                    return;
                }

                if (editForm.shiftFrom >= editForm.shiftTo) {
                    setError('Shift start time must be before shift end time');
                    return;
                }

                if (editForm.breakStart && editForm.breakEnd) {
                    if (editForm.breakStart >= editForm.breakEnd) {
                        setError('Break start time must be before break end time');
                        return;
                    }
                    if (editForm.breakStart < editForm.shiftFrom || editForm.breakEnd > editForm.shiftTo) {
                        setError('Break time must be within shift hours');
                        return;
                    }
                }

                // Ensure times are properly formatted
                dataToSave = {
                    dayOfWeek: editForm.dayOfWeek,
                    totalHoursPerDay: editForm.totalHoursPerDay,
                    shiftFrom: editForm.shiftFrom,
                    shiftTo: editForm.shiftTo,
                    breakStart: editForm.breakStart || null,
                    breakEnd: editForm.breakEnd || null,
                    isRestDay: false,
                };
            }

            const saved = await employeesApi.createOrUpdateSchedule(employeeId, dataToSave);

            // Update schedules list
            setSchedules(prev => {
                const index = prev.findIndex(s => s.dayOfWeek === editForm.dayOfWeek);
                if (index >= 0) {
                    const updated = [...prev];
                    updated[index] = saved;
                    return updated;
                } else {
                    return [...prev, saved];
                }
            });

            setEditingDay(null);
            setEditForm(null);
        } catch (err) {
            console.error('Save error:', err);
            setError(err instanceof Error ? err.message : 'Failed to save schedule');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (dayOfWeek: number) => {
        if (!confirm(`Delete schedule for ${DAYS_OF_WEEK[dayOfWeek].label}?`)) return;

        try {
            setSaving(true);
            setError(null);
            await employeesApi.deleteSchedule(employeeId, dayOfWeek);
            setSchedules(prev => prev.filter(s => s.dayOfWeek !== dayOfWeek));
            if (editingDay === dayOfWeek) {
                setEditingDay(null);
                setEditForm(null);
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to delete schedule');
        } finally {
            setSaving(false);
        }
    };

    const getScheduleForDay = (day: number): EmployeeScheduleDto | undefined => {
        return schedules.find(s => s.dayOfWeek === day);
    };

    const formatTime = (time: string | null | undefined): string => {
        if (!time) return '--:--';
        return time.substring(0, 5);
    };

    const formatTimeForInput = (time: string | null | undefined): string => {
        if (!time) return '';
        return time.substring(0, 5);
    };

    const renderEditableRow = () => {
        if (!editForm) return null;

        return (
            <tr className="bg-blue-50 border-b-2 border-blue-200">
                <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm font-medium text-gray-900">
                        {DAYS_OF_WEEK[editForm.dayOfWeek].label}
                    </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={!editForm.isRestDay}
                            onChange={(e) => {
                                const isWorking = e.target.checked;
                                if (!isWorking) {
                                    updateFormWithAutoCalculate({
                                        isRestDay: true,
                                        totalHoursPerDay: 0,
                                        shiftFrom: null,
                                        shiftTo: null,
                                        breakStart: null,
                                        breakEnd: null,
                                    });
                                } else {
                                    const defaultShiftFrom = '09:00:00';
                                    const defaultShiftTo = '18:00:00';
                                    const defaultBreakStart = '12:00:00';
                                    const defaultBreakEnd = '13:00:00';
                                    updateFormWithAutoCalculate({
                                        isRestDay: false,
                                        shiftFrom: defaultShiftFrom,
                                        shiftTo: defaultShiftTo,
                                        breakStart: defaultBreakStart,
                                        breakEnd: defaultBreakEnd,
                                    });
                                }
                            }}
                            className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                        />
                        <span className="text-sm text-gray-700">
                            {!editForm.isRestDay ? 'Working' : 'Rest Day'}
                        </span>
                    </label>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                    {!editForm.isRestDay ? (
                        <div className="flex gap-2">
                            <input
                                type="time"
                                value={formatTimeForInput(editForm.shiftFrom)}
                                onChange={(e) => {
                                    const newTime = e.target.value + ':00';
                                    updateFormWithAutoCalculate({ shiftFrom: newTime });
                                }}
                                className="w-28 px-2 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <span className="text-gray-500">-</span>
                            <input
                                type="time"
                                value={formatTimeForInput(editForm.shiftTo)}
                                onChange={(e) => {
                                    const newTime = e.target.value + ':00';
                                    updateFormWithAutoCalculate({ shiftTo: newTime });
                                }}
                                className="w-28 px-2 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    ) : (
                        <span className="text-sm text-gray-400">--:--</span>
                    )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                    {!editForm.isRestDay ? (
                        <div className="flex gap-2">
                            <input
                                type="time"
                                value={formatTimeForInput(editForm.breakStart)}
                                onChange={(e) => {
                                    const newTime = e.target.value ? e.target.value + ':00' : null;
                                    updateFormWithAutoCalculate({ breakStart: newTime });
                                }}
                                className="w-28 px-2 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <span className="text-gray-500">-</span>
                            <input
                                type="time"
                                value={formatTimeForInput(editForm.breakEnd)}
                                onChange={(e) => {
                                    const newTime = e.target.value ? e.target.value + ':00' : null;
                                    updateFormWithAutoCalculate({ breakEnd: newTime });
                                }}
                                className="w-28 px-2 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    ) : (
                        <span className="text-sm text-gray-400">--:--</span>
                    )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm font-semibold text-gray-900">
                        {editForm.totalHoursPerDay} hrs
                    </span>
                    <span className="text-xs text-gray-500 ml-1">(auto)</span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-center">
                    <div className="flex gap-2 justify-center">
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className="text-green-600 hover:text-green-900 focus:outline-none disabled:opacity-50"
                            title="Save"
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                        </button>
                        <button
                            onClick={handleCancelEdit}
                            disabled={saving}
                            className="text-red-600 hover:text-red-900 focus:outline-none disabled:opacity-50"
                            title="Cancel"
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </td>
            </tr>
        );
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="p-4">
            {error && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md">
                    <div className="flex justify-between items-start">
                        <p className="text-sm text-red-800">{error}</p>
                        <button
                            onClick={() => setError(null)}
                            className="text-red-600 hover:text-red-800"
                        >
                            <span className="sr-only">Dismiss</span>
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>
            )}

            <div className="overflow-x-auto border border-gray-200 rounded-lg">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Day
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Status
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Shift
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Break
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Total Hours
                            </th>
                            <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {renderEditableRow()}
                        {DAYS_OF_WEEK.map((day) => {
                            // Skip rendering the day that's being edited
                            if (editingDay === day.value) return null;

                            const schedule = getScheduleForDay(day.value);
                            const isRestDay = schedule?.isRestDay ?? true;
                            const shiftFrom = schedule?.shiftFrom;
                            const shiftTo = schedule?.shiftTo;
                            const breakStart = schedule?.breakStart;
                            const breakEnd = schedule?.breakEnd;

                            return (
                                <tr key={day.value} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="text-sm font-medium text-gray-900">
                                            {day.label}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${isRestDay
                                                ? 'bg-gray-100 text-gray-800'
                                                : 'bg-green-100 text-green-800'
                                            }`}>
                                            {isRestDay ? 'Rest Day' : 'Working Day'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {!isRestDay && shiftFrom && shiftTo ? (
                                            <span className="text-sm text-gray-900">
                                                {formatTime(shiftFrom)} - {formatTime(shiftTo)}
                                            </span>
                                        ) : (
                                            <span className="text-sm text-gray-400">--:--</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {!isRestDay && breakStart && breakEnd ? (
                                            <span className="text-sm text-gray-900">
                                                {formatTime(breakStart)} - {formatTime(breakEnd)}
                                            </span>
                                        ) : (
                                            <span className="text-sm text-gray-400">--:--</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {!isRestDay && schedule?.totalHoursPerDay ? (
                                            <span className="text-sm text-gray-900">
                                                {schedule.totalHoursPerDay} hrs
                                            </span>
                                        ) : (
                                            <span className="text-sm text-gray-400">0 hrs</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-center">
                                        <div className="flex gap-2 justify-center">
                                            <button
                                                onClick={() => handleEdit(day.value)}
                                                className="text-blue-600 hover:text-blue-900 focus:outline-none"
                                                title="Edit"
                                            >
                                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                </svg>
                                            </button>
                                            {!isRestDay && (
                                                <button
                                                    onClick={() => handleDelete(day.value)}
                                                    className="text-red-600 hover:text-red-900 focus:outline-none"
                                                    title="Delete"
                                                >
                                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                    </svg>
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            <div className="mt-4 flex justify-end">
                <button
                    onClick={loadSchedules}
                    disabled={loading}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                >
                    Refresh
                </button>
            </div>
        </div>
    );
};