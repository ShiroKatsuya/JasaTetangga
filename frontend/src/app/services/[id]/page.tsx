'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

interface Job {
    id: number;
    title: string;
    description: string;
    price: string;
    status: string;
    latitude: number;
    longitude: number;
    requesterId: number;
    requester: {
        name: string;
        phoneNumber: string;
    };
    workerId?: number;
    createdAt: string;
}

export default function ServiceDetailPage() {
    const { id } = useParams();
    const [job, setJob] = useState<Job | null>(null);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState<any>(null);
    const [address, setAddress] = useState<string>('Memuat alamat...');

    useEffect(() => {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            setUser(JSON.parse(userStr));
        }
    }, []);

    useEffect(() => {
        if (id) {
            fetchJob();
        }
    }, [id]);

    useEffect(() => {
        if (job && job.latitude && job.longitude) {
            fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${job.latitude}&lon=${job.longitude}`)
                .then(res => res.json())
                .then(data => {
                    if (data.display_name) {
                        setAddress(data.display_name);
                    } else {
                        setAddress('Alamat tidak ditemukan');
                    }
                })
                .catch(err => {
                    console.error('Error fetching address:', err);
                    setAddress('Gagal memuat alamat');
                });
        }
    }, [job]);

    const fetchJob = async () => {
        try {
            const res = await fetch(`http://localhost:3001/jobs/${id}`);
            if (res.ok) {
                const data = await res.json();
                setJob(data);
            }
        } catch (error) {
            console.error('Failed to fetch job', error);
        } finally {
            setLoading(false);
        }
    };

    const handleTakeJob = async () => {
        const userStr = localStorage.getItem('user');
        if (!userStr) {
            alert('Silakan login terlebih dahulu');
            return;
        }
        const user = JSON.parse(userStr);

        if (job?.requesterId === user.id) {
            alert('Anda tidak dapat mengambil jasa yang anda minta sendiri');
            return;
        }

        try {
            const res = await fetch(`http://localhost:3001/jobs/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    workerId: user.id,
                    status: 'IN_PROGRESS'
                }),
            });

            if (res.ok) {
                alert('Berhasil mengambil tawaran! Silakan hubungi peminta jasa.');
                fetchJob(); // Refresh data
            } else {
                alert('Gagal mengambil tawaran');
            }
        } catch (error) {
            console.error('Error taking job:', error);
            alert('Terjadi kesalahan');
        }
    };

    if (loading) return <div className="p-6 text-center">Memuat...</div>;
    if (!job) return <div className="p-6 text-center">Jasa tidak ditemukan</div>;

    const isTaken = job.status !== 'OPEN';

    return (
        <div className="min-h-screen bg-white pb-24">
            <div className="h-48 bg-blue-600 relative">
                <div className="absolute -bottom-10 left-6 right-6 bg-white p-6 rounded-xl shadow-lg">
                    <h1 className="text-xl font-bold text-gray-900 mb-1">{job.title}</h1>
                    <p className="text-blue-600 font-semibold text-lg">Rp {parseInt(job.price).toLocaleString('id-ID')}</p>
                    <span className={`inline-block px-2 py-1 rounded text-xs font-semibold mt-2 ${job.status === 'OPEN' ? 'bg-green-100 text-green-800' :
                        job.status === 'COMPLETED' ? 'bg-blue-100 text-blue-800' :
                            'bg-yellow-100 text-yellow-800'
                        }`}>
                        {job.status === 'OPEN' ? 'Tersedia' :
                            job.status === 'COMPLETED' ? 'Sudah Selesai' :
                                'Sedang Dikerjakan'}
                    </span>
                </div>
            </div>

            <div className="mt-16 px-6">
                <div className="mb-6">
                    <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Deskripsi</h2>
                    <p className="text-gray-700 leading-relaxed">{job.description}</p>
                </div>

                <div className="mb-6">
                    <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Peminta</h2>
                    <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center text-gray-500">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                        </div>
                        <div>
                            <p className="font-medium text-gray-900">{job.requester.name || 'Tetangga'}</p>
                            <p className="text-sm text-gray-500">{job.requester.phoneNumber}</p>
                        </div>
                    </div>
                </div>

                <div className="mb-6">
                    <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Lokasi</h2>
                    <div className="flex items-start space-x-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 flex-shrink-0">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                        </div>
                        <p className="text-gray-700 leading-relaxed mt-2">{address}</p>
                    </div>
                </div>

                <div className="space-y-3">
                    <button
                        onClick={handleTakeJob}
                        disabled={isTaken}
                        className={`w-full py-4 rounded-xl font-bold text-lg shadow-lg transition ${isTaken
                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            : 'bg-blue-600 text-white hover:bg-blue-700'
                            }`}
                    >
                        {isTaken ? 'Tawaran Sudah Diambil' : 'Ambil Tawaran Ini'}
                    </button>

                    {isTaken && (
                        <>
                            {job.requesterId === user?.id && job.status === 'IN_PROGRESS' && (
                                <button
                                    onClick={async () => {
                                        if (confirm('Apakah anda yakin jasa ini sudah selesai?')) {
                                            try {
                                                const res = await fetch(`http://localhost:3001/jobs/${id}`, {
                                                    method: 'PUT',
                                                    headers: { 'Content-Type': 'application/json' },
                                                    body: JSON.stringify({ status: 'COMPLETED' }),
                                                });
                                                if (res.ok) {
                                                    alert('Jasa telah diselesaikan!');
                                                    fetchJob();
                                                }
                                            } catch (err) {
                                                console.error(err);
                                                alert('Gagal menyelesaikan jasa');
                                            }
                                        }
                                    }}
                                    className="w-full bg-gray-300 text-gray-700 py-4 rounded-xl font-bold text-lg shadow-lg hover:bg-gray-400 transition mb-3"
                                >
                                    Sudah Selesai
                                </button>
                            )}

                            <button
                                onClick={() => {
                                    const userStr = localStorage.getItem('user');
                                    if (!userStr) return;
                                    const user = JSON.parse(userStr);
                                    // If I am the requester, chat with worker. If I am worker, chat with requester.
                                    const targetId = user.id === job.requesterId ? job.workerId : job.requesterId;
                                    if (targetId) {
                                        window.location.href = `/messages/${targetId}?jobId=${job.id}`;
                                    }
                                }}
                                className="w-full bg-green-600 text-white py-4 rounded-xl font-bold text-lg shadow-lg hover:bg-green-700 transition flex items-center justify-center space-x-2"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                </svg>
                                <span>Hubungi {user?.id === job.requesterId ? 'Pekerja' : 'Peminta'}</span>
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
