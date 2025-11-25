'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ProfilePage() {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);

    useEffect(() => {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            setUser(JSON.parse(userStr));
        } else {
            router.push('/login');
        }
    }, [router]);

    const handleLogout = () => {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        router.push('/login');
    };

    if (!user) return null;

    return (
        <div className="p-6 min-h-screen bg-gray-50 pb-24">
            <h1 className="text-2xl font-bold mb-6 text-gray-800">Profil Saya</h1>

            <div className="bg-white p-6 rounded-xl shadow-sm mb-6">
                <div className="flex items-center space-x-4 mb-6">
                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-2xl font-bold">
                        {user.name ? user.name[0].toUpperCase() : 'U'}
                    </div>
                    <div>
                        <h2 className="text-xl font-semibold text-gray-800">{user.name || 'Pengguna'}</h2>
                        <p className="text-gray-500">{user.phoneNumber}</p>
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="p-4 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-500">Status</p>
                        <p className="font-medium text-green-600">Aktif</p>
                    </div>
                </div>
            </div>

            <button
                onClick={handleLogout}
                className="w-full bg-red-50 text-red-600 py-3 rounded-lg font-semibold hover:bg-red-100 transition"
            >
                Keluar
            </button>
        </div>
    );
}
