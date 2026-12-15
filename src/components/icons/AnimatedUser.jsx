import React from 'react';

const AnimatedUser = ({ className, isActive }) => {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`${className} ${isActive ? 'is-active-user' : ''}`}
            style={{ width: '100%', height: '100%' }}
        >
            {/* INACTIVE STATE */}
            {!isActive && (
                <g>
                    <circle cx="12" cy="7" r="4" />
                    <path d="M5 19 A 7 7 0 0 1 19 19" />
                    <line x1="12" y1="12" x2="12" y2="21" />
                </g>
            )}

            {/* ACTIVE STATE (RUNNING FIGURE) */}
            {isActive && (
                <g className="running-figure-wrapper" style={{ transformOrigin: 'center' }}>
                    {/* Head */}
                    <circle cx="12" cy="5" r="3.5" className="run-head" />

                    {/* Torso */}
                    <line x1="12" y1="8.5" x2="12" y2="15" className="run-torso" />

                    {/* Front Arm (bent) */}
                    <g className="run-arm-f" style={{ transformOrigin: '12px 9px' }}>
                        <polyline points="12,9 8,11.5 10.5,14" />
                    </g>

                    {/* Back Arm (bent) */}
                    <g className="run-arm-b" style={{ transformOrigin: '12px 9px' }}>
                        <polyline points="12,9 15.5,12 13.5,15" />
                    </g>

                    {/* Front Leg (bent) */}
                    <g className="run-leg-f" style={{ transformOrigin: '12px 15px' }}>
                        <polyline points="12,15 9,19 12,23" />
                    </g>

                    {/* Back Leg (bent) */}
                    <g className="run-leg-b" style={{ transformOrigin: '12px 15px' }}>
                        <polyline points="12,15 16.5,18 14.5,23" />
                    </g>
                </g>
            )}
        </svg>
    );
};

export default AnimatedUser;
