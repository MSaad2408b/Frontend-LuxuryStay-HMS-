const warm = {
  ink: '#3F3A34',
  line: '#B9AC9A',
  sand: '#E9DFCE',
  paper: '#FAF7F2',
  clay: '#C2663C',
  pine: '#5C7A68',
  gold: '#E0A458',
}

export function EmptyCalendar({ className }) {
  return (
    <svg viewBox="0 0 240 180" className={className} role="img" aria-label="No bookings yet">
      <ellipse cx="120" cy="156" rx="78" ry="10" fill={warm.sand} opacity=".55" />
      <rect x="58" y="42" width="124" height="104" rx="10" fill={warm.paper} stroke={warm.line} strokeWidth="2" />
      <path d="M58 66h124" stroke={warm.line} strokeWidth="2" />
      <rect x="76" y="30" width="6" height="24" rx="3" fill={warm.clay} />
      <rect x="158" y="30" width="6" height="24" rx="3" fill={warm.clay} />
      <g fill={warm.sand}>
        <rect x="76" y="80" width="22" height="16" rx="4" />
        <rect x="108" y="80" width="22" height="16" rx="4" />
        <rect x="140" y="80" width="22" height="16" rx="4" />
        <rect x="76" y="106" width="22" height="16" rx="4" />
      </g>
      <rect x="108" y="106" width="22" height="16" rx="4" fill={warm.clay} opacity=".85" />
      <path d="M172 128c14-6 26-2 26 12" stroke={warm.pine} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <circle cx="196" cy="126" r="9" fill={warm.pine} opacity=".22" />
      <path d="M64 128c-12-4-20 2-20 12" stroke={warm.pine} strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </svg>
  )
}

export function EmptyBed({ className }) {
  return (
    <svg viewBox="0 0 240 180" className={className} role="img" aria-label="No stays yet">
      <ellipse cx="120" cy="152" rx="86" ry="10" fill={warm.sand} opacity=".55" />
      <rect x="44" y="112" width="152" height="10" rx="5" fill={warm.ink} opacity=".8" />
      <rect x="48" y="96" width="144" height="18" rx="6" fill={warm.paper} stroke={warm.line} strokeWidth="2" />
      <rect x="56" y="82" width="54" height="18" rx="8" fill={warm.sand} />
      <rect x="118" y="82" width="66" height="18" rx="8" fill={warm.sand} opacity=".8" />
      <rect x="44" y="122" width="7" height="22" rx="3" fill={warm.ink} opacity=".7" />
      <rect x="189" y="122" width="7" height="22" rx="3" fill={warm.ink} opacity=".7" />
      <path d="M48 96V70c0-4 3-7 7-7h40" stroke={warm.ink} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M192 96V70c0-4-3-7-7-7h-24" stroke={warm.ink} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <circle cx="120" cy="56" r="14" fill={warm.gold} opacity=".25" />
      <path d="M114 56l4 4 8-9" stroke={warm.clay} strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function NoResults({ className }) {
  return (
    <svg viewBox="0 0 240 180" className={className} role="img" aria-label="No results">
      <ellipse cx="120" cy="154" rx="76" ry="10" fill={warm.sand} opacity=".55" />
      <rect x="62" y="44" width="86" height="98" rx="8" fill={warm.paper} stroke={warm.line} strokeWidth="2" transform="rotate(-6 105 93)" />
      <rect x="84" y="58" width="86" height="98" rx="8" fill={warm.paper} stroke={warm.line} strokeWidth="2" />
      <g stroke={warm.sand} strokeWidth="6" strokeLinecap="round">
        <path d="M98 82h56" />
        <path d="M98 98h44" />
        <path d="M98 114h52" />
      </g>
      <circle cx="158" cy="112" r="26" fill={warm.paper} fillOpacity=".7" stroke={warm.clay} strokeWidth="3" />
      <path d="M177 132l18 18" stroke={warm.clay} strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}

export function EmptyChat({ className }) {
  return (
    <svg viewBox="0 0 240 180" className={className} role="img" aria-label="No messages">
      <ellipse cx="120" cy="154" rx="74" ry="10" fill={warm.sand} opacity=".55" />
      <path
        d="M52 62c0-10 8-18 18-18h72c10 0 18 8 18 18v34c0 10-8 18-18 18H94l-24 18v-18h0c-10 0-18-8-18-18V62Z"
        fill={warm.paper}
        stroke={warm.line}
        strokeWidth="2"
      />
      <g stroke={warm.sand} strokeWidth="6" strokeLinecap="round">
        <path d="M72 66h68" />
        <path d="M72 82h44" />
      </g>
      <path
        d="M140 96c0-8 6-14 14-14h34c8 0 14 6 14 14v22c0 8-6 14-14 14h-6l-14 12v-12h-14c-8 0-14-6-14-14V96Z"
        fill={warm.clay}
        opacity=".18"
      />
      <circle cx="158" cy="107" r="3" fill={warm.clay} />
      <circle cx="170" cy="107" r="3" fill={warm.clay} />
      <circle cx="182" cy="107" r="3" fill={warm.clay} />
    </svg>
  )
}

export function LostKey({ className }) {
  return (
    <svg viewBox="0 0 260 200" className={className} role="img" aria-label="Page not found">
      <ellipse cx="130" cy="176" rx="88" ry="10" fill={warm.sand} opacity=".55" />
      <path d="M78 164V74c0-26 22-44 52-44s52 18 52 44v90" fill={warm.paper} stroke={warm.line} strokeWidth="2.5" />
      <path d="M96 164V76c0-18 15-30 34-30s34 12 34 30v88" fill={warm.sand} opacity=".5" />
      <circle cx="130" cy="96" r="7" fill={warm.ink} />
      <path d="M130 103v18" stroke={warm.ink} strokeWidth="4" strokeLinecap="round" />
      <g transform="rotate(24 186 140)">
        <circle cx="176" cy="132" r="12" fill="none" stroke={warm.clay} strokeWidth="5" />
        <path d="M186 140l22 22" stroke={warm.clay} strokeWidth="5" strokeLinecap="round" />
        <path d="M198 152l7-7M204 158l7-7" stroke={warm.clay} strokeWidth="5" strokeLinecap="round" />
      </g>
      <path d="M52 60c8-10 18-14 30-12" stroke={warm.pine} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <circle cx="48" cy="64" r="4" fill={warm.pine} opacity=".5" />
    </svg>
  )
}

export function EmptyBell({ className }) {
  return (
    <svg viewBox="0 0 240 180" className={className} role="img" aria-label="No notifications">
      <ellipse cx="120" cy="154" rx="66" ry="9" fill={warm.sand} opacity=".55" />
      <path
        d="M84 118c0-8 6-12 6-22V82c0-18 13-30 30-30s30 12 30 30v14c0 10 6 14 6 22H84Z"
        fill={warm.paper}
        stroke={warm.line}
        strokeWidth="2.5"
      />
      <path d="M110 126c2 6 6 9 10 9s8-3 10-9" stroke={warm.line} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M120 44v-6" stroke={warm.line} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M76 74l-8-6M164 74l8-6" stroke={warm.sand} strokeWidth="3" strokeLinecap="round" />
      <circle cx="120" cy="52" r="3" fill={warm.clay} />
    </svg>
  )
}
