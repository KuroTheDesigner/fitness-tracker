import React from 'react';

const AnimatedUtensils = ({ className, isActive }) => {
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
            className={`${className} ${isActive ? 'is-active' : ''}`}
            style={{ width: '100%', height: '100%' }}
        >
            <g className={isActive ? 'fork-wrapper' : ''} style={{ transformOrigin: '7px 12px' }}>
                <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
                <path d="M7 2v20" />
            </g>
            <g className={isActive ? 'knife-wrapper' : ''} style={{ transformOrigin: '17px 12px' }}>
                <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
            </g>
        </svg>
    );
};

export default AnimatedUtensils;
