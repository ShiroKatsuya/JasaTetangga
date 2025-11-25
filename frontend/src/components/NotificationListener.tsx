'use client';

import { useEffect } from 'react';
import { io } from 'socket.io-client';
import toast, { Toaster } from 'react-hot-toast';
import { subscribeUserToPush } from '@/lib/notifications';

export default function NotificationListener() {
    useEffect(() => {
        // Subscribe to Push Notifications
        subscribeUserToPush();

        const socket = io('http://localhost:3001');
        const userStr = localStorage.getItem('user');

        socket.on('connect', () => {
            console.log('Connected to socket server');
            if (userStr) {
                const user = JSON.parse(userStr);
                socket.emit('join', user.id);
            }
        });

        socket.on('job:created', (job: any) => {
            toast((t) => (
                <div onClick={() => toast.dismiss(t.id)} className="cursor-pointer">
                    <p className="font-bold text-sm">Jasa Baru Tersedia!</p>
                    <p className="text-xs">{job.title} - Rp {job.price}</p>
                </div>
            ), {
                duration: 5000,
                position: 'top-center',
                style: {
                    background: '#3B82F6',
                    color: '#fff',
                },
            });
        });

        socket.on('message:received', (message: any) => {
            // Don't show toast if we are on the chat page for this user (optional, but good UX)
            // For now, just show toast
            toast((t) => (
                <div onClick={() => {
                    toast.dismiss(t.id);
                    window.location.href = `/messages/${message.senderId}`;
                }} className="cursor-pointer">
                    <p className="font-bold text-sm">Pesan Baru!</p>
                    <p className="text-xs">{message.content}</p>
                </div>
            ), {
                duration: 4000,
                position: 'top-center',
                style: {
                    background: '#10B981',
                    color: '#fff',
                },
            });
        });

        return () => {
            socket.disconnect();
        };
    }, []);

    return <Toaster />;
}
