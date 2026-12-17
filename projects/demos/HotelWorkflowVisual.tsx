import {useState} from 'react';

const STAGES = [
  {
    id: 'register',
    title: '01. Customer Registration',
    summary:
      'Captures guest identity and contact records inside Windows Forms input controls backed by C++/CLI domain objects.',
    stateLabel: 'Guest Profile Created',
  },
  {
    id: 'reserve',
    title: '02. Room Reservation',
    summary:
      'Assigns available room inventory to dates and room tiers, updating occupancy status in real time.',
    stateLabel: 'Room Reserved',
  },
  {
    id: 'checkin',
    title: '03. Check-In & Stay Processing',
    summary:
      'Transitions reservation into an active stay while tracking room service or occupancy status.',
    stateLabel: 'Checked In',
  },
  {
    id: 'billing',
    title: '04. Check-Out & Billing',
    summary:
      'Finalizes stay duration, computes itemized charges, generates invoice summary, and frees the room.',
    stateLabel: 'Invoice Settled · Room Ready',
  },
];

export function HotelWorkflowVisual() {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = STAGES[activeIdx];

  return (
    <div className="rounded-xl border border-[var(--hairline-ink)] bg-[var(--elevated-surface)] p-5">
      <p className="font-mono-meta mb-3 text-xs text-[var(--botanical-ink-muted)]">
        C++/CLI &amp; Windows Forms Front-Desk Workflow Schematic
      </p>

      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {STAGES.map((stage, idx) => (
          <button
            key={stage.id}
            type="button"
            onClick={() => setActiveIdx(idx)}
            className="rounded-lg border p-3 text-left transition-colors"
            style={{
              borderColor: idx === activeIdx ? 'var(--botanical-ink)' : 'var(--hairline-ink)',
              backgroundColor: idx === activeIdx ? 'var(--tint-mint)' : 'var(--paper-cream)',
            }}
          >
            <div className="text-xs font-semibold text-[var(--botanical-ink)]">{stage.title}</div>
          </button>
        ))}
      </div>

      <div className="mt-4 rounded-lg border border-[var(--hairline-ink)] bg-[var(--paper-cream)] p-4">
        <div className="font-mono-meta text-xs text-[var(--warm-brown)]">
          Stage State · {current.stateLabel}
        </div>
        <p className="mt-1.5 text-sm leading-relaxed text-[var(--botanical-ink)]">
          {current.summary}
        </p>
      </div>
    </div>
  );
}
