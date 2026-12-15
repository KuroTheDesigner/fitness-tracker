import React from 'react';

const AnimatedTrendingUp = ({ className, isActive }) => {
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
            className={`${className} ${isActive ? 'is-active-progress' : ''}`}
            style={{ width: '100%', height: '100%' }}
        >
            <path className={isActive ? 'progress-arrow-head' : ''} d="M16 7h6v6" />
            <path className={isActive ? 'progress-arrow-line' : ''} d="m22 7-8.5 8.5-5-5L2 17" />
        </svg>
    );
};

export default AnimatedTrendingUp;
