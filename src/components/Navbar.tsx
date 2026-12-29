import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, ChevronDown, Mail, Phone } from 'lucide-react';
import { CommunityLink } from './CommunityLink';
import { WhatsAppIcon } from './WhatsAppIcon';
import { PhoenixLogo } from './PhoenixLogo';
import { LOCATION_HUBS, SITE_CONFIG } from '../data/siteConfig';

const HUBS_DROPDOWN = [
  { label: 'Chennai Colleges', to: '/colleges/chennai', desc: 'Engineering, Medical, Arts and Law' },
  { label: 'Coimbatore Colleges', to: '/colleges/coimbatore', desc: 'PSG, Amrita, CIT, TNAU' },
  { label: 'Trichy Colleges', to: '/colleges/trichy', desc: 'IIM Trichy, Bishop Heber, BDU, DSU' },
  { label: 'Madurai Colleges', to: '/colleges/madurai', desc: 'TCE, MKU' },
  { label: 'Bangalore Colleges', to: '/colleges/bangalore', desc: 'Separate Karnataka directory' },
  { label: 'Explore All Colleges', to: '/colleges', desc: 'Tamil Nadu and Bangalore' },
];

export const Navbar: React.FC = () => {
  const [hubsOpen, setHubsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { contact } = SITE_CONFIG;
  const { pathname, search } = useLocation();
  const headerRef = useRef<HTMLElement>(null);
  const hubsButton = useRef<HTMLButtonElement>(null);
  const hovering = useRef(false);
  const mobileMenu = useRef<HTMLElement>(null);

  // The open menu ends at the bottom of the screen, whether or not the contact bar is still in view
  useLayoutEffect(() => {
    if (!mobileOpen) return;
    const fit = () => {
      const menu = mobileMenu.current;
      if (!menu) return;
      // Never less than the header row: at the page end a tall header is pushed up while we measure
      const top = Math.max(menu.offsetTop, menu.getBoundingClientRect().top);
      menu.style.setProperty('--menu-top', `${top}px`);
    };
    fit();
    window.addEventListener('scroll', fit, { passive: true });
    window.addEventListener('resize', fit);
    return () => {
      window.removeEventListener('scroll', fit);
      window.removeEventListener('resize', fit);
    };
  }, [mobileOpen]);

  useEffect(() => {
    setHubsOpen(false);
    setMobileOpen(false);
  }, [pathname, search]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) setHubsOpen(false);
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      // Keep the keyboard's place when the focused menu item goes away
      if (hubsButton.current?.parentElement?.contains(document.activeElement)) hubsButton.current.focus();
      setHubsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const navLink = (to: string, label: string, active: boolean) => (
    <Link
      to={to}
      aria-current={active ? 'page' : undefined}
      className={`py-2 text-[16px] xl:text-[17px] font-medium whitespace-nowrap border-b-[3px] ${
        active ? 'border-primary' : 'border-transparent hover:border-line-strong'
      }`}
    >
      {label}
    </Link>
  );

  return (
    <>
      {/* Contact bar: full-size text, never small print */}
      <div className="on-dark bg-deep text-on-deep">
        <div className="lg:mx-auto lg:max-w-[1920px] lg:px-[var(--gutter)] min-h-[52px] flex items-stretch justify-between gap-x-7 text-[16px]">
          <Link to="/contact" className="hidden lg:inline-flex items-center hover:text-on-deep hover:underline">
            {SITE_CONFIG.admissionStatus.bannerText}
          </Link>
          <a href={contact.emailHref} className="hidden xl:inline-flex ml-auto items-center gap-2 hover:text-on-deep hover:underline">
            <Mail className="w-[18px] h-[18px] text-on-deep-muted" aria-hidden="true" />
            {contact.email}
          </a>
          {/* Phones and tablets: the whole bar is one large button */}
          <CommunityLink className="community-bar">
            <WhatsAppIcon className="w-6 h-6" />
            <span>Join our WhatsApp community</span>
            <ArrowRight className="w-5 h-5 shrink-0" aria-hidden="true" />
          </CommunityLink>
        </div>
      </div>

      {/* Sticky header: a direct child of the page wrapper so it stays locked to the top */}
      <header ref={headerRef} className="site-header sticky top-0 z-[60] bg-surface border-b border-line w-full">
        <div className="container-page h-[80px] lg:h-[96px] flex items-center justify-between gap-3 max-[359px]:gap-1.5">
          <Link to="/" className="shrink-0" aria-label="Phoenix Education Consultancy home">
            <PhoenixLogo />
          </Link>

          <nav className="hidden lg:flex items-center gap-5 xl:gap-6 2xl:gap-10" aria-label="Main navigation">
            <div
              className="relative"
              onPointerEnter={(e) => {
                if (e.pointerType !== 'mouse') return;
                hovering.current = true;
                setHubsOpen(true);
              }}
              onPointerLeave={(e) => {
                if (e.pointerType !== 'mouse') return;
                hovering.current = false;
                setHubsOpen(false);
              }}
              onBlur={(e) => {
                if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setHubsOpen(false);
              }}
            >
              <button
                ref={hubsButton}
                type="button"
                // A mouse has already opened the menu by hovering, so its click must not close it
                onClick={() => setHubsOpen((open) => hovering.current || !open)}
                className="inline-flex items-center gap-1 py-2 text-[16px] xl:text-[17px] font-medium whitespace-nowrap cursor-pointer border-b-[3px] border-transparent hover:border-line-strong"
                aria-expanded={hubsOpen}
              >
                Locations
                <ChevronDown className="w-4 h-4" aria-hidden="true" />
              </button>

              {hubsOpen && (
                <div className="absolute left-0 top-full pt-3 z-50 min-w-[320px]">
                  <div className="card border-line-strong overflow-hidden py-2">
                    {HUBS_DROPDOWN.map((item) => (
                      <Link key={item.to} to={item.to} onClick={() => setHubsOpen(false)} className="block px-4 py-2.5 hover:bg-surface-sunk">
                        <span className="block text-[17px] font-medium">{item.label}</span>
                        <span className="block text-[14px] text-ink-muted mt-0.5">{item.desc}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {navLink('/colleges', 'Explore Colleges', pathname.startsWith('/college'))}
            {navLink('/about', 'About', pathname === '/about')}
            {navLink('/contact', 'Contact', pathname === '/contact')}
          </nav>

          <div className="flex items-center gap-2.5 xl:gap-6 max-[359px]:gap-1.5 shrink-0">
            <a href={contact.phoneHref} className="hidden xl:flex items-center gap-3 hover:underline underline-offset-4">
              <Phone className="w-6 h-6 text-primary" aria-hidden="true" />
              <span className="leading-tight">
                <span className="block text-[14px] text-ink-muted">Call us</span>
                <span className="block text-[20px] font-semibold whitespace-nowrap">
                  {contact.phoneFormatted}
                </span>
              </span>
            </a>
            <Link to="/contact" className="btn btn-primary hidden sm:inline-flex lg:px-5 xl:px-7">
              Book Free Counselling
            </Link>
            <a
              href={contact.phoneHref}
              className="btn btn-sm btn-strong xl:hidden w-[46px] px-0"
              aria-label={`Call ${contact.phoneFormatted}`}
            >
              <Phone className="w-5 h-5" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="btn btn-sm btn-secondary lg:hidden max-[379px]:px-2.5"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? 'Close' : 'Menu'}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav
            ref={mobileMenu}
            aria-label="Mobile navigation"
            className="lg:hidden border-t border-line bg-surface h-[calc(100dvh-var(--menu-top))] sm:h-auto sm:max-h-[calc(100dvh-var(--menu-top))] overflow-y-auto overscroll-contain"
          >
            <div className="container-page py-3 pb-8">
              {[
                { label: 'Home', to: '/' },
                { label: 'Explore All Colleges', to: '/colleges' },
                ...LOCATION_HUBS.map((hub) => ({
                  label: `${hub.label} Colleges`,
                  to: `/colleges/${hub.slug}`,
                })),
                { label: 'About Phoenix', to: '/about' },
                { label: 'Contact', to: '/contact' },
              ].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className="block py-3.5 text-[18px] border-b border-line"
                >
                  {item.label}
                </Link>
              ))}
              <div className="grid gap-2.5 pt-5">
                <Link to="/contact" className="btn btn-primary">
                  Book Free Counselling
                </Link>
                <a href={contact.phoneHref} className="btn btn-secondary">
                  <Phone className="w-4 h-4" aria-hidden="true" />
                  Call {contact.phoneFormatted}
                </a>
                <CommunityLink className="btn btn-whatsapp">
                  <WhatsAppIcon />
                  Join our WhatsApp community
                </CommunityLink>
              </div>
            </div>
          </nav>
        )}
      </header>
    </>
  );
};
