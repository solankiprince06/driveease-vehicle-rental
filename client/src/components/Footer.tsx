import React from 'react';
import { Link } from 'react-router-dom';
import { Car, Shield, Phone, Mail, MapPin } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-900 text-gray-400 text-sm mt-auto border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand & Info */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
                <Car className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold text-white tracking-tight">
                Drive<span className="text-blue-500">Ease</span>
              </span>
            </div>
            <p className="text-gray-400 text-xs leading-relaxed">
              Academic College Project demonstrating an enterprise-ready, secure MERN Stack Vehicle Rental System with real-time overlap validation and role-based management.
            </p>
            <div className="flex items-center space-x-2 text-xs text-blue-400">
              <Shield className="w-4 h-4" />
              <span>JWT Authentication & NoSQL Injection Protected</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-xs tracking-wider uppercase">Quick Links</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/" className="hover:text-white transition-colors">Home</Link>
              </li>
              <li>
                <Link to="/vehicles" className="hover:text-white transition-colors">Fleet Catalog</Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition-colors">Sign In</Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white transition-colors">Create Account</Link>
              </li>
            </ul>
          </div>

          {/* Vehicle Categories */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-xs tracking-wider uppercase">Categories</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/vehicles?type=car" className="hover:text-white transition-colors">Electric & Luxury Cars</Link>
              </li>
              <li>
                <Link to="/vehicles?type=bike" className="hover:text-white transition-colors">Cruiser & Sport Bikes</Link>
              </li>
              <li>
                <Link to="/vehicles?type=scooter" className="hover:text-white transition-colors">City & Electric Scooters</Link>
              </li>
              <li>
                <Link to="/vehicles?fuelType=electric" className="hover:text-white transition-colors">Green Fleet (EV)</Link>
              </li>
            </ul>
          </div>

          {/* Contact / Academic Credits */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-xs tracking-wider uppercase">College Project Support</h4>
            <ul className="space-y-2 text-xs">
              <li className="flex items-center space-x-2">
                <MapPin className="w-4 h-4 text-gray-500 flex-shrink-0" />
                <span>Computer Science & Engineering Lab</span>
              </li>
              <li className="flex items-center space-x-2">
                <Mail className="w-4 h-4 text-gray-500 flex-shrink-0" />
                <span>support@vehiclerental.project</span>
              </li>
              <li className="flex items-center space-x-2">
                <Phone className="w-4 h-4 text-gray-500 flex-shrink-0" />
                <span>+1 (800) 555-RENT</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500">
          <p>© {new Date().getFullYear()} DriveEase Rental System. Built for Academic Demonstration.</p>
          <p className="mt-2 sm:mt-0">Node.js • Express • TypeScript • MongoDB • React • Vite • Tailwind</p>
        </div>
      </div>
    </footer>
  );
};

