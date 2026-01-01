import React from 'react';
import { Facebook, Mail } from 'lucide-react';

export const Footer: React.FC = () => {
  const footerLinks = [
    { label: 'About Us', href: '#' },
    { label: 'Help Center', href: '#' },
    { label: 'Terms of Service', href: '#' },
    { label: 'Privacy Policy', href: '#' },
  ];

  return (
    <footer className="bg-black/50 border-t border-gray-900 mt-16">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <h3 className="text-[#E50914] mb-4">STREAMFLIX</h3>
            <p className="text-sm text-gray-400">
              Platform streaming terbaik untuk film dan series favorit Anda.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="mb-4 text-sm">Quick Links</h4>
            <ul className="space-y-2">
              {footerLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-sm text-gray-400 hover:text-white transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Social Media */}
          <div>
            <h4 className="mb-4 text-sm">Follow Us</h4>
            <div className="flex gap-4">
              <a
                href="#"
                className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-gray-700 transition-colors"
              >
                <Facebook className="w-5 h-5 text-white" />
              </a>
              <a
                href="#"
                className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-gray-700 transition-colors"
              >
                <Mail className="w-5 h-5 text-white" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-gray-800 text-center">
          <p className="text-sm text-gray-500">
            © 2026 StreamFlix. All rights reserved. Built with React & Firebase.
          </p>
          <p className="text-xs text-gray-600 mt-2">
            Platform demo - tidak untuk mengumpulkan data pribadi atau informasi sensitif.
          </p>
        </div>
      </div>
    </footer>
  );
};
