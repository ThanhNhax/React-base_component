import React from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';

export default function ShadcnLayout({ children, title }) {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleLogout = () => {
        dispatch({ type: 'auth/signOut' });
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            <header className="bg-white border-b px-6 py-4 flex items-center justify-between shadow-sm sticky top-0 z-10">
                <div className="flex items-center gap-4">
                    <div className="w-8 h-8 bg-blue-600 rounded-md flex items-center justify-center text-white font-bold">B</div>
                    <h1 className="text-xl font-semibold text-slate-800">{title || 'Boilerplate Admin'}</h1>
                </div>
                <div className="flex items-center gap-4">
                    <span className="text-sm font-medium text-slate-600 px-3 py-1 bg-slate-100 rounded-full">Admin User</span>
                    <button 
                        onClick={handleLogout}
                        className="text-sm text-red-600 font-medium hover:text-red-700 hover:bg-red-50 px-3 py-1.5 rounded-md transition-colors"
                    >
                        Logout
                    </button>
                </div>
            </header>
            <main className="flex-1 flex overflow-hidden">
                <div className="w-64 bg-white border-r flex flex-col py-4">
                    <div className="px-4 pb-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">Menu</div>
                    <a href="/demo/users" className="px-4 py-2 mx-2 text-sm text-slate-700 hover:bg-slate-100 rounded-md font-medium transition-colors">
                        Demo TanStack Table
                    </a>
                </div>
                <div className="flex-1 p-6 overflow-auto">
                    {children}
                </div>
            </main>
        </div>
    );
}