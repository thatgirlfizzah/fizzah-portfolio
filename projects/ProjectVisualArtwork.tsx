import type {ProjectItem} from './projectData';

interface ProjectVisualArtworkProps {
  project: ProjectItem;
  className?: string;
}

/**
 * Original archival schematic illustrations for each project (never fake screenshots),
 * rendered using theme-reactive SVG variables for Light and Dark Mode parity.
 */
export function ProjectVisualArtwork({project, className = ''}: ProjectVisualArtworkProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-[var(--hairline-ink)] p-6 ${className}`}
      style={{backgroundColor: project.surfaceColor}}
    >
      <div className="mb-3 flex items-center justify-between text-[11px] text-[var(--botanical-ink-muted)]">
        <span className="font-mono-meta">Archival Schematic · {project.index}</span>
        <span className="font-mono-meta">{project.technologies[0]}</span>
      </div>

      {project.visualKind === 'heap-priority' && (
        <svg viewBox="0 0 360 190" className="w-full" fill="none" aria-hidden="true">
          <line x1="180" y1="36" x2="105" y2="95" stroke="var(--botanical-ink)" strokeOpacity="0.35" />
          <line x1="180" y1="36" x2="255" y2="95" stroke="var(--botanical-ink)" strokeOpacity="0.35" />
          <line x1="105" y1="95" x2="65" y2="152" stroke="var(--botanical-ink)" strokeOpacity="0.28" />
          <line x1="105" y1="95" x2="145" y2="152" stroke="var(--botanical-ink)" strokeOpacity="0.28" />
          <line x1="255" y1="95" x2="215" y2="152" stroke="var(--botanical-ink)" strokeOpacity="0.28" />
          <circle cx="180" cy="36" r="22" fill="var(--dusty-rose)" stroke="var(--botanical-ink)" />
          <text x="180" y="40" textAnchor="middle" fill="var(--botanical-ink)" fontSize="11" fontFamily="monospace">
            MAX
          </text>
          {[
            {x: 105, y: 95, label: 'P2'},
            {x: 255, y: 95, label: 'P3'},
            {x: 65, y: 152, label: 'P4'},
            {x: 145, y: 152, label: 'P5'},
            {x: 215, y: 152, label: 'P6'},
          ].map((n) => (
            <g key={n.label}>
              <circle
                cx={n.x}
                cy={n.y}
                r="17"
                fill="var(--elevated-surface)"
                stroke="var(--botanical-ink)"
                strokeOpacity="0.6"
              />
              <text
                x={n.x}
                y={n.y + 4}
                textAnchor="middle"
                fill="var(--botanical-ink)"
                fontSize="10"
                fontFamily="monospace"
              >
                {n.label}
              </text>
            </g>
          ))}
        </svg>
      )}

      {project.visualKind === 'relational-db' && (
        <svg viewBox="0 0 360 190" className="w-full" fill="none" aria-hidden="true">
          <path d="M125 65 H235 M180 65 V125 M125 140 H235" stroke="var(--botanical-ink)" strokeOpacity="0.4" />
          {[
            {x: 28, y: 30, w: 102, h: 52, title: 'FRANCHISES', fill: 'var(--elevated-surface)'},
            {x: 230, y: 30, w: 102, h: 52, title: 'ROSTERS', fill: 'var(--powder-blue)'},
            {x: 28, y: 112, w: 102, h: 52, title: 'TRIGGERS', fill: 'var(--mint-green)'},
            {x: 230, y: 112, w: 102, h: 52, title: 'STORED PROC', fill: 'var(--elevated-surface)'},
          ].map((box) => (
            <g key={box.title}>
              <rect
                x={box.x}
                y={box.y}
                width={box.w}
                height={box.h}
                rx="6"
                fill={box.fill}
                stroke="var(--botanical-ink)"
                strokeOpacity="0.55"
              />
              <text
                x={box.x + box.w / 2}
                y={box.y + 30}
                textAnchor="middle"
                fill="var(--botanical-ink)"
                fontSize="10"
                fontFamily="monospace"
              >
                {box.title}
              </text>
            </g>
          ))}
        </svg>
      )}

      {project.visualKind === 'editorial-web' && (
        <svg viewBox="0 0 360 190" className="w-full" fill="none" aria-hidden="true">
          <rect
            x="24"
            y="20"
            width="312"
            height="150"
            rx="8"
            fill="var(--elevated-surface)"
            stroke="var(--botanical-ink)"
            strokeOpacity="0.45"
          />
          <line x1="24" y1="44" x2="336" y2="44" stroke="var(--botanical-ink)" strokeOpacity="0.25" />
          <rect x="42" y="58" width="276" height="46" rx="4" fill="var(--butter-yellow)" fillOpacity="0.7" />
          <rect x="42" y="116" width="84" height="40" rx="4" fill="var(--blush-pink)" fillOpacity="0.65" />
          <rect x="138" y="116" width="84" height="40" rx="4" fill="var(--mint-green)" fillOpacity="0.65" />
          <rect x="234" y="116" width="84" height="40" rx="4" fill="var(--soft-peach)" fillOpacity="0.75" />
        </svg>
      )}

      {project.visualKind === 'linked-memory' && (
        <svg viewBox="0 0 360 190" className="w-full" fill="none" aria-hidden="true">
          <defs>
            <marker
              id="arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--botanical-ink)" />
            </marker>
          </defs>
          {[
            {x: 24, label: '64KB', sub: 'ALLOC', fill: 'var(--pastel-lavender)'},
            {x: 138, label: '128KB', sub: 'FREE', fill: 'var(--elevated-surface)'},
            {x: 252, label: '64KB', sub: 'FREE', fill: 'var(--elevated-surface)'},
          ].map((node, i) => (
            <g key={node.x}>
              <rect
                x={node.x}
                y="62"
                width="84"
                height="66"
                rx="6"
                fill={node.fill}
                stroke="var(--botanical-ink)"
                strokeOpacity="0.55"
              />
              <text
                x={node.x + 42}
                y="92"
                textAnchor="middle"
                fill="var(--botanical-ink)"
                fontSize="11"
                fontFamily="monospace"
              >
                {node.label}
              </text>
              <text
                x={node.x + 42}
                y="110"
                textAnchor="middle"
                fill="var(--botanical-ink-muted)"
                fontSize="9"
                fontFamily="monospace"
              >
                {node.sub}
              </text>
              {i < 2 && (
                <path
                  d={`M${node.x + 86} 95 H${node.x + 112}`}
                  stroke="var(--botanical-ink)"
                  strokeWidth="1.5"
                  markerEnd="url(#arrow)"
                />
              )}
            </g>
          ))}
        </svg>
      )}

      {project.visualKind === 'hotel-winforms' && (
        <svg viewBox="0 0 360 190" className="w-full" fill="none" aria-hidden="true">
          <rect
            x="34"
            y="24"
            width="292"
            height="142"
            rx="8"
            fill="var(--elevated-surface)"
            stroke="var(--botanical-ink)"
            strokeOpacity="0.45"
          />
          <rect x="52" y="46" width="120" height="44" rx="4" fill="var(--mint-green)" fillOpacity="0.7" />
          <rect x="188" y="46" width="120" height="44" rx="4" fill="var(--warm-beige)" fillOpacity="0.65" />
          <rect x="52" y="104" width="256" height="44" rx="4" fill="var(--soft-peach)" fillOpacity="0.6" />
          <text x="112" y="72" textAnchor="middle" fill="var(--botanical-ink)" fontSize="10" fontFamily="monospace">
            CHECK-IN
          </text>
          <text x="248" y="72" textAnchor="middle" fill="var(--botanical-ink)" fontSize="10" fontFamily="monospace">
            ROOMS
          </text>
          <text x="180" y="130" textAnchor="middle" fill="var(--botanical-ink)" fontSize="10" fontFamily="monospace">
            RESERVATION &amp; BILLING
          </text>
        </svg>
      )}
    </div>
  );
}
