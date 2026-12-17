import {useState} from 'react';

interface SchemaModule {
  id: string;
  name: string;
  kind: 'Normalized Table' | 'Stored Procedure' | 'DML Trigger' | 'Scalar Function';
  description: string;
  fields: string[];
}

const EEMS_MODULES: SchemaModule[] = [
  {
    id: 'franchises',
    name: 'Franchises & Rosters',
    kind: 'Normalized Table',
    description:
      'Core relational entities separating franchise metadata, active players, and contract assignments to avoid update anomalies.',
    fields: ['FranchiseID (PK)', 'FranchiseName', 'Region', 'PlayerID (PK/FK)', 'RoleAssignment'],
  },
  {
    id: 'stored-proc',
    name: 'sp_ManageFranchiseOps',
    kind: 'Stored Procedure',
    description:
      'Encapsulates multi-step franchise updates and roster registrations invoked cleanly from the C# .NET Windows Forms layer.',
    fields: ['Input validation parameters', 'Transactional insert/update', 'Multi-table join lookup'],
  },
  {
    id: 'triggers',
    name: 'trg_AuditRosterChange',
    kind: 'DML Trigger',
    description:
      'Automated SQL Server DML trigger enforcing integrity and recording operational changes whenever roster tables are modified.',
    fields: ['AFTER INSERT / UPDATE', 'Constraint verification', 'Consistent state enforcement'],
  },
  {
    id: 'scalar',
    name: 'fn_CalculateStandingScore',
    kind: 'Scalar Function',
    description:
      'Scalar-valued SQL Server function computing reusable aggregate metrics across complex multi-table administrative queries.',
    fields: ['Deterministic return value', 'Invoked in SELECT projections', 'Clean C# DataGrid binding'],
  },
];

export function EsportsSchemaVisual() {
  const [selectedId, setSelectedId] = useState<string>(EEMS_MODULES[0].id);
  const active = EEMS_MODULES.find((m) => m.id === selectedId) ?? EEMS_MODULES[0];

  return (
    <div className="rounded-xl border border-[var(--hairline-ink)] bg-[var(--elevated-surface)] p-5">
      <p className="font-mono-meta mb-3 text-xs text-[var(--botanical-ink-muted)]">
        Interactive SQL Server & C# .NET Architecture Inspector
      </p>

      <div className="grid gap-4 md:grid-cols-12">
        <div className="flex flex-col gap-2 md:col-span-5">
          {EEMS_MODULES.map((mod) => {
            const isSelected = mod.id === active.id;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => setSelectedId(mod.id)}
                className="rounded-lg border px-3.5 py-2.5 text-left transition-colors"
                style={{
                  borderColor: isSelected ? 'var(--botanical-ink)' : 'var(--hairline-ink)',
                  backgroundColor: isSelected ? 'var(--tint-sky)' : 'var(--paper-cream)',
                }}
              >
                <div className="font-mono-meta text-[11px] text-[var(--botanical-ink-muted)]">
                  {mod.kind}
                </div>
                <div className="mt-0.5 text-sm font-semibold text-[var(--botanical-ink)]">
                  {mod.name}
                </div>
              </button>
            );
          })}
        </div>

        <div className="rounded-lg border border-[var(--hairline-ink)] bg-[var(--paper-cream)] p-4 md:col-span-7">
          <div className="font-mono-meta text-xs text-[var(--warm-brown)]">{active.kind}</div>
          <h4 className="font-display mt-1 text-2xl font-medium text-[var(--botanical-ink)]">
            {active.name}
          </h4>
          <p className="mt-2 text-sm leading-relaxed text-[var(--botanical-ink-muted)]">
            {active.description}
          </p>
          <ul className="mt-4 space-y-1.5 border-t border-[var(--hairline-ink)] pt-3">
            {active.fields.map((field) => (
              <li
                key={field}
                className="font-mono-meta flex items-center gap-2 text-xs text-[var(--botanical-ink)]"
              >
                <span aria-hidden="true">·</span>
                <span>{field}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
