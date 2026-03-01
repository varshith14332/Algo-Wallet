import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Wallet, Send, Clock, Settings } from 'lucide-react';
import { useWalletStore } from '../store/walletStore';

const Navbar: React.FC = () => {
    const { address } = useWalletStore();
    const location = useLocation();

    const isActive = (path: string) => location.pathname === path;

    return (
        <nav className="bg-white shadow-sm border-b border-slate-200 sticky top-0 z-50">
            <div className="container mx-auto px-4 max-w-5xl">
                <div className="flex justify-between items-center h-16">
                    <Link to="/" className="flex items-center space-x-2">
                        <div className="w-8 h-8 bg-blue-600 rounded-xl flex items-center justify-center shadow-inner shadow-blue-400">
                            <span className="text-white font-bold text-lg">A</span>
                        </div>
                        <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
                            AlgoWeb Wallet
                        </span>
                    </Link>

                    {address && (
                        <div className="hidden md:flex space-x-8">
                            <NavLink to="/dashboard" icon={<Wallet size={18} />} label="Dashboard" active={isActive('/dashboard')} />
                            <NavLink to="/send" icon={<Send size={18} />} label="Send" active={isActive('/send')} />
                            <NavLink to="/history" icon={<Clock size={18} />} label="History" active={isActive('/history')} />
                            <NavLink to="/settings" icon={<Settings size={18} />} label="Settings" active={isActive('/settings')} />
                        </div>
                    )}
                </div>
            </div>

            {/* Mobile Nav Bar */}
            {address && (
                <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex justify-around p-2 z-50">
                    <MobileNavLink to="/dashboard" icon={<Wallet size={20} />} label="Dash" active={isActive('/dashboard')} />
                    <MobileNavLink to="/send" icon={<Send size={20} />} label="Send" active={isActive('/send')} />
                    <MobileNavLink to="/history" icon={<Clock size={20} />} label="History" active={isActive('/history')} />
                    <MobileNavLink to="/settings" icon={<Settings size={20} />} label="Settings" active={isActive('/settings')} />
                </div>
            )}
        </nav>
    );
};

const NavLink = ({ to, icon, label, active }: { to: string, icon: React.ReactNode, label: string, active: boolean }) => (
    <Link
        to={to}
        className={`flex items-center space-x-2 font-medium transition-colors ${active ? 'text-blue-600' : 'text-slate-600 hover:text-blue-500'
            }`}
    >
        {icon}
        <span>{label}</span>
    </Link>
);

const MobileNavLink = ({ to, icon, label, active }: { to: string, icon: React.ReactNode, label: string, active: boolean }) => (
    <Link
        to={to}
        className={`flex flex-col items-center p-2 rounded-lg ${active ? 'text-blue-600 bg-blue-50' : 'text-slate-500 hover:bg-slate-50'
            }`}
    >
        {icon}
        <span className="text-[10px] mt-1 font-medium">{label}</span>
    </Link>
);

export default Navbar;
