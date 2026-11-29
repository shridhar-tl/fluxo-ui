import React from 'react';
import { Button, Tooltip } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';

const code = `import { Tooltip } from 'fluxo-ui';

<Tooltip
  title="Annualised return"
  content={'Return per year, taking the date and amount of each investment into account.\nShown as a percentage.'}
  showDelay={200}
  maxWidth="18rem"
>
  <Button layout="outlined">XIRR</Button>
</Tooltip>`;

const WithTitle: React.FC = () => (
    <>
        <ComponentDemo title="Title, delay and width" description="A bold title above muted body text, opened after a short delay so it does not flash while the pointer passes by">
            <div className="flex flex-wrap gap-3">
                <Tooltip
                    title="Annualised return"
                    content={'Return per year, taking the date and amount of each investment into account.\nShown as a percentage.'}
                    showDelay={200}
                    maxWidth="18rem"
                >
                    <Button layout="outlined">XIRR</Button>
                </Tooltip>
                <Tooltip title="Keyboard friendly" content="Tab to this button: the tooltip opens on keyboard focus and closes with Escape.">
                    <Button layout="outlined">Focus me</Button>
                </Tooltip>
            </div>
        </ComponentDemo>
        <div className="mt-4">
            <CodeBlock code={code} />
        </div>
    </>
);

export default WithTitle;
