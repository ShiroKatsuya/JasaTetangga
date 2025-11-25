'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Job {
    id: number;
    title: string;
    description: string;
    price: string;
    status: string;
    requester: {
        name: string;
        phoneNumber: string;
    };
    createdAt: string;
}

export default function ServicesPage() {
    const [jobs, setJobs] = useState<Job[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchJobs();
    }, []);

    const fetchJobs = async () => {
        try {
            const res = await fetch('http://localhost:3001/jobs');
            const data = await res.json();
            setJobs(data);
        } catch (error) {
            console.error('Failed to fetch jobs', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="p-6 text-center text-gray-500">Memuat daftar jasa...</div>;
    }

    return (
        <div className="p-6 min-h-screen bg-gray-50 pb-24">
            <h1 className="text-2xl font-bold mb-6 text-gray-800">Daftar Permintaan</h1>

            <div className="space-y-4">
                {jobs.map((job) => (
                    <Link href={`/services/${job.id}`} key={job.id}>
                        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition mb-4">
                            <div className="flex justify-between items-start mb-2">
                                <h3 className="font-semibold text-lg text-gray-900">{job.title}</h3>
                                <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full font-medium">
                                    Rp {parseInt(job.price).toLocaleString('id-ID')}
                                </span>
                            </div>
                            <p className="text-gray-600 text-sm line-clamp-2 mb-3">{job.description}</p>
                            <div className="flex justify-between items-center text-xs text-gray-500">
                                <div className="flex items-center space-x-1">
                                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                                    <span>{job.status}</span>
                                </div>
                                <span>{new Date(job.createdAt).toLocaleDateString('id-ID')}</span>
                            </div>
                        </div>
                    </Link>
                ))}

                {jobs.length === 0 && (
                    <div className="text-center text-gray-500 py-10">
                        Belum ada permintaan jasa.
                    </div>
                )}
            </div>
        </div>
    );
}
