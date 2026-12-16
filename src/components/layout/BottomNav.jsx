import { memo, useId } from 'react'
import { cn } from '@/lib/utils'
import './BottomNav.css'

function GradDefs({ outId, midId }) {
  return (
    <defs>
      {outId && (
        <linearGradient id={outId} x1="50%" y1="100%" x2="50%" y2="0%">
          <stop offset="0%" className="pnav-stop-deep" />
          <stop offset="100%" className="pnav-stop-mid" />
        </linearGradient>
      )}
      {midId && (
        <linearGradient id={midId} x1="50%" y1="100%" x2="50%" y2="0%">
          <stop offset="0%" className="pnav-stop-mid" />
          <stop offset="60%" className="pnav-stop-main" />
          <stop offset="100%" className="pnav-stop-bright" />
        </linearGradient>
      )}
    </defs>
  )
}

function NavLayer({ className, outId, midId, children }) {
  return (
    <svg className={cn('nav-icon pnav-layer', className)} viewBox="0 0 36 36" aria-hidden="true">
      {(outId || midId) && <GradDefs outId={outId} midId={midId} />}
      {children}
    </svg>
  )
}

const tabs = [
  {
    id: 'nutrition',
    label: 'Nutrition',
    ember: ['65.3%', '14.4%'],
    renderStatic: (gOut, gMid) => (
      <>
        <path
          d="M8.5 7 L10.5 7 L10.5 14 L11.8 14 L11.8 7 L13.8 7 L13.8 14 L15.1 14 L15.1 7 L17.1 7 L17.1 16.5 L14.5 19.8 L14.2 30 L11.4 30 L11.1 19.8 L8.5 16.5 Z"
          fill={`url(#${gOut})`}
        />
        <path
          d="M23.5 6.5 L27.5 11.5 L27 21 L24.6 22.8 L24.6 30 L21.4 30 L21.4 10 Z"
          fill={`url(#${gMid})`}
        />
        <polygon className="pnav-core" points="23.2,10.5 24.7,13 24.3,19.5 22.8,18.5" />
        <path d="M10 31.5 L26 31.5 L23.5 34 L12.5 34 Z" className="pnav-base" />
      </>
    ),
    renderActive: (p) => (
      <>
        <NavLayer>
          <path d="M10 31.5 L26 31.5 L23.5 34 L12.5 34 Z" className="pnav-base" />
        </NavLayer>
        <NavLayer className="pnav-fuel-outer" outId={`${p}_f`}>
          <path
            d="M8.5 7 L10.5 7 L10.5 14 L11.8 14 L11.8 7 L13.8 7 L13.8 14 L15.1 14 L15.1 7 L17.1 7 L17.1 16.5 L14.5 19.8 L14.2 30 L11.4 30 L11.1 19.8 L8.5 16.5 Z"
            fill={`url(#${p}_f)`}
          />
        </NavLayer>
        <NavLayer className="pnav-fuel-mid" midId={`${p}_k`}>
          <path
            d="M23.5 6.5 L27.5 11.5 L27 21 L24.6 22.8 L24.6 30 L21.4 30 L21.4 10 Z"
            fill={`url(#${p}_k)`}
          />
          <polygon className="pnav-core" points="23.2,10.5 24.7,13 24.3,19.5 22.8,18.5" />
        </NavLayer>
      </>
    ),
  },
  {
    id: 'dashboard',
    label: 'Stats',
    ember: ['50%', '14.4%'],
    renderStatic: (gOut, gMid) => (
      <>
        <path d="M18 30 L7 22 L6 10 L13.5 16 L18 5 L22.5 16 L30 10 L29 22 Z" fill={`url(#${gOut})`} />
        <path d="M18 29 L10 22 L10.5 12.5 L15.5 18.5 L18 9.5 L20.5 18.5 L25.5 12.5 L26 22 Z" fill={`url(#${gMid})`} />
        <path d="M13.5 17.5 L16 17.5 L18 23.2 L20 17.5 L22.5 17.5 L19 27 L17 27 Z" className="pnav-cutout" />
        <polygon className="pnav-core" points="18,20.5 19.6,24 18,27.5 16.4,24" />
        <path d="M11 31 L25 31 L22.5 34 L13.5 34 Z" className="pnav-base" />
      </>
    ),
    renderActive: (p) => (
      <>
        <NavLayer>
          <path d="M11 31 L25 31 L22.5 34 L13.5 34 Z" className="pnav-base" />
        </NavLayer>
        <NavLayer className="pnav-flame-outer" outId={`${p}_o`}>
          <path d="M18 30 L7 22 L6 10 L13.5 16 L18 5 L22.5 16 L30 10 L29 22 Z" fill={`url(#${p}_o)`} />
        </NavLayer>
        <NavLayer className="pnav-flame-mid" midId={`${p}_m`}>
          <path d="M18 29 L10 22 L10.5 12.5 L15.5 18.5 L18 9.5 L20.5 18.5 L25.5 12.5 L26 22 Z" fill={`url(#${p}_m)`} />
          <path d="M13.5 17.5 L16 17.5 L18 23.2 L20 17.5 L22.5 17.5 L19 27 L17 27 Z" className="pnav-cutout" />
          <polygon className="pnav-core" points="18,20.5 19.6,24 18,27.5 16.4,24" />
        </NavLayer>
      </>
    ),
  },
  {
    id: 'workout',
    label: 'Workout',
    ember: ['50%', '19.4%'],
    renderStatic: (gOut, gMid) => (
      <>
        <path
          d="M3 16 L7 11 L10 11 L10 27 L7 27 L3 22 Z M33 16 L29 11 L26 11 L26 27 L29 27 L33 22 Z"
          fill={`url(#${gOut})`}
        />
        <path
          d="M8.5 9 L12.5 9 L14 19 L12.5 29 L8.5 29 L7 19 Z M27.5 9 L23.5 9 L22 19 L23.5 29 L27.5 29 L29 19 Z"
          fill={`url(#${gMid})`}
        />
        <rect x="13" y="17.2" width="10" height="3.6" rx="1.2" className="pnav-core" />
        <path d="M15.2 15 L18 22.2 L20.8 15" fill="none" strokeWidth="2.1" className="pnav-cutout-stroke" />
        <path d="M11 31.5 L25 31.5 L23 34 L13 34 Z" className="pnav-base" />
      </>
    ),
    renderActive: (p) => (
      <>
        <NavLayer>
          <path d="M11 31.5 L25 31.5 L23 34 L13 34 Z" className="pnav-base" />
        </NavLayer>
        <NavLayer className="pnav-forge-lift" outId={`${p}_o`} midId={`${p}_m`}>
          <path
            d="M3 16 L7 11 L10 11 L10 27 L7 27 L3 22 Z M33 16 L29 11 L26 11 L26 27 L29 27 L33 22 Z"
            fill={`url(#${p}_o)`}
          />
          <path
            d="M8.5 9 L12.5 9 L14 19 L12.5 29 L8.5 29 L7 19 Z M27.5 9 L23.5 9 L22 19 L23.5 29 L27.5 29 L29 19 Z"
            fill={`url(#${p}_m)`}
          />
          <rect x="13" y="17.2" width="10" height="3.6" rx="1.2" className="pnav-core" />
          <path d="M15.2 15 L18 22.2 L20.8 15" fill="none" strokeWidth="2.1" className="pnav-cutout-stroke" />
        </NavLayer>
      </>
    ),
  },
  {
    id: 'progress',
    label: 'Progress',
    ember: ['75%', '17.2%'],
    renderStatic: (gOut, gMid) => (
      <>
        <path d="M6 30 L6 20 L10 16 L13 20 L13 30 Z" fill={`url(#${gOut})`} />
        <path d="M14.5 30 L14.5 14 L18.5 10 L21.5 14 L21.5 30 Z" fill={`url(#${gMid})`} />
        <path d="M23 30 L23 11 L27 6.5 L30.5 11 L30.5 30 Z" fill={`url(#${gMid})`} />
        <polygon className="pnav-core" points="27,11.5 28.8,15.5 27,19.5 25.2,15.5" />
        <path d="M6 31.5 L30.5 31.5 L28 34 L8.5 34 Z" className="pnav-base" />
      </>
    ),
    renderActive: (p) => (
      <>
        <NavLayer>
          <path d="M6 31.5 L30.5 31.5 L28 34 L8.5 34 Z" className="pnav-base" />
        </NavLayer>
        <NavLayer className="pnav-spire pnav-spire-1" outId={`${p}_s1`}>
          <path d="M6 30 L6 20 L10 16 L13 20 L13 30 Z" fill={`url(#${p}_s1)`} />
        </NavLayer>
        <NavLayer className="pnav-spire pnav-spire-2" midId={`${p}_s2`}>
          <path d="M14.5 30 L14.5 14 L18.5 10 L21.5 14 L21.5 30 Z" fill={`url(#${p}_s2)`} />
        </NavLayer>
        <NavLayer className="pnav-spire pnav-spire-3" midId={`${p}_s3`}>
          <path d="M23 30 L23 11 L27 6.5 L30.5 11 L30.5 30 Z" fill={`url(#${p}_s3)`} />
          <polygon className="pnav-core" points="27,11.5 28.8,15.5 27,19.5 25.2,15.5" />
        </NavLayer>
      </>
    ),
  },
  {
    id: 'account',
    label: 'Account',
    ember: ['50%', '15.3%'],
    renderStatic: (gOut, gMid) => (
      <>
        <path d="M6 31 L9 22 L18 25.5 L27 22 L30 31 L24 33 L18 30 L12 33 Z" fill={`url(#${gOut})`} />
        <path d="M11 11 L18 7 L25 11 L23 20 L18 23.5 L13 20 Z" fill={`url(#${gMid})`} />
      </>
    ),
    renderActive: (p) => (
      <>
        <NavLayer outId={`${p}_s`}>
          <path d="M6 31 L9 22 L18 25.5 L27 22 L30 31 L24 33 L18 30 L12 33 Z" fill={`url(#${p}_s)`} />
        </NavLayer>
        <NavLayer className="pnav-vault-helm" midId={`${p}_h`}>
          <path d="M11 11 L18 7 L25 11 L23 20 L18 23.5 L13 20 Z" fill={`url(#${p}_h)`} />
        </NavLayer>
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
        {tabs.map(({ id, label, ember, renderStatic, renderActive }) => {
          const isActive = activeTab === id
          const p = `${uid}_${id}`
          return (
            <button
              key={id}
              data-tab={id}
              className={cn('nav-item', isActive && 'active')}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onTabChange(id)}
            >
              <span className="nav-icon-wrap" aria-hidden="true">
                {isActive ? (
                  <>
                    <span className="pnav-ember-dot" style={{ left: ember[0], top: ember[1] }} />
                    {renderActive(p)}
                  </>
                ) : (
                  <svg className="nav-icon" viewBox="0 0 36 36" aria-hidden="true">
                    <GradDefs outId={`${p}_o`} midId={`${p}_m`} />
                    {renderStatic(`${p}_o`, `${p}_m`)}
                  </svg>
                )}
              </span>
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
