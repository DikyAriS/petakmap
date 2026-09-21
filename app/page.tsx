'use client'

import { useMemo, useState, useEffect, useLayoutEffect, useRef } from 'react'
import dynamic from 'next/dynamic'
import {
  Clock3,
  ExternalLink,
  Leaf,
  MapPin,
  Navigation,
  Menu,
  MessageCircle,
  Search,
  Store,
  X,
  ChevronDown,
  ChevronUp,
  User,
  Calendar,
  AtSign
} from 'lucide-react'

// MENGIMPOR DATA DARI FILE DATA.TS
import { businesses, categories } from './data'

// IMPORT DYNAMIC PETA LEAFLET (SSR DISABLE)
const DynamicUmkmMap = dynamic(() => import('@/components/umkm-map'), {
  ssr: false,
  loading: () => (
    <div className="flex h-[430px] w-full items-center justify-center rounded-[2rem] border border-white/60 bg-white/40 backdrop-blur-md shadow-[0_20px_50px_-12px_rgba(47,75,46,0.1)]">
      <div className="flex flex-col items-center text-[#5a8d59]">
        <MapPin className="mb-3 size-10 animate-bounce drop-shadow-md" />
        <span className="font-bold tracking-wide">Memuat Peta Eksekusi...</span>
      </div>
    </div>
  )
})

// KOMPONEN SEARCH BAR MODERN
interface SearchBarProps {
  searchQuery: string
  setSearchQuery: (query: string) => void
  onSearch: () => void
}

const SearchBar = ({ searchQuery, setSearchQuery, onSearch }: SearchBarProps) => (
  <div className="relative w-full max-w-2xl mx-auto md:mx-0 group flex items-center bg-white/70 backdrop-blur-xl rounded-full border border-white/80 shadow-[0_8px_30px_rgba(47,75,46,0.06)] hover:shadow-[0_8px_30px_rgba(47,75,46,0.12)] hover:bg-white focus-within:bg-white focus-within:shadow-[0_0_30px_rgba(90,141,89,0.2)] focus-within:border-[#5a8d59]/40 transition-all duration-500 h-16 overflow-hidden">
    <div className="pl-6 flex items-center justify-center text-gray-400 group-focus-within:text-[#d87545] transition-colors duration-300">
      <Search className="size-6" />
    </div>
    <input 
      type="text" 
      value={searchQuery}
      onChange={(e) => setSearchQuery(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          onSearch()
          e.currentTarget.blur() 
        }
      }}
      placeholder="Cari warung, jasa, toko, atau kuliner..." 
      className="w-full bg-transparent border-none focus:outline-none focus:ring-0 px-4 pr-6 text-gray-800 placeholder:text-gray-400 text-base sm:text-lg font-medium h-full select-text"
    />
  </div>
)

