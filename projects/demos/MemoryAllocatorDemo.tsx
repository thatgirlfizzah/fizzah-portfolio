import {useState} from 'react';
import {Plus, RotateCcw} from 'lucide-react';

interface MemoryBlock {
  id: number;
  sizeKb: number;
  allocated: boolean;
  label: string;
}

const INITIAL_BLOCKS: MemoryBlock[] = [
  {id: 1, sizeKb: 64, allocated: true, label: 'Process A'},
  {id: 2, sizeKb: 128, allocated: false, label: 'Free Pool'},
  {id: 3, sizeKb: 64, allocated: false, label: 'Free Pool'},
];

export function MemoryAllocatorDemo() {
  const [blocks, setBlocks] = useState<MemoryBlock[]>(INITIAL_BLOCKS);
  const [nextId, setNextId] = useState(4);
  const [status, setStatus] = useState('Click any block to allocate or release memory nodes.');

  const allocateBlock = (requestKb: number) => {
    const idx = blocks.findIndex((b) => !b.allocated && b.sizeKb >= requestKb);
    if (idx === -1) {
      setStatus(`No single free block >= ${requestKb} KB available. Release a block first.`);
      return;
    }

    const target = blocks[idx];
    const updated = [...blocks];
    if (target.sizeKb === requestKb) {
      updated[idx] = {...target, allocated: true, label: `Block #${nextId}`};
    } else {
      updated.splice(
        idx,
        1,
        {id: nextId, sizeKb: requestKb, allocated: true, label: `Block #${nextId}`},
        {
          id: target.id,
          sizeKb: target.sizeKb - requestKb,
          allocated: false,
          label: 'Free Pool',
        }
      );
    }
    setNextId((id) => id + 1);
    setBlocks(updated);
    setStatus(`Allocated ${requestKb} KB node and updated linked next-pointers.`);
  };

  const toggleRelease = (id: number) => {
    const target = blocks.find((b) => b.id === id);
    if (!target) return;
    if (!target.allocated) {
      allocateBlock(target.sizeKb);
      return;
    }

    // Release and coalesce adjacent free nodes
    const released = blocks.map((b) =>
      b.id === id ? {...b, allocated: false, label: 'Free Pool'} : b
    );
    const coalesced: MemoryBlock[] = [];
    for (const blk of released) {
      const prev = coalesced[coalesced.length - 1];
      if (prev && !prev.allocated && !blk.allocated) {
        prev.sizeKb += blk.sizeKb;
      } else {
        coalesced.push({...blk});
      }
    }
    setBlocks(coalesced);
    setStatus(`Released ${target.label} and coalesced adjacent free linked nodes.`);
  };

  const reset = () => {
    setBlocks(INITIAL_BLOCKS);
    setNextId(4);
    setStatus('Restored initial linked list memory chain (256 KB total).');
  };

  return (
    <div className="rounded-xl border border-[var(--hairline-ink)] bg-[var(--elevated-surface)] p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--hairline-ink)] pb-3">
        <div>
          <p className="font-mono-meta text-xs text-[var(--botanical-ink-muted)]">
            Interactive Linked-List Memory Chain (256 KB)
          </p>
          <p className="mt-1 text-sm font-medium text-[var(--botanical-ink)]">{status}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => allocateBlock(32)}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[var(--hairline-strong)] bg-[var(--pastel-lavender)]/55 px-3 py-1.5 text-xs font-medium text-[var(--botanical-ink)] hover:bg-[var(--pastel-lavender)]/80"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Allocate 32 KB</span>
          </button>
          <button
            type="button"
            onClick={() => allocateBlock(64)}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[var(--hairline-ink)] bg-[var(--powder-blue)]/55 px-3 py-1.5 text-xs font-medium text-[var(--botanical-ink)] hover:bg-[var(--powder-blue)]/80"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Allocate 64 KB</span>
          </button>
          <button
            type="button"
            aria-label="Reset memory allocator"
            onClick={reset}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--hairline-ink)] text-[var(--botanical-ink-muted)] hover:text-[var(--botanical-ink)]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {blocks.map((block, index) => (
          <div key={`${block.id}-${index}`} className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggleRelease(block.id)}
              className="min-w-[118px] rounded-lg border px-3 py-2.5 text-left transition-transform hover:-translate-y-0.5"
              style={{
                borderColor: block.allocated ? 'var(--botanical-ink)' : 'var(--hairline-strong)',
                backgroundColor: block.allocated ? 'var(--tint-lavender)' : 'var(--warm-parchment)',
              }}
            >
              <div className="font-mono-meta text-[11px] text-[var(--botanical-ink-muted)]">
                {block.allocated ? 'Allocated' : 'Free Node'}
              </div>
              <div className="mt-1 text-sm font-semibold text-[var(--botanical-ink)]">
                {block.sizeKb} KB
              </div>
              <div className="text-xs text-[var(--warm-brown)]">{block.label}</div>
            </button>
            {index < blocks.length - 1 && (
              <span className="font-mono-meta text-xs text-[var(--botanical-ink-muted)]" aria-hidden="true">
                →
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
