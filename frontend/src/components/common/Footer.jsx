import React from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, ShieldCheck, Heart, Award, Mail, Phone, MapPin } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-[#142B4A] text-slate-300 border-t border-slate-700/80 mt-auto">
      {/* Academic Project Attribution Banner */}
      <div className="bg-gradient-to-r from-blue-900/90 via-slate-900 to-teal-950 border-b border-teal-500/30 py-3.5 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between text-xs text-slate-300 gap-2">
          <div className="flex items-center space-x-2">
            <Award className="w-4 h-4 text-teal-400 shrink-0" />
            <span className="font-semibold text-white">Final Year Software Development Project:</span>
            <span className="text-teal-300">SkillBridge – Smart Freelance & Local Services Platform</span>
          </div>
          <div className="flex items-center space-x-4 text-slate-300">
            <span className="bg-white/10 px-2.5 py-1 rounded-md text-[11px] font-medium text-white">
              Musheer Ahmed (527748)
            </span>
            <span className="bg-white/10 px-2.5 py-1 rounded-md text-[11px] font-medium text-white">
              Jind Wado (767166)
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-teal-400 flex items-center justify-center shadow-lg">
                <Briefcase className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold tracking-tight text-white">
                Skill<span className="text-teal-400">Bridge</span>
              </span>
            </Link>
            <p className="text-sm text-slate-300 max-w-sm leading-relaxed">
              SkillBridge seamlessly connects top-tier freelance digital talent and certified local service providers with clients worldwide. Real projects, verified reviews, and secure collaboration.
            </p>
            <div className="pt-2 flex items-center space-x-4 text-xs text-slate-400">
              <div className="flex items-center space-x-1">
                <ShieldCheck className="w-4 h-4 text-teal-400" />
                <span>Verified Professionals</span>
              </div>
              <div className="flex items-center space-x-1">
                <ShieldCheck className="w-4 h-4 text-blue-400" />
                <span>Escrow-Safe Workflow</span>
              </div>
            </div>
          </div>

          {/* Categories Column */}
          <div>
            <h4 className="text-xs uppercase font-bold tracking-wider text-slate-200 mb-4">
              Explore Categories
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/services?category=web-development" className="hover:text-teal-300 transition-colors">
                  Web & Software Dev
                </Link>
              </li>
              <li>
                <Link to="/services?category=design" className="hover:text-teal-300 transition-colors">
                  UI/UX & Product Design
                </Link>
              </li>
              <li>
                <Link to="/services?category=mobile-apps" className="hover:text-teal-300 transition-colors">
                  Mobile Apps
                </Link>
              </li>
              <li>
                <Link to="/services?category=plumbing-repairs" className="hover:text-teal-300 transition-colors">
                  Plumbing & Local Repairs
                </Link>
              </li>
              <li>
                <Link to="/services?category=digital-marketing" className="hover:text-teal-300 transition-colors">
                  Digital Marketing & SEO
                </Link>
              </li>
            </ul>
          </div>

          {/* Platform Links */}
          <div>
            <h4 className="text-xs uppercase font-bold tracking-wider text-slate-200 mb-4">
              Platform
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/services" className="hover:text-teal-300 transition-colors">
                  All Services
                </Link>
              </li>
              <li>
                <Link to="/freelancers" className="hover:text-teal-300 transition-colors">
                  Find Freelancers
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-teal-300 transition-colors">
                  About SkillBridge
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-teal-300 transition-colors">
                  Support & Contact
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-teal-300 transition-colors">
                  Client / Freelancer Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact / Academic Info */}
          <div>
            <h4 className="text-xs uppercase font-bold tracking-wider text-slate-200 mb-4">
              Get In Touch
            </h4>
            <div className="space-y-2.5 text-sm text-slate-300">
              <div className="flex items-center space-x-2">
                <Mail className="w-4 h-4 text-teal-400 shrink-0" />
                <span className="truncate">support@skillbridge.edu</span>
              </div>
              <div className="flex items-center space-x-2">
                <Phone className="w-4 h-4 text-teal-400 shrink-0" />
                <span>+1 (800) 555-SKILL</span>
              </div>
              <div className="flex items-start space-x-2">
                <MapPin className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                <span>Department of Computer Science & Software Engineering</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-700/60 mt-10 pt-6 flex flex-col md:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <p>© {new Date().getFullYear()} SkillBridge Inc. All rights reserved.</p>
          <p className="flex items-center space-x-1">
            <span>Built with precision & passion by</span>
            <span className="text-slate-200 font-medium">Musheer Ahmed & Jind Wado</span>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
