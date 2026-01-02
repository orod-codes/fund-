
import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Menu, Search, Heart, CirclePlus } from 'lucide-react';
import LanguageSelector from '../common/LanguageSelector';

const AyrabLogo = ({ className = "h-8 w-8" }) => (
  <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="50" cy="50" r="48" fill="#004685" />
    <rect x="25" y="32" width="35" height="7" rx="1" fill="white" />
    <rect x="40" y="44" width="35" height="7" rx="1" fill="white" />
    <rect x="25" y="56" width="35" height="7" rx="1" fill="white" />
    <rect x="40" y="68" width="35" height="7" rx="1" fill="white" />
  </svg>
);

const PublicLayout: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="flex flex-col min-h-screen">
      <header className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-500 bg-white border-b border-black/10 ${
        isScrolled 
          ? 'py-3 shadow-sm' 
          : 'py-6'
      }`}>
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <Link to="/" className="flex items-center space-x-3 group">
              <img 
                src="/IMG_20251231_093446_116-removebg-preview (1).png" 
                alt="Ayrab Tech Solution" 
                className="h-12 w-auto transition-transform group-hover:scale-105" 
              />
              <div className="flex flex-col leading-none">
                <span className="text-2xl font-black text-black tracking-tighter uppercase italic serif-story">AYRAB</span>
                <span className="text-[9px] font-bold tracking-[0.4em] text-[#004685] uppercase ml-1">Fund</span>
              </div>
            </Link>

            <nav className="hidden md:flex items-center space-x-12">
              <Link to="/campaigns" className="text-[11px] font-bold uppercase tracking-widest text-black/60 hover:text-[#004685] transition-colors">How it works</Link>
              <Link to="/campaigns" className="text-[11px] font-bold uppercase tracking-widest text-black/60 hover:text-[#004685] transition-colors">Browse stories</Link>
              <Link to="/blog" className="text-[11px] font-bold uppercase tracking-widest text-black/60 hover:text-[#004685] transition-colors">Blog</Link>
            </nav>

            <div className="flex items-center space-x-4">
              <LanguageSelector variant="header" />
              <Link to="/campaigns" className="px-8 py-3 rounded-full font-bold text-[11px] uppercase tracking-widest transition-all active:scale-95 bg-[#004685] text-white hover:bg-black shadow-xl shadow-[#004685]/20">
                Start a story
              </Link>
              <button className="md:hidden p-2 text-black">
                <Menu className="h-6 w-6" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-grow">
        <Outlet />
      </main>

      <footer className="bg-[#f5f0e8] text-black py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-10 md:gap-12">
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <img
                src="/Asset-2@300x-e1766520530882.png"
                alt="Ayrab Tech Solution"
                className="h-10 md:h-12 w-auto max-w-[180px] object-contain"
              />
            </div>
            <p className="text-xs leading-relaxed opacity-50">"Making the world a bit smaller and a whole lot kinder, one fundraiser at a time."</p>
          </div>
          <div>
            <h4 className="text-[#004685] font-bold mb-4 uppercase tracking-[0.15em] text-[11px]">Lend a hand</h4>
            <ul className="space-y-2 text-xs opacity-70">
              <li><Link to="/campaigns" className="hover:text-[#004685] hover:opacity-100 transition-all">Browse stories</Link></li>
              <li><a href="#" className="hover:text-[#004685] hover:opacity-100 transition-all">Start a fundraiser</a></li>
              <li><a href="#" className="hover:text-[#004685] hover:opacity-100 transition-all">How it works</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-[#004685] font-bold mb-4 uppercase tracking-[0.15em] text-[11px]">Community</h4>
            <ul className="space-y-2 text-xs opacity-70">
              <li><Link to="/blog" className="hover:text-[#004685] hover:opacity-100 transition-all">Blog</Link></li>
              <li><a href="#" className="hover:text-[#004685] hover:opacity-100 transition-all">About us</a></li>
              <li><a href="#" className="hover:text-[#004685] hover:opacity-100 transition-all">Success stories</a></li>
              <li><a href="#" className="hover:text-[#004685] hover:opacity-100 transition-all">Ayrab Trust</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-[#004685] font-bold mb-4 uppercase tracking-[0.15em] text-[11px]">Support</h4>
            <ul className="space-y-2 text-xs opacity-70">
              <li><a href="#" className="hover:text-[#004685] hover:opacity-100 transition-all">Help center</a></li>
              <li><a href="#" className="hover:text-[#004685] hover:opacity-100 transition-all">Contact us</a></li>
              <li><a href="#" className="hover:text-[#004685] hover:opacity-100 transition-all">Safety</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 lg:px-8 mt-10 pt-6 border-t border-black/10 flex flex-col md:flex-row justify-between items-center text-[10px] opacity-40">
          <span>© {new Date().getFullYear()} Ayrab Fund. All rights reserved.</span>
          <div className="flex space-x-6 mt-3 md:mt-0">
            <a href="#" className="hover:opacity-100 transition-opacity">Privacy</a>
            <a href="#" className="hover:opacity-100 transition-opacity">Terms</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;
