'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface Conversation {
    user: {
        id: number;
        name: string;
        phoneNumber: string;
    };
    lastMessage: {
        content: string;
        createdAt: string;
    };
}

export default function MessagesPage() {
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        fetchConversations();
    }, []);

    const fetchConversations = async () => {
        const userStr = localStorage.getItem('user');
        const token = localStorage.getItem('token');

        if (!userStr || !token) {
            router.push('/login');
            return;
        }

        try {
            const res = await fetch('http://localhost:3001/messages/conversations', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (res.ok) {
                const data = await res.json();
                setConversations(data);
            }
        } catch (error) {
            console.error('Failed to fetch conversations', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="p-6 text-center">Memuat pesan...</div>;

    return (
        <div className="p-6 min-h-screen bg-gray-50 pb-24">
            <h1 className="text-2xl font-bold mb-6 text-gray-800">Pesan</h1>

            {conversations.length === 0 ? (
                <div className="bg-white p-8 rounded-xl shadow-sm text-center">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">Belum ada pesan</h3>
                    <p className="text-gray-500">Mulai percakapan dengan mengambil tawaran jasa.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {conversations.map((conv, index) => (
                        <div
                            key={index}
                            onClick={() => router.push(`/messages/${conv.user.id}`)}
                            className="bg-white p-4 rounded-xl shadow-sm flex items-center space-x-4 cursor-pointer hover:bg-gray-50 transition"
                        >
                            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">
                                {conv.user.name ? conv.user.name[0].toUpperCase() : 'U'}
                            </div>
                            <div className="flex-1 min-w-0">
                                <h3 className="font-semibold text-gray-900 truncate">{conv.user.name || conv.user.phoneNumber}</h3>
                                <p className="text-sm text-gray-500 truncate">{conv.lastMessage.content}</p>
                            </div>
                            <span className="text-xs text-gray-400">
                                {new Date(conv.lastMessage.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
