import fs from 'fs';
import path from 'path';

console.log("🛠️ Đang khôi phục thủ công các file core...");

const filesToRecreate = {
    "src/index.jsx": `import React from 'react';
import ReactDOM from 'react-dom/client';
import Root from './App';
import './index.css';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
    <React.StrictMode>
        <Root />
    </React.StrictMode>
);`,

    "src/layouts/index.jsx": `export { default as ShadcnLayout } from './shadcn-layout/ShadcnLayout';`,

    "src/layouts/shadcn-layout/ShadcnLayout.jsx": `import React from 'react';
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
}`,

    "src/components/auth/LoginForm.jsx": `import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';

export default function LoginForm() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);

    const handleLogin = (e) => {
        e.preventDefault();
        setIsLoading(true);
        setTimeout(() => {
            const mockUser = { username: "admin", role: "admin" };
            dispatch({
                type: "auth/updateAuth",
                payload: {
                    user: mockUser,
                    menus: [{
                        MenuCode: "demo-users",
                        MenuName: "Demo TanStack Table",
                        MenuPath: "/demo/users",
                        ParentMenuCode: null,
                        DisplayOrder: 1,
                        MenuType: "Demo",
                    }],
                    access_token: "mock-token-123",
                    refresh_token: "mock-refresh-456"
                }
            });
            navigate('/');
        }, 800);
    };

    return (
        <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-white rounded-xl shadow-xl overflow-hidden">
                <div className="p-8">
                    <div className="text-center mb-8">
                        <h2 className="text-3xl font-bold text-slate-900">Welcome Back</h2>
                        <p className="text-slate-500 mt-2">Sign in to your account</p>
                    </div>
                    <form onSubmit={handleLogin} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Email or Username</label>
                            <input type="text" defaultValue="admin" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                            <input type="password" defaultValue="admin" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" />
                        </div>
                        <button type="submit" disabled={isLoading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition-colors flex justify-center items-center">
                            {isLoading ? "Signing in..." : "Sign In"}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}`,

    "src/api/system/index.jsx": `export const SystemClient = {
    Auth: {
        refreshToken: async () => true,
    },
    Account: {
        getMyAccount: async () => ({ status: 200, data: { Data: { UserInfo: { username: "admin" }, FavoMenu: [] } } })
    }
};`,

    "src/components/notify/toastStack/index.jsx": `import React from 'react';
export default function ToastStack() {
    return <div className="fixed bottom-4 right-4 z-50"></div>;
}`
};

for (const [filePath, content] of Object.entries(filesToRecreate)) {
    const fullPath = path.join(process.cwd(), filePath);
    const dir = path.dirname(fullPath);
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(fullPath, content, 'utf8');
    console.log(`✅ Đã khôi phục: ${filePath}`);
}

console.log("\n✨ Khôi phục thủ công thành công! Bạn hãy F5 trình duyệt để xem kết quả.");
