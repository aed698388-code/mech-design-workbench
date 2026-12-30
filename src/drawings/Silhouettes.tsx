import type { PartId } from '../engine/types'

const stroke = '#334155'

export function PartSilhouette({ id }: { id: PartId }) {
  switch (id) {
    case 'spur-gear':
      return (
        <svg viewBox="0 0 36 36" className="sil" aria-hidden>
          <circle cx="13" cy="18" r="8.2" fill="none" stroke={stroke} strokeWidth="1.3" />
          <circle cx="24.5" cy="18" r="6.2" fill="none" stroke={stroke} strokeWidth="1.3" />
          <circle cx="13" cy="18" r="2.2" fill="none" stroke={stroke} strokeWidth="1.1" />
          <circle cx="24.5" cy="18" r="1.7" fill="none" stroke={stroke} strokeWidth="1.1" />
          <path d="M13 8.2v2.2M13 25.6v2.2M4.8 18h2.2M19 18h2.1M7.2 12.2l1.6 1.6M17.2 22.2l1.6 1.6M18.8 12.2l-1.6 1.6M8.8 22.2l-1.6 1.6" stroke={stroke} strokeWidth="1.2" />
        </svg>
      )
    case 'helical-gear':
      return (
        <svg viewBox="0 0 36 36" className="sil" aria-hidden>
          <ellipse cx="18" cy="18" rx="11" ry="8.5" fill="none" stroke={stroke} strokeWidth="1.3" />
          <path d="M9 14.5c3 2.4 6 2.4 9 0s6-2.4 9 0M9 21.5c3 2.4 6 2.4 9 0s6-2.4 9 0" fill="none" stroke={stroke} strokeWidth="1.2" />
          <circle cx="18" cy="18" r="2" fill="none" stroke={stroke} strokeWidth="1.1" />
        </svg>
      )
    case 'bevel-gear':
      return (
        <svg viewBox="0 0 36 36" className="sil" aria-hidden>
          <path d="M8 26 L18 8 L28 26 Z" fill="none" stroke={stroke} strokeWidth="1.3" />
          <path d="M12 26 L18 14 L24 26" fill="none" stroke={stroke} strokeWidth="1.1" />
          <path d="M8 26h20" stroke={stroke} strokeWidth="1.2" />
        </svg>
      )
    case 'ball-screw':
      return (
        <svg viewBox="0 0 36 36" className="sil" aria-hidden>
          <rect x="4" y="16" width="28" height="4.2" rx="1" fill="none" stroke={stroke} strokeWidth="1.2" />
          <rect x="14" y="11" width="9" height="14" rx="1.2" fill="none" stroke={stroke} strokeWidth="1.2" />
          <circle cx="16.6" cy="18.1" r="1.15" fill={stroke} />
          <circle cx="20.4" cy="18.1" r="1.15" fill={stroke} />
          <path d="M6 16.4c2 1.6 4 1.6 6 0s4-1.6 6 0" fill="none" stroke={stroke} strokeWidth="1" />
        </svg>
      )
    case 'trapezoidal-screw':
      return (
        <svg viewBox="0 0 36 36" className="sil" aria-hidden>
          <path d="M5 20h26" stroke={stroke} strokeWidth="1.2" />
          <path d="M7 20 l2.2-5 2.2 5 2.2-5 2.2 5 2.2-5 2.2 5 2.2-5 2.2 5 2.2-5 2.2 5" fill="none" stroke={stroke} strokeWidth="1.2" />
          <rect x="20" y="12" width="8" height="12" fill="none" stroke={stroke} strokeWidth="1.2" />
        </svg>
      )
    case 'hex-bolt':
      return (
        <svg viewBox="0 0 36 36" className="sil" aria-hidden>
          <path d="M12 8h12l3 5-3 5H12L9 13z" fill="none" stroke={stroke} strokeWidth="1.3" />
          <rect x="15.2" y="18" width="5.6" height="12" fill="none" stroke={stroke} strokeWidth="1.2" />
          <path d="M15.2 21h5.6M15.2 24h5.6M15.2 27h5.6" stroke={stroke} strokeWidth="1" />
        </svg>
      )
    case 'socket-cap':
      return (
        <svg viewBox="0 0 36 36" className="sil" aria-hidden>
          <rect x="11" y="7" width="14" height="8" rx="1" fill="none" stroke={stroke} strokeWidth="1.3" />
          <path d="M15 9.2h6v3.6h-6z" fill="none" stroke={stroke} strokeWidth="1.1" />
          <rect x="15.2" y="15" width="5.6" height="14" fill="none" stroke={stroke} strokeWidth="1.2" />
          <path d="M15.2 19h5.6M15.2 22.5h5.6M15.2 26h5.6" stroke={stroke} strokeWidth="1" />
        </svg>
      )
    case 'countersunk':
      return (
        <svg viewBox="0 0 36 36" className="sil" aria-hidden>
          <path d="M10 8h16l-4.2 8H14.2z" fill="none" stroke={stroke} strokeWidth="1.3" />
          <rect x="15.2" y="16" width="5.6" height="13" fill="none" stroke={stroke} strokeWidth="1.2" />
          <path d="M15.2 19.5h5.6M15.2 23h5.6M15.2 26.5h5.6" stroke={stroke} strokeWidth="1" />
        </svg>
      )
  }
}
