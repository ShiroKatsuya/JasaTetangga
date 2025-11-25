'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import LocationPickerWrapper from '@/components/LocationPickerWrapper';

export default function PostJobPage() {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [price, setPrice] = useState('');
    const [latitude, setLatitude] = useState<number | null>(null);
    const [longitude, setLongitude] = useState<number | null>(null);
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        const userStr = localStorage.getItem('user');
        if (!userStr) {
            alert('Silakan login terlebih dahulu');
            router.push('/login');
            return;
        }
        const user = JSON.parse(userStr);

        if (latitude === null || longitude === null) {
            alert('Mohon pilih lokasi di peta');
            setLoading(false);
            return;
        }

        try {
            const res = await fetch('http://localhost:3001/jobs', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title,
                    description,
                    price: parseFloat(price),
                    latitude,
                    longitude,
                    requesterId: user.id,
                }),
            });

            if (res.ok) {
                alert('Jasa berhasil diposting!');
                router.push('/services');
            } else {
                alert('Gagal memposting jasa');
            }
        } catch (error) {
            alert('Terjadi kesalahan');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-6 min-h-screen bg-gray-50 pb-24">
            <h1 className="text-2xl font-bold mb-6 text-black">Minta Bantuan</h1>

            <form onSubmit={handleSubmit} className="space-y-4 bg-white p-6 rounded-xl shadow-sm">
                <div>
                    <label className="block text-sm font-medium text-black mb-1">Judul Bantuan</label>
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Contoh: Bantu angkat galon"
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-black"
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-black mb-1">Deskripsi Detail</label>
                    <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Jelaskan detail bantuan yang dibutuhkan..."
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none h-32 text-black"
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-black mb-1">Penawaran Harga (Rp)</label>
                    <input
                        type="number"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        placeholder="10000"
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-black"
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-black mb-1">Lokasi</label>
                    <div className="mb-2 text-xs text-black">Ketuk peta untuk memilih lokasi</div>
                    <LocationPickerWrapper onLocationSelect={(lat, lng) => {
                        setLatitude(lat);
                        setLongitude(lng);
                    }} />
                </div>

                <div className="pt-4">
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50"
                    >
                        {loading ? 'Memposting...' : 'Posting Permintaan'}
                    </button>
                </div>
            </form>
        </div>
    );
}
