'use client'

import { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// 1. MEMBUAT IKON PENANDA (MARKER) MODERN CUSTOM DENGAN SVG
const createModernMarker = (isActive: boolean) => {
  const fillColor = isActive ? '#ef4444' : '#2f4b2e'; 
  const scale = isActive ? 'scale(1.15)' : 'scale(1)';
  const dropShadow = isActive ? 'drop-shadow(0 8px 12px rgba(239, 68, 68, 0.4))' : 'drop-shadow(0 4px 6px rgba(0,0,0,0.3))';
  const zIndex = isActive ? '999 !important' : '1';

  const svgString = `
    <div style="transform: ${scale}; transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275); filter: ${dropShadow}; z-index: ${zIndex}; position: relative;">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="36" height="36" fill="${fillColor}" stroke="white" stroke-width="1.5">
        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
        <circle cx="12" cy="10" r="3.5" fill="white" stroke="none"></circle>
      </svg>
    </div>
  `;

  return L.divIcon({
    className: 'bg-transparent border-none', 
    html: svgString,
    iconSize: [36, 36],
    iconAnchor: [18, 36], 
    popupAnchor: [0, -36] 
  });
}

const defaultModernIcon = createModernMarker(false)
const activeModernIcon = createModernMarker(true)

// 2. KONTROL TOMBOL BARU: "KEMBALI KE DESA PETAK"
function RecenterControl({ center, zoom }: { center: [number, number], zoom: number }) {
  const map = useMap();
  
  useEffect(() => {
    const CustomControl = L.Control.extend({
      options: { position: 'topleft' },
      onAdd: function () {
        const container = L.DomUtil.create('div', 'leaflet-bar leaflet-control');
        const button = L.DomUtil.create('a', '', container);
        
        button.href = '#';
        button.title = 'Kembali ke Desa Petak';
        button.setAttribute('role', 'button');
        button.setAttribute('aria-label', 'Kembali ke Desa Petak');
        
        button.style.display = 'flex';
        button.style.alignItems = 'center';
        button.style.justifyContent = 'center';
        button.style.cursor = 'pointer';

        button.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="3"></circle></svg>`;

        L.DomEvent.disableClickPropagation(button);
        L.DomEvent.on(button, 'click', function (e) {
          L.DomEvent.preventDefault(e);
          map.flyTo(center, zoom, { animate: true, duration: 1.5 });
        });

        return container;
      }
    });

    const control = new CustomControl();
    map.addControl(control);

    return () => {
      map.removeControl(control);
    };
  }, [map, center, zoom]);

  return null;
}

// 3. MENGATUR PERGERAKAN PETA SAAT MARKER UMKM DIKLIK
function MapUpdater({ center, activeId }: { center: [number, number], activeId: number | null }) {
  const map = useMap()

  useEffect(() => {
    if (activeId) {
      // Zoom ke level 19 saat di-klik agar langsung terlihat jelas dari dekat
      map.flyTo(center, 19, { animate: true, duration: 0.8 })
    }
  }, [center, activeId, map])

  return null
}

interface UmkmMapProps {
  businesses: any[]
  activeId: number | null
  onMarkerClick: (id: number) => void
}

export default function UmkmMap({ businesses, activeId, onMarkerClick }: UmkmMapProps) {
  // POSISI & ZOOM AWAL (Tengah Desa Petak)
  const defaultCenter: [number, number] = [-7.565, 111.849]
  const defaultZoom: number = 16

  const validBusinesses = businesses.filter(b => b.latitude !== null && b.longitude !== null)

  const activeBusiness = businesses.find(b => b.id === activeId)
  const currentCenter: [number, number] = (activeBusiness && activeBusiness.latitude && activeBusiness.longitude) 
    ? [activeBusiness.latitude, activeBusiness.longitude] 
    : defaultCenter

  return (
    <div className="relative h-[430px] w-full overflow-hidden rounded-[2.5rem] border-0 z-0 bg-[#e5e3df]">
      <MapContainer 
        center={defaultCenter} 
        zoom={defaultZoom} 
        maxZoom={21} /* <-- TAMBAHAN: Memungkinkan Zoom In lebih jauh */
        scrollWheelZoom={false} 
        className="h-full w-full z-0"
      >
        <TileLayer
          attribution='&copy; Google Maps'
          url="https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}&apistyle=s.t%3A2%7Cp.v%3Aoff"
          maxZoom={21} /* <-- TAMBAHAN: Memberi tahu sistem tile untuk memuat gambar resolusi lebih tinggi */
        />

        {validBusinesses.map((b) => (
          <Marker
            key={b.id}
            position={[b.latitude, b.longitude]}
            icon={activeId === b.id ? activeModernIcon : defaultModernIcon}
            eventHandlers={{
              click: () => onMarkerClick(b.id)
            }}
          >
            <Popup>
              {/* DESAIN POPUP BARU: Hanya Gambar dan Nama UMKM */}
              <div className="font-sans w-[150px] flex flex-col items-center text-center pb-1">
                {b.image && b.image !== '-' ? (
                  <div className="w-full h-[100px] mb-2 rounded-xl overflow-hidden shadow-sm border border-gray-100">
                    <img 
                      src={b.image} 
                      alt={b.name} 
                      className="w-full h-full object-cover" 
                      onError={(e) => { e.currentTarget.style.display = 'none'; }}
                    />
                  </div>
                ) : (
                  <div className={`w-full h-[100px] mb-2 rounded-xl flex items-center justify-center shadow-sm border border-gray-100 ${b.color || 'bg-gray-100'}`}>
                    <span className="text-xs font-semibold text-[#456342] opacity-70">Tanpa Foto</span>
                  </div>
                )}
                <strong className="block text-[#1e331d] text-[14px] leading-tight font-extrabold px-1">
                  {b.name}
                </strong>
              </div>
            </Popup>
          </Marker>
        ))}

        <MapUpdater center={currentCenter} activeId={activeId} />
        
        {/* TOMBOL KEMBALI KE DESA PETAK */}
        <RecenterControl center={defaultCenter} zoom={defaultZoom} />
      </MapContainer>
    </div>
  )
}