export default function Page() {
  const [activeCategory, setActiveCategory] = useState('Semua')
  const [activeId, setActiveId] = useState<number | null>(null)
  const [hoveredId, setHoveredId] = useState<number | null>(null)

  const [searchQuery, setSearchQuery] = useState('')
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [selectedBusiness, setSelectedBusiness] = useState<any | null>(null)
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false)
  const shouldFocusCatalogEnd = useRef(false)

  const INITIAL_VISIBLE_COUNT = 6
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_COUNT)

  // MENGUNCI SCROLL BACKGROUND SAAT MODAL TERBUKA
  useEffect(() => {
    if (selectedBusiness || isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [selectedBusiness, isMobileMenuOpen]);

  const filteredBusinesses = useMemo(() => {
    return businesses.filter(b => {
      const matchCategory = activeCategory === 'Semua' || b.category === activeCategory
      const searchLower = searchQuery.toLowerCase()
      const matchSearch = 
        b.name.toLowerCase().includes(searchLower) || 
        b.category.toLowerCase().includes(searchLower) || 
        b.description.toLowerCase().includes(searchLower)

      return matchCategory && matchSearch
    })
  }, [activeCategory, searchQuery])

  useEffect(() => {
    setVisibleCount(INITIAL_VISIBLE_COUNT)
  }, [activeCategory, searchQuery])

  useEffect(() => {
    setIsDescriptionExpanded(false)
  }, [selectedBusiness?.id])

  useLayoutEffect(() => {
    if (!shouldFocusCatalogEnd.current) return

    shouldFocusCatalogEnd.current = false
    const target = document.getElementById('action-button-container')
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [visibleCount])

  const displayedBusinesses = filteredBusinesses.slice(0, visibleCount)
  const hasMore = visibleCount < filteredBusinesses.length
  const canCollapse = visibleCount >= filteredBusinesses.length && filteredBusinesses.length > INITIAL_VISIBLE_COUNT
  const totalCategories = categories.filter(c => c !== 'Semua').length
  const selectedDescription = selectedBusiness?.description ?? ''
  const firstDescriptionSentence = selectedDescription.match(/^.*?[.!?](?:\s|$)/)?.[0].trim() || selectedDescription
  const hasMoreDescription = firstDescriptionSentence.length < selectedDescription.length

  const handleShowMore = () => setVisibleCount(filteredBusinesses.length)
  const handleShowLess = () => {
    shouldFocusCatalogEnd.current = true
    setVisibleCount(INITIAL_VISIBLE_COUNT)
  }

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' })
  const scrollToCatalog = () => {
    const target = document.getElementById('katalog-umkm')
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  const scrollToTentangDesa = () => {
    const target = document.getElementById('tentang-desa')
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="min-h-screen font-sans flex flex-col selection:bg-[#5a8d59]/30">
      
      {/* HEADER SECTION (GLASSMORPHISM) */}
      <header className="sticky top-0 z-50 bg-white/60 backdrop-blur-xl border-b border-white/40 shadow-[0_4px_30px_rgba(0,0,0,0.02)] transition-all py-3">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer group" onClick={scrollToTop}>
            <div className="bg-white p-1.5 rounded-xl shadow-sm border border-gray-100 group-hover:shadow-md transition-shadow">
              <img 
                src="/logodesa.png" 
                alt="Logo Desa Petak" 
                className="h-9 w-9 md:h-10 md:w-10 object-contain drop-shadow-sm transition-transform duration-300 group-hover:scale-105"
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
              />
            </div>
            <div className="flex flex-col justify-center">
              <span className="font-extrabold text-lg md:text-xl text-[#1e331d] leading-tight tracking-tight">Desa Petak</span>
              <span className="text-xs md:text-sm font-semibold bg-gradient-to-r from-[#5a8d59] to-[#80b17e] bg-clip-text text-transparent leading-none">Kabupaten Nganjuk</span>
            </div>
          </div>

          <nav className="hidden md:flex gap-8 bg-white/50 px-6 py-2 rounded-full border border-white/60 shadow-sm">
            <button onClick={scrollToTop} className="text-[#456342] hover:text-[#d87545] font-semibold text-sm tracking-wide transition-colors">Beranda</button>
            <button onClick={scrollToCatalog} className="text-[#6b7b69] hover:text-[#d87545] font-semibold text-sm tracking-wide transition-colors">Katalog</button>
            <button onClick={scrollToTentangDesa} className="text-[#6b7b69] hover:text-[#d87545] font-semibold text-sm tracking-wide transition-colors">Tentang Desa</button>
          </nav>

          <button 
            className="md:hidden p-2.5 bg-white/80 rounded-full border border-gray-100 shadow-sm text-[#456342] active:scale-95 transition-transform"
            onClick={() => setIsMobileMenuOpen(true)}
          >
            <Menu className="size-5" />
          </button>
        </div>
      </header>

      {/* POP-UP DETAIL UMKM (CENTERED MODAL UNTUK SEMUA DEVICE) */}
      {selectedBusiness && (
        <div 
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 sm:p-6 animate-fade-in" 
          onClick={() => setSelectedBusiness(null)}
        >
          <div 
            className="bg-white/95 backdrop-blur-xl rounded-2xl sm:rounded-3xl shadow-2xl w-full max-w-[320px] sm:max-w-lg overflow-hidden animate-pop-in border border-white"
            onClick={(e) => e.stopPropagation()} 
          >
            <div className="w-full">
              
              {/* HEADER GAMBAR */}
              <div className={`h-28 sm:h-64 ${selectedBusiness.color} relative flex items-center justify-center shrink-0 overflow-hidden`}>
                {selectedBusiness.image && selectedBusiness.image !== '-' ? (
                  <>
                    <img 
                      src={selectedBusiness.image} 
                      alt={selectedBusiness.name} 
                      className="absolute inset-0 w-full h-full object-cover"
                      onError={(e) => { e.currentTarget.style.display = 'none'; }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>
                  </>
                ) : (
                  <selectedBusiness.icon className="absolute -right-2 -bottom-2 size-20 sm:size-48 opacity-10 text-[#2f4b2e] transform rotate-12" />
                )}

                <button 
                  className="absolute top-2.5 right-2.5 sm:top-5 sm:right-5 bg-white/80 backdrop-blur-md hover:bg-white p-1.5 sm:p-2 rounded-full shadow-sm transition-all text-[#2f4b2e] hover:text-red-500 z-10" 
                  onClick={() => setSelectedBusiness(null)}
                >
                  <X className="size-4 sm:size-5" />
                </button>
                <div className="absolute left-3 sm:left-6 bottom-2.5 sm:bottom-5 bg-white/95 backdrop-blur-md px-2.5 py-1 sm:px-4 sm:py-2 rounded-md sm:rounded-xl text-[10px] sm:text-sm font-extrabold text-[#456342] shadow-sm flex items-center gap-1 sm:gap-2 border border-white/50 z-10">
                  <selectedBusiness.icon className="size-3 sm:size-4 text-[#d87545]" /> {selectedBusiness.category}
                </div>
              </div>

              {/* KONTEN DETAIL */}
              <div className="px-4 py-4 sm:p-8">
                <h3 className="text-[17px] sm:text-3xl font-extrabold text-[#1e331d] mb-1.5 sm:mb-3 leading-tight tracking-tight">{selectedBusiness.name}</h3>

                <p className="text-[#556453] mb-3 sm:mb-6 leading-relaxed text-[12px] sm:text-base font-medium">
                  {isDescriptionExpanded ? selectedDescription : firstDescriptionSentence}
                  {hasMoreDescription && (
                    <button
                      type="button"
                      onClick={() => setIsDescriptionExpanded((expanded) => !expanded)}
                      className="ml-1 inline text-[11px] sm:text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors"
                    >
                      {isDescriptionExpanded ? 'Tampilkan sedikit' : 'Tampilkan selengkapnya'}
                    </button>
                  )}
                </p>

                <div className="space-y-2 sm:space-y-4 bg-gray-50/50 rounded-xl sm:rounded-2xl p-3 sm:p-5 border border-gray-100/50 text-[12px] sm:text-base">
                  {selectedBusiness.owner && selectedBusiness.owner !== '-' && (
                    <div className="flex items-start gap-1.5 sm:gap-3">
                      <div className="bg-white p-1 sm:p-1.5 rounded-md sm:rounded-lg shadow-sm shrink-0"><User className="size-3.5 sm:size-4.5 text-[#5a8d59]" /></div>
                      <span className="leading-tight pt-0.5 sm:pt-1">
                        <span className="font-bold text-gray-800">Pemilik: </span> 
                        <span className="text-gray-600 font-medium">{selectedBusiness.owner}</span>
                      </span>
                    </div>
                  )}
                  {selectedBusiness.since && selectedBusiness.since !== '-' && (
                    <div className="flex items-start gap-1.5 sm:gap-3">
                      <div className="bg-white p-1 sm:p-1.5 rounded-md sm:rounded-lg shadow-sm shrink-0"><Calendar className="size-3.5 sm:size-4.5 text-[#5a8d59]" /></div>
                      <span className="leading-tight pt-0.5 sm:pt-1">
                        <span className="font-bold text-gray-800">Berdiri Sejak: </span> 
                        <span className="text-gray-600 font-medium">{selectedBusiness.since}</span>
                      </span>
                    </div>
                  )}
                  <div className="flex items-start gap-1.5 sm:gap-3">
                    <div className="bg-white p-1 sm:p-1.5 rounded-md sm:rounded-lg shadow-sm shrink-0"><MapPin className="size-3.5 sm:size-4.5 text-[#d87545]" /></div>
                    <span className="leading-tight pt-0.5 sm:pt-1 font-medium text-gray-600">{selectedBusiness.location}</span>
                  </div>
                  <div className="flex items-start gap-1.5 sm:gap-3">
                    <div className="bg-white p-1 sm:p-1.5 rounded-md sm:rounded-lg shadow-sm shrink-0"><Clock3 className="size-3.5 sm:size-4.5 text-[#5a8d59]" /></div>
                    <span className="leading-tight pt-0.5 sm:pt-1 font-medium text-gray-600">{selectedBusiness.hours}</span>
                  </div>
                  {selectedBusiness.socialMedia && selectedBusiness.socialMedia !== '-' && (
                    <div className="flex items-start gap-1.5 sm:gap-3">
                      <div className="bg-white p-1 sm:p-1.5 rounded-md sm:rounded-lg shadow-sm shrink-0"><AtSign className="size-3.5 sm:size-4.5 text-[#5a8d59]" /></div>
                      <span className="leading-tight pt-0.5 sm:pt-1">
                        <span className="font-bold text-gray-800">Sosial Media: </span>
                        <span className="text-gray-600 font-medium">{selectedBusiness.socialMedia}</span>
                      </span>
                    </div>
                  )}
                </div>

                <div className="mt-4 sm:mt-8 pt-3 sm:pt-6 border-t border-gray-100 flex flex-col sm:flex-row gap-2">
                  <a 
                    href={`https://wa.me/62${selectedBusiness.phone.replace(/^0+/, '')}`} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="animate-soft-pulse flex-1 flex items-center justify-center gap-1.5 bg-gradient-to-r from-[#5a8d59] to-[#456342] text-white py-2.5 sm:py-4 rounded-xl sm:rounded-2xl font-bold hover:shadow-[0_8px_25px_rgba(90,141,89,0.4)] transition-all active:scale-[0.98] text-[13px] sm:text-base"
                  >
                    <MessageCircle className="size-4 sm:size-5" /> Hubungi via WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* OVERLAY MENU MOBILE */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm md:hidden animate-fade-in" 
          onClick={() => setIsMobileMenuOpen(false)}
        >
          <div 
            className="absolute right-0 top-0 bottom-0 w-72 bg-white/95 backdrop-blur-xl shadow-2xl p-6 flex flex-col animate-slide-in-right border-l border-white/50"
            onClick={(e) => e.stopPropagation()} 
          >
            <div className="flex justify-between items-center mb-8 border-b border-gray-100 pb-4">
              <span className="font-extrabold text-xl text-[#1e331d] flex items-center gap-2">
                <div className="bg-[#dfe9dc] p-1.5 rounded-lg"><Menu className="size-5 text-[#5a8d59]" /></div> Navigasi
              </span>
              <button 
                onClick={() => setIsMobileMenuOpen(false)} 
                className="p-2 text-gray-400 hover:text-red-500 bg-gray-50 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="size-5" />
              </button>
            </div>
            <nav className="flex flex-col gap-3">
              <button onClick={() => { scrollToTop(); setIsMobileMenuOpen(false); }} className="text-left text-base font-bold text-[#456342] hover:text-[#d87545] hover:bg-[#f4f7f4] p-4 rounded-2xl transition-all">Beranda</button>
              <button onClick={() => { scrollToCatalog(); setIsMobileMenuOpen(false); }} className="text-left text-base font-bold text-[#456342] hover:text-[#d87545] hover:bg-[#f4f7f4] p-4 rounded-2xl transition-all">Katalog UMKM</button>
              <button onClick={() => { scrollToTentangDesa(); setIsMobileMenuOpen(false); }} className="text-left text-base font-bold text-[#456342] hover:text-[#d87545] hover:bg-[#f4f7f4] p-4 rounded-2xl transition-all">Tentang Desa</button>
            </nav>
            <div className="mt-auto pt-6 border-t border-gray-100">
              <p className="text-xs text-center font-semibold text-gray-400">© {new Date().getFullYear()} Desa Petak</p>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="pt-16 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center md:text-left flex flex-col md:flex-row gap-8 items-center relative">
          <div className="absolute top-1/2 left-1/4 -translate-y-1/2 -translate-x-1/2 w-64 h-64 bg-[#5a8d59]/10 rounded-full blur-3xl -z-10"></div>
          <div className="absolute top-1/4 right-1/4 w-72 h-72 bg-[#d87545]/10 rounded-full blur-3xl -z-10"></div>

          <div className="flex-1 space-y-6">
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold text-[#1e331d] leading-[1.1] tracking-tighter">
              Temukan <span className="bg-gradient-to-r from-[#d87545] via-[#e28a58] to-[#f59e0b] bg-clip-text text-transparent drop-shadow-sm">UMKM</span><br className="hidden md:block"/> Desa Petak.
            </h1>
            <p className="text-lg md:text-xl text-[#556453] max-w-2xl font-medium leading-relaxed">
              Temukan usaha dan produk warga Desa Petak dalam satu tempat.
            </p>
            <div className="pt-6 hidden md:block">
              <SearchBar searchQuery={searchQuery} setSearchQuery={setSearchQuery} onSearch={scrollToCatalog} />
            </div>
          </div>
        </section>

        {/* MAIN CONTENT (MAP & LISTING) */}
        <section className="px-4 sm:px-6 lg:px-8 max-w-[90rem] mx-auto mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">

            {/* BENTO MAP COMPONENT */}
            <div className="lg:col-span-5">
              <div className="sticky top-28 bg-white/60 backdrop-blur-xl p-4 sm:p-5 rounded-[2.5rem] border border-white/80 shadow-[0_20px_50px_-12px_rgba(47,75,46,0.08)] transition-all">
                
                {/* HEADER PETA USAHA YANG BARU - CLEAN & MINIMALIST */}
                <h2 className="text-[24px] md:text-[28px] lg:text-[32px] font-bold text-[#1e331d] tracking-tight mb-3 px-1">
                  Peta Usaha
                </h2>

                <div className="rounded-[2rem] overflow-hidden border-4 border-white shadow-inner">
                  <DynamicUmkmMap 
                    businesses={businesses} 
                    activeId={activeId} 
                    onMarkerClick={(id: number) => setActiveId(id)} 
                  />
                </div>
              </div>
            </div>

            <div className="md:hidden lg:col-span-12 w-full mt-2 mb-6">
              <SearchBar searchQuery={searchQuery} setSearchQuery={setSearchQuery} onSearch={scrollToCatalog} />
            </div>

            {/* BENTO LISTING / KATALOG */}
            <div id="katalog-umkm" className="lg:col-span-7 scroll-mt-28">
              <div className="flex overflow-x-auto pb-6 mb-2 gap-3 scrollbar-hide px-1">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`whitespace-nowrap px-6 py-3 rounded-2xl text-sm font-bold transition-all duration-300 border ${
                      activeCategory === cat 
                        ? 'bg-gradient-to-r from-[#2f4b2e] to-[#456342] text-white border-transparent shadow-[0_8px_20px_rgba(47,75,46,0.25)] scale-[1.02]' 
                        : 'bg-white/80 backdrop-blur-sm text-[#556453] border-white hover:bg-white hover:shadow-md hover:text-[#d87545]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {searchQuery && (
                <div className="mb-6 px-2 text-base text-[#6b7b69] font-medium bg-white/50 inline-block py-2 px-4 rounded-xl border border-white">
                  Menampilkan hasil untuk: <span className="font-extrabold text-[#d87545]">"{searchQuery}"</span> 
                  <span className="ml-2 text-sm bg-gray-200 text-gray-700 px-2 py-0.5 rounded-md">{filteredBusinesses.length} UMKM</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 sm:gap-6">
                {displayedBusinesses.map((business, index) => {
                  const Icon = business.icon
                  const isHovered = hoveredId === business.id
                  const isSelected = activeId === business.id
                  const isActiveVisual = isHovered || isSelected

                  const delay = index >= INITIAL_VISIBLE_COUNT 
                    ? ((index - INITIAL_VISIBLE_COUNT) % 20) * 50 
                    : index * 60;

                  return (
                    <div 
                      key={business.id}
                      onClick={() => setActiveId(business.id)}
                      onMouseEnter={() => setHoveredId(business.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      className={`animate-pop-in group aspect-square sm:aspect-auto rounded-2xl sm:rounded-[2rem] border transition-all duration-500 overflow-hidden bg-white/80 backdrop-blur-md cursor-pointer ${
                        isActiveVisual ? 'border-[#5a8d59]/50 shadow-[0_20px_50px_-12px_rgba(90,141,89,0.2)] -translate-y-2' : 'border-white hover:border-[#5a8d59]/30 shadow-[0_8px_30px_rgba(0,0,0,0.03)] hover:shadow-[0_20px_40px_-10px_rgba(47,75,46,0.12)] hover:-translate-y-1'
                      }`}
                      style={{ animationDelay: `${delay}ms` }}
                    >
                      <div className={`h-[42%] sm:h-36 shrink-0 ${business.color} flex items-center justify-center relative overflow-hidden`}>
                        {/* RENDER GAMBAR JIKA ADA, ATAU RENDER IKON SEBAGAI FALLBACK */}
                        {business.image && business.image !== '-' ? (
                          <>
                            <img 
                              src={business.image} 
                              alt={business.name} 
                              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                              onError={(e) => { e.currentTarget.style.display = 'none'; }}
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"></div>
                          </>
                        ) : (
                          <Icon className="size-14 opacity-10 text-[#1e331d] absolute -right-2 -bottom-2 transition-transform duration-700 ease-out group-hover:scale-150 group-hover:rotate-[20deg]" />
                        )}

                        <div className="absolute left-2 top-2 sm:left-4 sm:top-4 bg-white/95 backdrop-blur-md px-2 py-1 sm:px-3 sm:py-1.5 rounded-lg sm:rounded-xl text-[10px] sm:text-xs font-extrabold text-[#456342] shadow-sm flex items-center gap-1 sm:gap-1.5 border border-white/50 z-10 max-w-[calc(100%-1rem)]">
                          <Icon className="size-3 sm:size-3.5 shrink-0 text-[#d87545]" /> <span className="truncate">{business.category}</span>
                        </div>
                      </div>

                      <div className="p-3 sm:p-6 flex flex-col min-h-0 h-[58%] sm:h-auto">
                        <h3 className="font-extrabold text-[#1e331d] text-sm sm:text-xl tracking-tight leading-tight line-clamp-2 sm:mb-2 group-hover:text-[#5a8d59] transition-colors">
                          {business.name}
                        </h3>
                        <p className="hidden sm:block text-[#6b7b69] text-sm line-clamp-2 mb-5 h-10 font-medium">
                          {business.description}
                        </p>

                        <div className="hidden sm:block space-y-2.5 text-sm font-medium text-[#556453] bg-gray-50/50 p-3 rounded-2xl border border-gray-100/50">
                          <div className="flex items-start gap-2.5">
                            <MapPin className="size-4 shrink-0 text-[#d87545] mt-0.5" />
                            <span className="line-clamp-1">{business.location}</span>
                          </div>
                          <div className="flex items-center gap-2.5">
                            <Clock3 className="size-4 shrink-0 text-[#5a8d59]" />
                            <span>{business.hours}</span>
                          </div>
                        </div>

                        <div className="mt-auto pt-2 sm:mt-5 sm:pt-5 border-t-0 sm:border-t border-gray-100 flex items-center justify-end gap-2 sm:justify-between sm:gap-0" onClick={(e) => e.stopPropagation()}>
                          <a 
                            href={business.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(business.name + ' ' + business.location)}`}
                            target="_blank" 
                            rel="noreferrer" 
                            aria-label={`Navigasi ke ${business.name}`}
                            title="Navigasi"
                            className="size-8 sm:w-auto sm:h-auto flex shrink-0 items-center justify-center text-[#d87545] font-bold text-xs sm:text-sm sm:gap-1.5 hover:text-[#b75c36] transition-colors bg-[#d87545]/10 sm:px-3 sm:py-1.5 rounded-lg hover:bg-[#d87545]/20"
                          >
                            <Navigation className="size-4 sm:hidden" />
                            <MapPin className="hidden sm:block size-4" />
                            <span className="hidden sm:inline">Navigasi</span>
                          </a>
                          <button 
                            onClick={() => setSelectedBusiness(business)}
                            className="bg-[#5a8d59] text-white px-2.5 py-1 sm:px-4 sm:py-1.5 rounded-lg font-bold text-xs sm:text-sm hover:bg-[#456342] transition-all shadow-sm hover:shadow-md group-hover:scale-105"
                          >
                            Detail
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>

              <div id="action-button-container" className="mt-10 flex justify-center pb-6 scroll-mt-28">
                {hasMore ? (
                  <button onClick={handleShowMore} className="flex items-center gap-2 px-8 py-3.5 rounded-2xl border border-white bg-white/80 backdrop-blur-sm shadow-sm text-[#456342] font-bold hover:bg-[#5a8d59] hover:text-white hover:border-[#5a8d59] hover:shadow-[0_10px_20px_rgba(90,141,89,0.2)] transition-all duration-300 active:scale-95">
                    Tampilkan Semua UMKM <ChevronDown className="size-5" />
                  </button>
                ) : canCollapse ? (
                  <button onClick={handleShowLess} className="flex items-center gap-2 px-8 py-3.5 rounded-2xl border border-white bg-white/80 backdrop-blur-sm shadow-sm text-[#456342] font-bold hover:bg-[#d87545] hover:text-white hover:border-[#d87545] hover:shadow-[0_10px_20px_rgba(216,117,69,0.2)] transition-all duration-300 active:scale-95">
                    Tampilkan Lebih Sedikit <ChevronUp className="size-5" />
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        </section>

        {/* TENTANG DESA SECTION */}
        <section id="tentang-desa" className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto mt-28 mb-24 scroll-mt-28">
          <div className="bg-white/60 backdrop-blur-xl border border-white/80 rounded-[3rem] p-8 md:p-12 shadow-[0_20px_50px_-12px_rgba(47,75,46,0.08)]">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-6">
                <h2 className="text-3xl md:text-4xl font-extrabold text-[#1e331d] leading-tight tracking-tight">Tentang Desa</h2>
                <p className="text-[#556453] leading-relaxed text-lg font-medium">
                  Desa Petak merupakan wilayah di Kecamatan Bagor, Kabupaten Nganjuk, dengan potensi pertanian, UMKM, dan budaya yang kuat. 
                </p>
                <p className="text-[#556453] leading-relaxed text-lg font-medium">
                  Keberagaman usaha lokal yang terus berkembang di desa ini menjadi pilar penting penyokong ekonomi warga sekaligus wujud kemandirian masyarakatnya.
                </p>
              </div>
              
              {/* EDITORIAL STATS LAYOUT - CLEAN & MINIMALIST */}
              <div className="flex items-center lg:justify-end gap-8 sm:gap-12 mt-4 lg:mt-0">
                <div className="flex flex-col">
                  <span className="text-5xl md:text-7xl font-bold text-[#1e331d] tracking-tighter leading-none mb-2">{businesses.length}</span>
                  <span className="text-sm font-semibold text-[#6b7b69] uppercase tracking-widest">UMKM Terdaftar</span>
                </div>
                
                <div className="w-px h-16 md:h-24 bg-[#c7d4c3]/60"></div>
                
                <div className="flex flex-col">
                  <span className="text-5xl md:text-7xl font-bold text-[#d87545] tracking-tighter leading-none mb-2">{totalCategories}</span>
                  <span className="text-sm font-semibold text-[#6b7b69] uppercase tracking-widest">Kategori Usaha</span>
                </div>
              </div>

            </div>
          </div>
        </section>
      </main>

      {/* FOOTER SECTION MODERNIZED */}
      <footer className="bg-[#1e331d] text-[#c7ddc0] pt-16 pb-10 border-t-4 border-[#5a8d59]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 mb-12">
            <div className="md:col-span-5 space-y-5">
              <div className="flex items-center gap-4 text-white mb-6 cursor-pointer" onClick={scrollToTop}>
                <div className="bg-white/10 p-2 rounded-2xl backdrop-blur-sm">
                  <img src="/logodesa.png" alt="Logo Desa Petak" className="h-12 w-12 object-contain drop-shadow-md" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                </div>
                <div className="flex flex-col justify-center">
                  <span className="font-extrabold text-2xl leading-tight tracking-tight">Desa Petak</span>
                  <span className="text-sm font-semibold text-[#80b17e] leading-none mt-1">Kabupaten Nganjuk</span>
                </div>
              </div>
              <p className="text-base leading-relaxed max-w-sm text-[#c7ddc0] font-medium">Pusat informasi, pemetaan, dan cerita UMKM lokal masyarakat Desa Petak, Kecamatan Bagor.</p>
            </div>

            <div className="md:col-span-3">
              <h4 className="text-white font-bold text-lg mb-6 tracking-wide">Navigasi Utama</h4>
              <ul className="space-y-4 text-base font-medium">
                <li><button onClick={scrollToTop} className="hover:text-white hover:translate-x-2 transition-all">Beranda</button></li>
                <li><button onClick={scrollToCatalog} className="hover:text-white hover:translate-x-2 transition-all">Peta UMKM</button></li>
                <li><button onClick={scrollToTentangDesa} className="hover:text-white hover:translate-x-2 transition-all">Tentang Desa</button></li>
              </ul>
            </div>

            <div className="md:col-span-4">
              <h4 className="text-white font-bold text-lg mb-6 tracking-wide">Hubungi Kami</h4>
              <ul className="space-y-4 text-base font-medium">
                <li className="flex items-start gap-3">
                  <MapPin className="size-5 shrink-0 text-[#80b17e]" /> 
                  <span>Kec. Bagor, Kab. Nganjuk, Jawa Timur</span>
                </li>
                <li className="flex items-center gap-3">
                  <AtSign className="size-5 shrink-0 text-[#80b17e]" />
                  <a href="mailto:desa.petak@nganjukkab.go.id" className="hover:text-white transition-colors">desa.petak@nganjukkab.go.id</a>
                </li>
                <li className="flex items-center gap-3">
                  <MessageCircle className="size-5 shrink-0 text-[#80b17e]" />
                  <a href="https://wa.me/6281234
                  w567890" className="hover:text-white transition-colors">+62 812-3456-7890</a>
                </li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-4 text-sm font-medium text-[#c7ddc0]/80">
            <p>© {new Date().getFullYear()} <span className="font-bold text-white">Desa Petak</span> – Pemerintah Kab. Nganjuk.</p>
            <p className="flex items-center gap-1">Dibuat dengan <Heart className="size-4 text-[#d87545] fill-current" /> untuk UMKM Lokal</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

// Menambahkan icon Heart yang digunakan di footer
function Heart(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
    </svg>
  );
}
