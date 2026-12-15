import React from 'react';
import { cn } from '@/lib/utils';
import './BottomNav.css';

const tabs = [
    {
        id: 'nutrition', label: 'Nutrition',
        icon: <>
            <path className="nav-fork" d="M3 3v6a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V3M7 3v18" />
            <path className="nav-knife" d="M21 15V3a5 5 0 0 0-5 5v7h5v6" />
        </>,
    },
    {
        id: 'dashboard', label: 'Dashboard',
        icon: <>
            <rect width="7" height="9" x="3" y="3" rx="1.5" />
            <rect width="7" height="5" x="14" y="3" rx="1.5" />
            <rect width="7" height="5" x="3" y="16" rx="1.5" />
            <rect width="7" height="9" x="14" y="12" rx="1.5" />
        </>,
    },
    {
        id: 'workout', label: 'Workout',
        icon: <g className="nav-weight">
            <rect x="4" y="6" width="4" height="13" rx="1.5" />
            <rect x="16" y="6" width="4" height="13" rx="1.5" />
            <path d="M1.5 10v5M22.5 10v5M8 12.5h8" />
        </g>,
    },
    {
        id: 'progress', label: 'Progress',
        icon: <>
            <path className="nav-trend" d="M2 18l7-7 5 5 8-10" pathLength="1" />
            <path d="M2 18l7-7 5 5 8-10" opacity=".35" />
            <path d="M16 6h6v6" />
        </>,
    },
    {
        id: 'account', label: 'Account',
        icon: <>
            <circle cx="12" cy="7" r="4" />
            <path d="M4 21v-1a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v1" />
        </>,
    },
];

const BottomNav = ({ activeTab, onTabChange }) => (
    <nav className="bottom-nav">
        <div className="bottom-nav-container">
            {tabs.map(({ id, label, icon }) => {
                const isActive = activeTab === id;
                return (
                    <button
                        key={id}
                        className={cn('nav-item', isActive && 'active')}
                        aria-current={isActive ? 'page' : undefined}
                        onClick={() => onTabChange(id)}
                    >
                        <svg className="nav-icon" viewBox="0 0 24 24" aria-hidden="true"
                            fill="none" stroke="currentColor" strokeWidth="2"
                            strokeLinecap="round" strokeLinejoin="round">
                            {icon}
                        </svg>
                        <span className="nav-label">{label}</span>
                        {isActive && <span className="active-indicator" />}
                    </button>
                );
            })}
        </div>
    </nav>
);

export default BottomNav;
