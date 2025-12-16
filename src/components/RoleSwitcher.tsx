import React, { useState } from 'react';
import { useAuthStore } from '../store/authStore';

const RoleSwitcher: React.FC = () => {
    const { user, setUser } = useAuthStore();
    const [isOpen, setIsOpen] = useState(false);

    if (!user) return null;

    const roles: ('staff' | 'manager')[] = ['staff', 'manager'];

    const handleRoleChange = (newRole: 'staff' | 'manager') => {
        setUser({ ...user, role: newRole });
        setIsOpen(false);
    };

    return (
        <div className="fixed bottom-4 right-4 z-50">
            <div className="relative">
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-3 rounded-full shadow-lg transition-all font-medium text-sm flex items-center space-x-2"
                >
                    <span>🔄</span>
                    <span>Test Role</span>
                </button>

                {isOpen && (
                    <div className="absolute bottom-full right-0 mb-2 bg-white rounded-lg shadow-xl border border-gray-200 p-4 min-w-[240px]">
                        <p className="text-xs font-semibold text-gray-500 uppercase mb-3">Switch Role for Testing</p>
                        <div className="space-y-2">
                            {roles.map((role) => (
                                <button
                                    key={role}
                                    onClick={() => handleRoleChange(role)}
                                    className={`w-full text-left px-4 py-3 rounded-lg transition font-medium ${user.role === role
                                            ? 'bg-blue-100 text-blue-700 border-2 border-blue-500'
                                            : 'bg-gray-50 text-gray-700 hover:bg-gray-100 border-2 border-transparent'
                                        }`}
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="capitalize font-semibold">{role}</span>
                                        {user.role === role && <span className="text-xs">✓ Active</span>}
                                    </div>
                                </button>
                            ))}
                        </div>
                        <p className="text-xs text-gray-500 mt-3 leading-relaxed">
                            Switch between Staff and Manager roles to test different permissions and features.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default RoleSwitcher;
