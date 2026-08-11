'use client';

import React, { useState, useEffect, useRef } from 'react';
import { HiMenu, HiX, HiChevronDown } from 'react-icons/hi';
import Link from 'next/link';

type HeaderProps = {
  dark?: boolean;
}

const Header = ({ dark = false }: HeaderProps) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navigationItems = [
    { name: 'Ana Sayfa', href: '/#' },
    { name: 'Hakkımızda', href: '/#about' },
    { name: 'Canlı Yayın', href: '/#events' },
    { name: 'Eski Yayınlar', href: '/#past-events' },
    { name: 'Formlar', href: '/#forms', isDropdown: true },
    { name: 'Takım', href: '/#team' },
    { name: 'İletişim', href: '/#contact' },
  ];

  // Forms dropdown state
  const [forms, setForms] = useState<Array<{ _id: string; title: string; url: string }>>([]);
  const [formsOpen, setFormsOpen] = useState(false);
  const [loadingForms, setLoadingForms] = useState(false);
  const [formsError, setFormsError] = useState<string | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [mobileFormsOpen, setMobileFormsOpen] = useState(false);

  useEffect(() => {
    const loadForms = async () => {
      try {
        setLoadingForms(true);
        setFormsError(null);
        const res = await fetch('/api/forms');
        if (!res.ok) throw new Error('Formlar yüklenemedi');
        const json = await res.json();
        const data = Array.isArray(json?.data) ? json.data : [];
        setForms(data.map((f: any) => ({ _id: String(f._id), title: f.title, url: f.url })));
      } catch (e: any) {
        setFormsError(e?.message || 'Formlar yüklenemedi');
        setForms([]);
      } finally {
        setLoadingForms(false);
      }
    };
    loadForms();
  }, []);

  const trackFormClick = async (form: { _id: string; title: string; url: string }) => {
    try {
      await fetch('/api/forms-click', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ formId: form._id, title: form.title, url: form.url })
      });
    } catch {}
  };

  return (
    <header
      className={`fixed top-0 w-full z-50 transition-all duration-300 ease-in-out ${
        isScrolled || isMenuOpen
          ? 'bg-white shadow-lg' // Scroll etdikdə və ya mobil menu açıq olduqda - tam ağ fon
          : 'bg-transparent' // Əvvəlcə - transparent
      }`}
    >
      <div className="mx-auto px-4 sm:px-8 md:px-16 lg:px-32 xl:px-40 2xl:px-80 py-4 md:py-4">
        <div className="flex items-center justify-between h-20">
          {/* Logo - GGR */}
          <Link href="/" className="flex items-center">
                         <span className={`font-extrabold text-3xl mobile:text-4xl tracking-wide transition-colors duration-300 ${
               isScrolled || isMenuOpen ? 'bg-gradient-to-r from-[#397FF3] to-[#102A7A] bg-clip-text text-transparent' : 'text-white'
             }`}>
              {/* <img
                src={isScrolled || isMenuOpen ? "uploads/ggr_logo_blue.svg" : "uploads/ggr_logo_white.svg"}
                alt="GGR Logo"
                className="w-12 h-12"
              /> */}
              GGR
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden mobile:flex items-center space-x-4">
            {navigationItems.map((item, index) => {
              if (item.isDropdown) {
                return (
                  <div 
                    key={item.name}
                    className="relative"
                    onMouseEnter={() => {
                      if (closeTimerRef.current) { clearTimeout(closeTimerRef.current); closeTimerRef.current = null; }
                      setFormsOpen(true);
                    }}
                    onMouseLeave={() => {
                      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
                      closeTimerRef.current = setTimeout(() => setFormsOpen(false), 250);
                    }}
                  >
                    <button
                      className={`text-button transition-colors duration-200 px-2 py-1 ${
                        isScrolled || isMenuOpen ? 'text-black hover:text-blue-prim' : 'text-white hover:text-blue-200'
                      }`}
                      style={{ animationDelay: `${index * 0.1}s` }}
                    >
                      {item.name}
                    </button>
                    <div className={`absolute right-0 top-full w-72 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden transform transition-all duration-300 ${formsOpen ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2 pointer-events-none'}`}>
                      <div className="p-3 max-h-80 overflow-auto">
                        {loadingForms && (
                          <div className="px-4 py-3 text-sm text-gray-500 flex items-center">
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
                            Yükleniyor...
                          </div>
                        )}
                        {formsError && !loadingForms && (
                          <div className="px-4 py-3 text-sm text-red-600 bg-red-50 rounded-lg border border-red-200">
                            {formsError}
                          </div>
                        )}
                        {!loadingForms && !formsError && forms.length === 0 && (
                          <div className="px-4 py-3 text-sm text-gray-500 bg-gray-50 rounded-lg">
                            Henüz form bulunmuyor
                          </div>
                        )}
                        {forms.map((f, index) => (
                          <a
                            key={f._id}
                            href={f.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => trackFormClick(f)}
                            className="group block px-4 py-3 text-sm text-gray-700 hover:text-white hover:bg-blue-100 rounded-lg transition-all duration-300 ease-in-out transform hover:scale-[1.02] hover:shadow-md border border-transparent hover:border-blue-200 relative overflow-hidden"
                            style={{
                              animationDelay: `${index * 0.05}s`,
                              transform: formsOpen ? 'translateX(0)' : 'translateX(-10px)',
                              opacity: formsOpen ? 1 : 0,
                              transition: `all 0.3s ease-in-out ${index * 0.05}s`
                            }}
                          >
                            <div className="relative z-10 flex items-center">
                              <div className="w-2 h-2 bg-blue-400 rounded-full mr-3 group-hover:bg-white transition-colors duration-300"></div>
                              <span className="font-medium">{f.title}</span>
                            </div>
                            <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-blue-700 opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10"></div>
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              }
              
              return (
                <a
                  key={item.name}
                  href={item.href}
                  className={`text-button transition-colors duration-200 px-2 py-1 ${
                    isScrolled || isMenuOpen
                      ? 'text-black hover:text-blue-prim' 
                      : 'text-white hover:text-blue-200'
                  }`}
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  {item.name}
                </a>
              );
            })}
          </nav>

          {/* Mobile Menu Button */}
          <button
                         className={`mobile:hidden p-2 rounded-lg transition-colors duration-200 hover:bg-white/50 ${
               isScrolled || isMenuOpen ? 'text-black' : 'text-white'
             }`}
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle menu"
          >
            <div className="relative w-6 h-6">
              <HiMenu
                className={`w-6 h-6 absolute transition-all duration-300 ${
                  isMenuOpen ? 'rotate-180 opacity-0' : 'rotate-0 opacity-100'
                }`}
              />
              <HiX
                className={`w-6 h-6 absolute transition-all duration-300 ${
                  isMenuOpen ? 'rotate-0 opacity-100' : 'rotate-180 opacity-0 '
                }`}
              />
            </div>
          </button>
        </div>

        {/* Mobile Navigation - Dropdown below header */}
        <div className={`mobile:hidden overflow-hidden transition-all duration-300 ease-in-out ${
          isMenuOpen ? 'max-h-screen opacity-100' : 'max-h-0 opacity-0'
        }`}>
                     {/* Mobile Menu Content - Dropdown style */}
           <div className="  mt-4 mb-6 transition-all duration-300">
            {/* Mobile Navigation Links */}
            <div className="p-4">
              <nav className="flex flex-col space-y-4">
                {navigationItems.map((item, index) => {
                  if (item.isDropdown) {
                    return (
                      <div key={item.name} className="mt-4">
                        <button
                          type="button"
                          className="flex items-center justify-center mx-auto w-full text-button hover:text-blue-primary transition-colors duration-100 py-2 px-3 text-center"
                          onClick={() => setMobileFormsOpen((prev) => !prev)}
                          aria-expanded={mobileFormsOpen}
                          aria-controls="mobile-forms-list"
                          style={{
                            animationDelay: `${index * 0.05}s`,
                            transform: isMenuOpen ? 'translateX(0)' : 'translateX(-20px)',
                            opacity: isMenuOpen ? 1 : 0,
                            transition: `all 0.3s ease-in-out ${index * 0.05}s`
                          }}
                        >
                          <span>{item.name}</span>
                          <HiChevronDown className={`w-5 h-5 transition-transform ${mobileFormsOpen ? 'rotate-180' : 'rotate-0'}`} />
                        </button>
                        <div
                          id="mobile-forms-list"
                          className={`overflow-hidden transition-all duration-300 ease-in-out ${mobileFormsOpen ? ' mt-1' : 'max-h-0'}`}
                        >
                          {loadingForms && (
                            <div className="text-black text-base px-3 py-2">Yükleniyor...</div>
                          )}
                          {formsError && !loadingForms && (
                            <div className="text-red-600 text-base px-3 py-2">{formsError}</div>
                          )}
                          {!loadingForms && !formsError && forms.length === 0 && (
                            <div className="text-black text-base px-3 py-2">Henüz form bulunmuyor</div>
                          )}
                          {forms.map((f) => (
                            <a
                              key={f._id}
                              href={f.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => { setIsMenuOpen(false); trackFormClick(f); }}
                              className="text-button hover:text-blue-primary transition-colors duration-100 py-2 px-3 text-center block"
                            >
                              {f.title}
                            </a>
                          ))}
                        </div>
                      </div>
                    );
                  }
                  
                  return (
                    <a
                      key={item.name}
                      href={item.href}
                      className="text-button hover:text-blue-primary transition-colors duration-100 py-2 px-3 text-center"
                      onClick={() => setIsMenuOpen(false)}
                      style={{
                        animationDelay: `${index * 0.05}s`,
                        transform: isMenuOpen ? 'translateX(0)' : 'translateX(-20px)',
                        opacity: isMenuOpen ? 1 : 0,
                        transition: `all 0.3s ease-in-out ${index * 0.05}s`
                      }}
                    >
                      {item.name}
                    </a>
                  );
                })}
              </nav>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;