import { memo, useId } from 'react'
import { cn } from '@/lib/utils'
import './BottomNav.css'

const tabs = [
  {
    id: 'nutrition',
    label: 'Nutrition',
    renderIcon: (gradOuter, gradMid) => (
      <>
        {/* Floating spark above blade */}
        <polygon className="pnav-ember" points="23.5,2.5 25.3,5.2 23.5,8 21.7,5.2" fill="currentColor" />
        {/* Sculpted geometric fork (left) */}
        <path
          className="pnav-blade-outer pnav-fuel-outer"
          d="M8.5 7 L10.5 7 L10.5 14 L11.8 14 L11.8 7 L13.8 7 L13.8 14 L15.1 14 L15.1 7 L17.1 7 L17.1 16.5 L14.5 19.8 L14.2 30 L11.4 30 L11.1 19.8 L8.5 16.5 Z"
          fill={`url(#${gradOuter})`}
        />
        {/* Sculpted faceted knife blade (right) */}
        <path
          className="pnav-blade-mid pnav-fuel-mid"
          d="M23.5 6.5 L27.5 11.5 L27 21 L24.6 22.8 L24.6 30 L21.4 30 L21.4 10 Z"
          fill={`url(#${gradMid})`}
        />
        {/* Crisp blade spine highlight */}
        <polygon className="pnav-core" points="23.2,10.5 24.7,13 24.3,19.5 22.8,18.5" />
        {/* Base crucible */}
        <path d="M10 31.5 L26 31.5 L23.5 34 L12.5 34 Z" className="pnav-base" />
      </>
    ),
  },
  {
    id: 'dashboard',
    label: 'Stats',
    renderIcon: (gradOuter, gradMid) => (
      <>
        {/* Rising ember spark */}
        <polygon className="pnav-ember" points="18,2 20,5.2 18,8.4 16,5.2" fill="currentColor" />
        {/* Outer Plasma-V forge flame */}
        <path
          className="pnav-blade-outer pnav-flame-outer"
          d="M18 30 L7 22 L6 10 L13.5 16 L18 5 L22.5 16 L30 10 L29 22 Z"
          fill={`url(#${gradOuter})`}
        />
        {/* Mid twin-horn plasma flame */}
        <path
          className="pnav-blade-mid pnav-flame-mid"
          d="M18 29 L10 22 L10.5 12.5 L15.5 18.5 L18 9.5 L20.5 18.5 L25.5 12.5 L26 22 Z"
          fill={`url(#${gradMid})`}
        />
        {/* Iconic negative-space V core + white-hot diamond spark */}
        <path d="M13.5 17.5 L16 17.5 L18 23.2 L20 17.5 L22.5 17.5 L19 27 L17 27 Z" className="pnav-cutout" />
        <polygon className="pnav-core" points="18,20.5 19.6,24 18,27.5 16.4,24" />
        {/* Forge crucible */}
        <path d="M11 31 L25 31 L22.5 34 L13.5 34 Z" className="pnav-base" />
      </>
    ),
  },
  {
    id: 'workout',
    label: 'Workout',
    renderIcon: (gradOuter, gradMid) => (
      <>
        {/* Floating apex spark */}
        <polygon className="pnav-ember" points="18,4 20,7 18,10 16,7" fill="currentColor" />
        {/* Kinetic lifting barbell group */}
        <g className="pnav-forge-lift">
          {/* Outer flared plasma plate wings */}
          <path
            className="pnav-blade-outer"
            d="M3 16 L7 11 L10 11 L10 27 L7 27 L3 22 Z M33 16 L29 11 L26 11 L26 27 L29 27 L33 22 Z"
            fill={`url(#${gradOuter})`}
          />
          {/* Inner sharp diamond plates */}
          <path
            className="pnav-blade-mid"
            d="M8.5 9 L12.5 9 L14 19 L12.5 29 L8.5 29 L7 19 Z M27.5 9 L23.5 9 L22 19 L23.5 29 L27.5 29 L29 19 Z"
            fill={`url(#${gradMid})`}
          />
          {/* Luminous shaft + center V-crest */}
          <rect x="13" y="17.2" width="10" height="3.6" rx="1.2" className="pnav-core" />
          <path d="M15.2 15 L18 22.2 L20.8 15" fill="none" strokeWidth="2.1" className="pnav-cutout-stroke" />
        </g>
        {/* Ground anchor bar */}
        <path d="M11 31.5 L25 31.5 L23 34 L13 34 Z" className="pnav-base" />
      </>
    ),
  },
  {
    id: 'progress',
    label: 'Progress',
    renderIcon: (gradOuter, gradMid) => (
      <>
        {/* Apex beacon diamond */}
        <polygon className="pnav-ember" points="27,3 29.2,6.2 27,9.4 24.8,6.2" fill="currentColor" />
        {/* 3 staggered sculpted plasma ascension blades */}
        <path
          className="pnav-spire pnav-spire-1"
          d="M6 30 L6 20 L10 16 L13 20 L13 30 Z"
          fill={`url(#${gradOuter})`}
        />
        <path
          className="pnav-spire pnav-spire-2"
          d="M14.5 30 L14.5 14 L18.5 10 L21.5 14 L21.5 30 Z"
          fill={`url(#${gradMid})`}
        />
        <path
          className="pnav-spire pnav-spire-3"
          d="M23 30 L23 11 L27 6.5 L30.5 11 L30.5 30 Z"
          fill={`url(#${gradMid})`}
        />
        {/* Glowing spire core */}
        <polygon className="pnav-core" points="27,11.5 28.8,15.5 27,19.5 25.2,15.5" />
        {/* Base crucible */}
        <path d="M6 31.5 L30.5 31.5 L28 34 L8.5 34 Z" className="pnav-base" />
      </>
    ),
  },
  {
    id: 'account',
    label: 'Account',
    renderIcon: (gradOuter, gradMid) => (
      <>
        {/* Crown pip */}
        <polygon className="pnav-ember" points="18,2.5 20,5.5 18,8.5 16,5.5" fill="currentColor" />
        {/* Sculpted armored shoulders (outer plasma) */}
        <path
          className="pnav-blade-outer"
          d="M6 31 L9 22 L18 25.5 L27 22 L30 31 L24 33 L18 30 L12 33 Z"
          fill={`url(#${gradOuter})`}
        />
        {/* Clean sculpted geometric head */}
        <path
          className="pnav-blade-mid pnav-vault-helm"
          d="M11 11 L18 7 L25 11 L23 20 L18 23.5 L13 20 Z"
          fill={`url(#${gradMid})`}
        />
      </>
    ),
  },
]

