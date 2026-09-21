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
      // Letakkan marker sedikit di bawah titik tengah agar popup yang muncul
      // di atas marker selalu memiliki ruang cukup untuk terlihat sepenuhnya.
      const zoom = map.getZoom()
      const markerPoint = map.project(center, zoom)
      const popupSafeCenter = map.unproject(
        L.point(markerPoint.x, markerPoint.y - 120),
        zoom
      )

      map.panTo(popupSafeCenter, { animate: true, duration: 0.6 })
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
        maxZoom={21} /* Memungkinkan Zoom In jauh ke dalam */
        scrollWheelZoom={false} 
        className="h-full w-full z-0"
      >
        <TileLayer
          attribution='&copy; Google Maps'
          url="https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}&apistyle=s.t%3A2%7Cp.v%3Aoff"
          maxZoom={21}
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
              <div className="font-sans w-[180px] flex flex-col items-center text-center pb-1">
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
                <strong className="block text-[#1e331d] text-[14px] leading-tight font-extrabold px-1 line-clamp-2">
                  {b.name}
                </strong>

                <div className="mt-3 grid w-full grid-cols-2 gap-2 px-0.5" onClick={(e) => e.stopPropagation()}>
                  <a
                    href={b.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${b.name} ${b.location}`)}`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Navigasi ke ${b.name}`}
                    className="group flex min-w-0 items-center justify-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-2 py-2 text-[11px] font-bold text-blue-700 transition-all hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-600 hover:text-white hover:shadow-[0_5px_12px_rgba(37,99,235,0.25)]"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="size-3.5 shrink-0" aria-hidden="true">
                      <path d="m22 2-7 20-4-9-9-4Z" />
                      <path d="M22 2 11 13" />
                    </svg>
                    <span>Navigasi</span>
                  </a>

                  {b.phone && b.phone !== '-' ? (
                    <a
                      href={`https://wa.me/62${String(b.phone).replace(/^0+/, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Hubungi ${b.name} via WhatsApp`}
                      className="group flex min-w-0 items-center justify-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-2 text-[11px] font-bold text-emerald-700 transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-emerald-600 hover:text-white hover:shadow-[0_5px_12px_rgba(5,150,105,0.25)]"
                    >
                      <svg viewBox="0 0 24 24" fill="currentColor" className="size-3.5 shrink-0" aria-hidden="true">
                        <path d="M12 2a10 10 0 0 0-8.65 15l-1.1 4 4.1-1.08A10 10 0 1 0 12 2Zm5.82 14.08c-.24.68-1.38 1.25-1.91 1.33-.5.08-1.13.12-1.82-.11-.42-.14-.96-.32-1.65-.62-2.9-1.25-4.79-4.17-4.94-4.37-.15-.2-1.18-1.57-1.18-3s.74-2.13 1-2.42c.27-.3.58-.37.78-.37h.56c.18 0 .42-.07.66.5.24.57.82 1.99.9 2.14.08.15.13.33.02.53-.1.2-.16.33-.32.5-.16.18-.34.39-.48.52-.16.16-.33.33-.14.65.2.33.88 1.45 1.88 2.35 1.3 1.16 2.4 1.53 2.74 1.7.33.16.53.14.72-.08.2-.23.82-.96 1.04-1.3.22-.32.45-.27.76-.16.31.1 1.97.93 2.3 1.1.34.17.56.25.64.4.08.16.08.9-.16 1.58Z" />
                      </svg>
                      <span>Hubungi</span>
                    </a>
                  ) : (
                    <span className="flex items-center justify-center gap-1.5 rounded-lg border border-gray-200 bg-gray-50 px-2 py-2 text-[11px] font-bold text-gray-400" title="Nomor WhatsApp belum tersedia">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-3.5 shrink-0" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7A8.4 8.4 0 0 1 4 11.5 8.5 8.5 0 0 1 8.7 3.9 8.4 8.4 0 0 1 12.5 3h.5a8.5 8.5 0 0 1 8 8v.5Z" /></svg>
                      <span>Hubungi</span>
                    </span>
                  )}
                </div>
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
