import {useState} from 'react';
import {Plus, RotateCcw, ArrowRight} from 'lucide-react';

interface HeapNode {
  id: number;
  label: string;
  urgency: number;
}

const INITIAL_QUEUE: HeapNode[] = [
  {id: 1, label: 'Critical Case A', urgency: 92},
  {id: 2, label: 'Urgent Case B', urgency: 78},
  {id: 3, label: 'Moderate Case C', urgency: 64},
  {id: 4, label: 'Routine Case D', urgency: 40},
];

function heapInsert(heap: HeapNode[], node: HeapNode): HeapNode[] {
  const next = [...heap, node];
  let i = next.length - 1;
  while (i > 0) {
    const parent = Math.floor((i - 1) / 2);
    if (next[parent].urgency >= next[i].urgency) break;
    [next[parent], next[i]] = [next[i], next[parent]];
    i = parent;
  }
  return next;
}

function heapExtractMax(heap: HeapNode[]): {max: HeapNode | null; next: HeapNode[]} {
  if (heap.length === 0) return {max: null, next: []};
  if (heap.length === 1) return {max: heap[0], next: []};
  const max = heap[0];
  const next = [...heap];
  next[0] = next.pop()!;
  let i = 0;
  while (true) {
    const left = 2 * i + 1;
    const right = 2 * i + 2;
    let largest = i;
    if (left < next.length && next[left].urgency > next[largest].urgency) largest = left;
    if (right < next.length && next[right].urgency > next[largest].urgency) largest = right;
    if (largest === i) break;
    [next[i], next[largest]] = [next[largest], next[i]];
    i = largest;
  }
  return {max, next};
}

export function HospitalHeapDemo() {
  const [heap, setHeap] = useState<HeapNode[]>(INITIAL_QUEUE);
  const [lastServed, setLastServed] = useState<string>('Ready for O(1) highest-priority access');
  const [counter, setCounter] = useState(5);

  const handleAdd = (urgency: number) => {
    const nextNode: HeapNode = {
      id: counter,
      label: `Patient #${counter}`,
      urgency,
    };
    setCounter((c) => c + 1);
    setHeap((prev) => heapInsert(prev, nextNode));
    setLastServed(`Inserted ${nextNode.label} (urgency ${urgency}) and heapified upward`);
  };

  const handleServe = () => {
    const {max, next} = heapExtractMax(heap);
    if (!max) {
      setLastServed('Queue is currently empty');
      return;
    }
    setHeap(next);
    setLastServed(`Dispatched ${max.label} (urgency ${max.urgency}) via O(1) root peek`);
  };

  const handleReset = () => {
    setHeap(INITIAL_QUEUE);
    setCounter(5);
    setLastServed('Restored initial priority heap state');
  };

  return (
    <div className="rounded-xl border border-[var(--hairline-ink)] bg-[var(--elevated-surface)] p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--hairline-ink)] pb-3">
        <div>
          <p className="font-mono-meta text-xs text-[var(--botanical-ink-muted)]">
            Interactive Max-Heap Triage Schematic
          </p>
          <p className="mt-1 text-sm font-medium text-[var(--botanical-ink)]">{lastServed}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleAdd(96)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[var(--hairline-strong)] bg-[var(--blush-pink)]/45 px-3 py-1.5 text-xs font-medium text-[var(--botanical-ink)] transition-colors hover:bg-[var(--blush-pink)]/75"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Critical (96)</span>
          </button>
          <button
            type="button"
            onClick={() => handleAdd(55)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[var(--hairline-ink)] bg-[var(--butter-yellow)]/55 px-3 py-1.5 text-xs font-medium text-[var(--botanical-ink)] transition-colors hover:bg-[var(--butter-yellow)]/80"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Moderate (55)</span>
          </button>
          <button
            type="button"
            onClick={handleServe}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-[var(--botanical-ink)] px-3.5 py-1.5 text-xs font-medium text-[var(--soft-ivory)] transition-opacity hover:opacity-90"
          >
            <span>Extract Highest Priority</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Reset priority queue"
            onClick={handleReset}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--hairline-ink)] text-[var(--botanical-ink-muted)] hover:text-[var(--botanical-ink)]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Heap Array & Root Visualization */}
      {heap.length === 0 ? (
        <p className="py-6 text-center text-sm text-[var(--botanical-ink-muted)]">
          No patients waiting in the heap. Add a case or reset to inspect heap ordering.
        </p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
          {heap.map((node, idx) => (
            <div
              key={node.id}
              className="rounded-lg border p-3 transition-colors"
              style={{
                borderColor: idx === 0 ? 'var(--botanical-ink)' : 'var(--hairline-ink)',
                backgroundColor: idx === 0 ? 'var(--tint-rose)' : 'var(--paper-cream)',
              }}
            >
              <div className="font-mono-meta flex items-center justify-between text-[11px] text-[var(--botanical-ink-muted)]">
                <span>Index [{idx}]</span>
                <span>{idx === 0 ? 'Root · O(1)' : `Parent [${Math.floor((idx - 1) / 2)}]`}</span>
              </div>
              <p className="mt-1.5 text-sm font-semibold text-[var(--botanical-ink)]">
                {node.label}
              </p>
              <p className="font-mono-meta mt-0.5 text-xs text-[var(--warm-brown)]">
                Urgency: {node.urgency}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