const BottomNav = memo(({ activeTab, onTabChange }) => {
  const uid = useId().replace(/:/g, '')
  const activeIndex = Math.max(0, tabs.findIndex((t) => t.id === activeTab))

  return (
    <nav className="bottom-nav" aria-label="Main navigation">
      <div className="bottom-nav-container">
        {tabs.map(({ id, label, renderIcon }) => {
          const isActive = activeTab === id
          const gOut = `${uid}_${id}_o`
          const gMid = `${uid}_${id}_m`
          return (
            <button
              key={id}
              data-tab={id}
              className={cn('nav-item', isActive && 'active')}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onTabChange(id)}
            >
              <svg className="nav-icon" viewBox="0 0 36 36" aria-hidden="true">
                <defs>
                  <linearGradient id={gOut} x1="50%" y1="100%" x2="50%" y2="0%">
                    <stop offset="0%" className="pnav-stop-deep" />
                    <stop offset="100%" className="pnav-stop-mid" />
                  </linearGradient>
                  <linearGradient id={gMid} x1="50%" y1="100%" x2="50%" y2="0%">
                    <stop offset="0%" className="pnav-stop-mid" />
                    <stop offset="60%" className="pnav-stop-main" />
                    <stop offset="100%" className="pnav-stop-bright" />
                  </linearGradient>
                </defs>
                {renderIcon(gOut, gMid)}
              </svg>
              <span className="nav-label">{label}</span>
            </button>
          )
        })}
        <div className="nav-indicator-track" aria-hidden="true">
          <div className="nav-indicator-slot" style={{ '--active-idx': activeIndex }}>
            <span className="active-indicator" />
          </div>
        </div>
      </div>
    </nav>
  )
})

BottomNav.displayName = 'BottomNav'

export default BottomNav
