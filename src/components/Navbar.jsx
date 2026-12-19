import { useState, useEffect } from 'react';
import { FileText, Menu, X } from 'lucide-react';

const NAV_LINKS = [
  { label: 'Home', href: '#home', isActive: true },
  { label: 'Features', href: '#features', isActive: false },
  { label: 'Templates', href: '#templates', isActive: false },
  { label: 'About', href: '#about', isActive: false },
];

/**
 * Responsive dark maroon navigation bar with luxury gold accents,
 * active Home highlighting, smooth section links, and mobile menu.
 */
export default function Navbar({ onComingSoon }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const handleLinkClick = () => {
    setMobileMenuOpen(false);
  };

  const handleActionClick = (actionName) => {
    setMobileMenuOpen(false);
    onComingSoon(actionName);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#8B0000] border-b-2 border-[#C9A86A] shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav
          aria-label="Primary Navigation"
          className="flex items-center justify-between h-20"
        >
          {/* Logo and Brand Name */}
          <a
            href="#home"
            className="flex items-center gap-3 group rounded-sm py-1"
            onClick={handleLinkClick}
          >
            <span className="flex items-center justify-center w-10 h-10 rounded-sm border border-[#C9A86A] bg-[#680000] text-[#C9A86A] transition-transform duration-300 group-hover:scale-105">
              <FileText className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="font-[family-name:var(--font-heading)] text-xl sm:text-2xl font-bold tracking-wide text-[#FFF8E7]">
              AI Resume Builder
            </span>
          </a>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-7">
            <ul className="flex items-center gap-6 list-none m-0 p-0">
              {NAV_LINKS.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    aria-current={item.isActive ? 'page' : undefined}
                    className={`relative py-2 text-sm font-medium tracking-wide transition-colors duration-200 ${
                      item.isActive
                        ? 'text-[#FFF8E7] font-semibold after:content-[""] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-0.5 after:bg-[#C9A86A]'
                        : 'text-[#C9A86A] hover:text-[#FFF8E7]'
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>

            <div className="h-5 w-px bg-[#C9A86A]/40" aria-hidden="true" />

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => handleActionClick('Login')}
                className="text-sm font-medium tracking-wide text-[#C9A86A] hover:text-[#FFF8E7] transition-colors duration-200 cursor-pointer px-2 py-1.5 rounded-sm"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => handleActionClick('Get Started')}
                className="bg-[#C9A86A] text-[#1A1A1A] hover:bg-[#DFBE80] font-semibold text-sm px-5 py-2.5 rounded-sm border border-[#FFF8E7]/30 shadow-sm transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
              >
                Get Started
              </button>
            </div>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            className="md:hidden inline-flex items-center justify-center p-2 rounded-sm text-[#C9A86A] hover:text-[#FFF8E7] hover:bg-[#680000] border border-[#C9A86A]/40 transition-colors duration-200 cursor-pointer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6" aria-hidden="true" />
            ) : (
              <Menu className="w-6 h-6" aria-hidden="true" />
            )}
          </button>
        </nav>

        {/* Mobile Collapsible Drawer */}
        {mobileMenuOpen && (
          <div
            id="mobile-navigation"
            className="md:hidden border-t border-[#C9A86A]/40 pb-6 pt-4 space-y-3"
          >
            <ul className="flex flex-col space-y-1 list-none m-0 p-0">
              {NAV_LINKS.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    aria-current={item.isActive ? 'page' : undefined}
                    onClick={handleLinkClick}
                    className={`block px-3 py-2.5 rounded-sm text-base transition-colors duration-200 ${
                      item.isActive
                        ? 'bg-[#680000] text-[#FFF8E7] font-semibold border-l-4 border-[#C9A86A]'
                        : 'text-[#C9A86A] hover:text-[#FFF8E7] hover:bg-[#680000]/60'
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>

            <div className="pt-3 border-t border-[#C9A86A]/30 flex flex-col gap-3 px-1">
              <button
                type="button"
                onClick={() => handleActionClick('Login')}
                className="w-full text-center py-2.5 rounded-sm border border-[#C9A86A] text-[#C9A86A] hover:text-[#FFF8E7] hover:bg-[#680000] font-medium text-sm transition-colors duration-200 cursor-pointer"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => handleActionClick('Get Started')}
                className="w-full text-center py-2.5 rounded-sm bg-[#C9A86A] text-[#1A1A1A] hover:bg-[#DFBE80] font-semibold text-sm transition-colors duration-200 cursor-pointer"
              >
                Get Started
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
