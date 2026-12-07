/**
 * Renders either an uploaded project screenshot (if provided in public/projects/)
 * or a Pure Black (#0A0A0A) + Electric Red (#FF1744) + Ice White (#F5F5F5) architectural schematic.
 */
export default function ProjectPreviewGraphic({ project, screenshotIndex = 0 }) {
  const shot = project.screenshots?.[screenshotIndex];

  if (shot?.image) {
    return (
      <img
        src={shot.image}
        alt={`${project.title} — ${shot.title}`}
        loading="lazy"
        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
      />
    );
  }

  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#191919] via-[#111111] to-[#0A0A0A] p-5 transition-transform duration-700 group-hover:scale-[1.015]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-[#FF1744]/16 blur-3xl transition-opacity duration-500 group-hover:opacity-100"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-10 left-8 h-36 w-36 rounded-full bg-[#F5F5F5]/8 blur-3xl"
      />

      <svg
        aria-hidden="true"
        viewBox="0 0 400 260"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
        preserveAspectRatio="none"
      >
        <defs>
          <pattern
            id={`grid-${project.id}-${screenshotIndex}`}
            width="28"
            height="28"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 28 0 L 0 0 0 28"
              fill="none"
              stroke="#F5F5F5"
              strokeOpacity="0.1"
              strokeWidth="0.6"
            />
          </pattern>
        </defs>
        <rect
          width="400"
          height="260"
          fill={`url(#grid-${project.id}-${screenshotIndex})`}
        />

        {project.id === 'tailor-io' && (
          <g stroke="#F5F5F5" fill="none" strokeWidth="1.2" opacity="0.78">
            <rect x="75" y="45" width="250" height="165" rx="6" strokeDasharray="4 4" strokeOpacity="0.6" />
            <rect x="132" y="80" width="80" height="60" rx="4" stroke="#FF1744" strokeWidth="2" />
            <circle cx="255" cy="145" r="28" stroke="#F5F5F5" strokeOpacity="0.65" />
            <line x1="75" y1="128" x2="325" y2="128" strokeOpacity="0.22" />
          </g>
        )}
        {project.id === 'lingualearn' && (
          <g stroke="#F5F5F5" fill="none" strokeWidth="1.2" opacity="0.78">
            <circle cx="155" cy="130" r="62" strokeOpacity="0.65" />
            <circle cx="235" cy="130" r="62" stroke="#FF1744" strokeWidth="1.8" />
            <path d="M120 130 Q195 75 270 130" strokeDasharray="3 3" strokeOpacity="0.6" />
          </g>
        )}
        {project.id === 'pasum-ai' && (
          <g stroke="#F5F5F5" fill="none" strokeWidth="1.2" opacity="0.78">
            <path d="M110 190 Q195 70 295 85 Q245 185 110 190 Z" stroke="#FF1744" strokeWidth="1.8" />
            <line x1="110" y1="190" x2="265" y2="105" strokeOpacity="0.65" />
            <circle cx="275" cy="70" r="18" stroke="#F5F5F5" strokeOpacity="0.7" />
          </g>
        )}
        {project.id === 'nimirnthu-nilu' && (
          <g stroke="#F5F5F5" fill="none" strokeWidth="1.2" opacity="0.78">
            <rect x="85" y="65" width="110" height="130" rx="6" strokeOpacity="0.65" />
            <rect x="215" y="65" width="105" height="55" rx="6" stroke="#FF1744" strokeWidth="1.8" />
            <rect x="215" y="140" width="105" height="55" rx="6" strokeOpacity="0.65" />
            <line x1="195" y1="130" x2="215" y2="92" strokeOpacity="0.6" />
            <line x1="195" y1="130" x2="215" y2="167" strokeOpacity="0.6" />
          </g>
        )}
        {project.id === 'nuvi' && (
          <g stroke="#F5F5F5" fill="none" strokeWidth="1.4" opacity="0.82">
            <polyline points="60,135 125,135 148,90 175,180 202,110 222,135 340,135" stroke="#FF1744" strokeWidth="2.2" />
            <rect x="95" y="55" width="210" height="150" rx="8" strokeOpacity="0.28" />
          </g>
        )}
        {project.id === 'dhana-book-store' && (
          <g stroke="#F5F5F5" fill="none" strokeWidth="1.2" opacity="0.78">
            <rect x="90" y="55" width="220" height="150" rx="6" strokeOpacity="0.65" />
            <line x1="90" y1="92" x2="310" y2="92" strokeOpacity="0.6" />
            <line x1="90" y1="130" x2="310" y2="130" strokeOpacity="0.28" />
            <line x1="90" y1="168" x2="310" y2="168" strokeOpacity="0.28" />
            <rect x="235" y="102" width="58" height="18" rx="3" stroke="#FF1744" strokeWidth="1.8" />
          </g>
        )}
      </svg>

      {/* Top Metadata Strip */}
      <div className="relative z-10 flex items-center justify-between">
        <span className="rounded-full border border-[#FF1744]/40 bg-[#0A0A0A]/80 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#FF1744] backdrop-blur-md">
          {project.previewTheme?.tag || project.categoryLabel}
        </span>
        <span className="font-mono text-xs text-[#F5F5F5]/75">
          {project.index} / {project.year}
        </span>
      </div>

      {/* Bottom Title Stamp */}
      <div className="relative z-10 border-t border-[#F5F5F5]/15 pt-3">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#F5F5F5]/70">
          {shot?.title || project.subtitle}
        </p>
        <p className="mt-0.5 font-serif text-2xl font-semibold tracking-wide text-[#F5F5F5]">
          {project.title}
        </p>
      </div>
    </div>
  );
}
