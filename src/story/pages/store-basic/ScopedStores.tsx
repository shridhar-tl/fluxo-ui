import React from 'react';

import { Button } from '../../../components';
import { create, createStoreContext } from '../../../store';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';

interface CounterState {
    label: string;
    count: number;
}

interface CounterInit {
    label: string;
    start: number;
}

const counterContext = createStoreContext<CounterState, CounterInit>(
    ({ label, start }) => create<CounterState>(() => ({ label, count: start }), [], { cloneState: false }),
    'CounterStore'
);

const code = `import { create, createStoreContext } from 'fluxo-ui/store';

interface CounterState {
  label: string;
  count: number;
}

const counterContext = createStoreContext<CounterState, { label: string; start: number }>(
  ({ label, start }) => create<CounterState>(() => ({ label, count: start }), [], { cloneState: false })
);

function Counter() {
  const count = counterContext.useStore((s) => s.count);
  const label = counterContext.useStore((s) => s.label);
  const store = counterContext.useStoreApi();

  return (
    <div>
      <span>{label}: {count}</span>
      <Button label="Increment"
        onClick={() => store.setState((s) => ({ count: s.count + 1 }))} />
    </div>
  );
}

function Dashboard() {
  return (
    <>
      <counterContext.Provider init={{ label: 'Team A', start: 0 }}>
        <Counter />
      </counterContext.Provider>
      <counterContext.Provider init={{ label: 'Team B', start: 10 }}>
        <Counter />
      </counterContext.Provider>
    </>
  );
}`;

const ScopedCounter: React.FC = () => {
    const count = counterContext.useStore((s) => s.count);
    const label = counterContext.useStore((s) => s.label);
    const store = counterContext.useStoreApi();

    return (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-[var(--eui-border)] p-4 min-w-48">
            <div className="text-sm font-semibold" style={{ color: 'var(--eui-text-muted)' }}>
                {label}
            </div>
            <div className="text-4xl font-bold tabular-nums text-[var(--eui-primary)]">{count}</div>
            <div className="flex gap-2">
                <Button label="Decrement" size="sm" onClick={() => store.setState((s) => ({ count: s.count - 1 }))} />
                <Button label="Increment" size="sm" onClick={() => store.setState((s) => ({ count: s.count + 1 }))} />
                <Button label="Reset" size="sm" variant="secondary" onClick={() => store.reset()} />
            </div>
        </div>
    );
};

const ScopedStores: React.FC = () => {
    return (
        <>
            <ComponentDemo
                title="One Store per Provider"
                description="createStoreContext() gives every Provider its own store instance, so the same widget can be placed many times on a page with independent state"
            >
                <div className="flex flex-wrap justify-center gap-4" style={{ width: '100%' }}>
                    <counterContext.Provider init={{ label: 'Team A', start: 0 }}>
                        <ScopedCounter />
                    </counterContext.Provider>
                    <counterContext.Provider init={{ label: 'Team B', start: 10 }}>
                        <ScopedCounter />
                    </counterContext.Provider>
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default ScopedStores;
