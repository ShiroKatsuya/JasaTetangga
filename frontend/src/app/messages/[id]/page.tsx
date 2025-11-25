'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { io } from 'socket.io-client';

interface Message {
    id: number;
    content: string;
    senderId: number;
    jobId?: number;
    createdAt: string;
}

export default function ChatPage() {
    const { id } = useParams(); // otherUserId
    const router = useRouter();
    const searchParams = useSearchParams();
    const jobId = searchParams.get('jobId');

    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [currentUserId, setCurrentUserId] = useState<number | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const socketRef = useRef<any>(null);

    useEffect(() => {
        const userStr = localStorage.getItem('user');
        const token = localStorage.getItem('token');

        if (!userStr || !token) {
            router.push('/login');
            return;
        }

        const user = JSON.parse(userStr);
        setCurrentUserId(user.id);

        // Fetch initial messages
        let url = `http://localhost:3001/messages/${id}`;
        if (jobId) {
            url += `?jobId=${jobId}`;
        }

        fetch(url, {
            headers: { 'Authorization': `Bearer ${token}` }
        })
            .then(res => res.json())
            .then(data => setMessages(data))
            .catch(err => console.error(err));

        // Socket setup
        socketRef.current = io('http://localhost:3001');

        // Join room
        socketRef.current.emit('join', user.id);

        socketRef.current.on('message:received', (message: Message) => {
            // Only add message if it belongs to this conversation
            // i.e. if sender is the person we are chatting with OR if I sent it (though I usually add my own optimistically)
            // But here we want to catch real-time messages from the other person.
            // Also need to check if the message is for ME (which it should be if I joined my room)
            // AND if it is from the person I'm currently viewing (id).
            // OR if I sent it from another device.
            if (message.senderId === parseInt(id as string) || message.senderId === user.id) {
                // Filter by jobId if present in current view
                if (jobId && message.jobId && message.jobId !== parseInt(jobId)) {
                    return;
                }

                setMessages(prev => {
                    // Prevent duplicates if necessary (though simple append is usually fine if backend doesn't echo back to sender's socket immediately for optimistic UI)
                    // But here we are listening to 'message:received'.
                    // If I sent it, I already added it optimistically?
                    // The backend emits 'message:received' to `user:${receiverId}`.
                    // So if I am the sender, I won't receive this event unless I am also the receiver (self-chat).
                    // Wait, backend code:
                    // req.io.to(`user:${receiverId}`).emit('message:received', message);
                    // So ONLY the receiver gets the event.
                    // So if I am the sender, I don't get the event.
                    // So I don't need to check message.senderId === user.id logic for duplicates from socket.
                    // BUT, if I have multiple tabs open, the other tab should see my sent message?
                    // The backend currently only emits to receiver.
                    // To support multi-device sync, backend should also emit to `user:${senderId}`.
                    // For now, let's stick to the requirement: "appear instantly on both sides".
                    // If I am the sender, I add it manually in handleSend.
                    // If I am the receiver, I get it via socket.
                    return [...prev, message];
                });
                scrollToBottom();
            }
        });

        // Request Notification Permission and Subscribe
        if ('serviceWorker' in navigator && 'PushManager' in window) {
            navigator.serviceWorker.ready.then(async (registration) => {
                try {
                    const permission = await Notification.requestPermission();
                    if (permission === 'granted') {
                        const subscription = await registration.pushManager.subscribe({
                            userVisibleOnly: true,
                            applicationServerKey: 'BOO0OJIbgxAMOEws2Y5oyCqUi1uDXNaBygOwFduIsNVxhBjxkqGB-MeNM8AAeX_9jmJWk-_SENhbKYbRNMRekIUU' // Public Key from backend .env
                        });

                        // Send subscription to backend
                        await fetch('http://localhost:3001/notifications/subscribe', {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                                'Authorization': `Bearer ${token}`
                            },
                            body: JSON.stringify({ subscription })
                        });
                    }
                } catch (error) {
                    console.error('Error subscribing to push:', error);
                }
            });
        }

        return () => {
            if (socketRef.current) socketRef.current.disconnect();
        };
    }, [id, router, jobId]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        const token = localStorage.getItem('token');

        try {
            const res = await fetch('http://localhost:3001/messages', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    content: newMessage,
                    receiverId: id,
                    jobId: jobId ? parseInt(jobId) : null
                })
            });

            if (res.ok) {
                const sentMsg = await res.json();
                setMessages(prev => [...prev, sentMsg]);
                setNewMessage('');
            }
        } catch (error) {
            console.error('Failed to send message', error);
        }
    };

    const handleShareLocation = () => {
        if (!navigator.geolocation) {
            alert('Geolocation is not supported by your browser');
            return;
        }

        navigator.geolocation.getCurrentPosition(async (position) => {
            const { latitude, longitude } = position.coords;

            try {
                // Reverse geocoding using Nominatim
                const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
                const data = await res.json();

                if (data.display_name) {
                    const address = data.display_name;
                    // Send address as message
                    const token = localStorage.getItem('token');
                    const sendRes = await fetch('http://localhost:3001/messages', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${token}`
                        },
                        body: JSON.stringify({
                            content: `📍 Lokasi Saya: ${address}`,
                            receiverId: id
                        })
                    });

                    if (sendRes.ok) {
                        const sentMsg = await sendRes.json();
                        setMessages(prev => [...prev, sentMsg]);
                    }
                }
            } catch (error) {
                console.error('Error getting location:', error);
                alert('Gagal mendapatkan lokasi');
            }
        }, () => {
            alert('Gagal mendapatkan lokasi. Pastikan GPS aktif.');
        });
    };

    return (
        <div className="flex flex-col h-screen bg-gray-100">
            {/* Header */}
            <div className="bg-white px-4 py-3 shadow-sm flex items-center space-x-4 fixed top-0 left-0 right-0 z-20 max-w-md mx-auto border-b border-gray-200">
                <button onClick={() => router.back()} className="text-gray-600 hover:bg-gray-100 p-2 rounded-full transition">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                </button>
                <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold shadow-sm">
                        U
                    </div>
                    <div>
                        <h1 className="font-bold text-gray-800 text-lg leading-tight">Chat</h1>
                        <p className="text-xs text-green-500 font-medium flex items-center">
                            <span className="w-2 h-2 bg-green-500 rounded-full mr-1"></span>
                            Online
                        </p>
                    </div>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 pt-24 pb-24 space-y-6 bg-[#f0f2f5]">
                {messages.length === 0 && (
                    <div className="text-center text-gray-400 mt-10">
                        <p>Belum ada pesan.</p>
                        <p className="text-sm">Mulai percakapan sekarang!</p>
                    </div>
                )}
                {messages.map((msg, index) => {
                    const isMe = msg.senderId === currentUserId;
                    const showTime = index === 0 || new Date(msg.createdAt).getTime() - new Date(messages[index - 1].createdAt).getTime() > 5 * 60 * 1000;

                    return (
                        <div key={msg.id} className="space-y-1">
                            {showTime && (
                                <div className="flex justify-center my-4">
                                    <span className="text-xs text-gray-400 bg-gray-200 px-2 py-1 rounded-full">
                                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                </div>
                            )}
                            <div className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[80%] px-4 py-2 rounded-2xl shadow-sm relative ${isMe
                                    ? 'bg-blue-600 text-white rounded-br-none'
                                    : 'bg-white text-gray-800 rounded-bl-none border border-gray-100'
                                    }`}>
                                    <p className="text-[15px] leading-relaxed">{msg.content}</p>
                                    <p className={`text-[10px] mt-1 text-right ${isMe ? 'text-blue-100' : 'text-gray-400'}`}>
                                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </p>
                                </div>
                            </div>
                        </div>
                    );
                })}
                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="fixed bottom-0 left-0 right-0 bg-white p-3 border-t border-gray-200 max-w-md mx-auto z-20">
                <form onSubmit={handleSend} className="flex items-end space-x-2 bg-gray-100 p-2 rounded-3xl">
                    <button
                        type="button"
                        onClick={handleShareLocation}
                        className="p-2 text-gray-500 hover:text-blue-600 transition"
                        title="Bagikan Lokasi"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                    </button>
                    <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Ketik pesan..."
                        className="flex-1 bg-transparent px-4 py-2 focus:outline-none text-gray-800 placeholder-gray-500 max-h-32"
                    />
                    <button
                        type="submit"
                        disabled={!newMessage.trim()}
                        className={`p-3 rounded-full transition-all duration-200 ${newMessage.trim()
                            ? 'bg-blue-600 text-white shadow-md hover:bg-blue-700 transform hover:scale-105'
                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            }`}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                        </svg>
                    </button>
                </form>
            </div>
        </div>
    );
}
