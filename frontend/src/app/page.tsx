import Image from "next/image";
import MapWrapper from '@/components/MapWrapper';

export default function Home() {
  return (
    <div className="relative h-full">
      <MapWrapper />

      {/* Floating Search Bar */}
      <div className="absolute top-4 left-4 right-4 z-[400]">
        <div className="bg-white rounded-lg shadow-lg p-3 flex items-center space-x-2">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Cari jasa (misal: angkat galon)"
            className="flex-1 outline-none text-sm text-black placeholder:text-black"
          />
        </div>
      </div>
    </div>
  );
}
