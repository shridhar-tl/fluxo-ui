import React, { useState } from 'react';

import { AnnouncementIcon, ChevronLeftIcon, DownloadIcon, PlusIcon, PrintIcon, RefreshIcon, ShareIcon, UploadIcon } from '../../../assets/icons';
import { Button, Toolbar, ToolbarButton, ToolbarControl, ToolbarGroup, ToolbarSeparator, ToolbarText } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { ComponentDemo } from '../../ComponentDemo';
import { readoutStyle, stackStyle } from '../../demo-styles';

const titleStyle: React.CSSProperties = { fontWeight: 600, color: 'var(--eui-text)', whiteSpace: 'nowrap', paddingInline: '0.25rem' };

const code = `<Toolbar
  ariaLabel="Invoices"
  start={<span>Invoices</span>}
  end={
    <ToolbarControl>
      <Button label="New invoice" leftIcon={PlusIcon} onClick={create} />
    </ToolbarControl>
  }
>
  <ToolbarButton label="Back" icon={ChevronLeftIcon} onClick={goBack} />
  <ToolbarSeparator />
  <ToolbarButton label="Refresh" icon={RefreshIcon} onClick={reload} />
  <ToolbarButton label="Notifications" icon={AnnouncementIcon} badge={3} onClick={openNotifications} />
  <ToolbarText>Updated 2 min ago</ToolbarText>
</Toolbar>

<Toolbar ariaLabel="File" labelPlacement="bottom" appearance="filled">
  <ToolbarGroup label="Transfer">
    <ToolbarButton label="Import" icon={UploadIcon} showLabel onClick={importFile} />
    <ToolbarButton label="Export" icon={DownloadIcon} showLabel onClick={exportFile} />
  </ToolbarGroup>
  <ToolbarSeparator />
  <ToolbarButton label="Print" icon={PrintIcon} showLabel onClick={print} />
  <ToolbarButton label="Share" icon={ShareIcon} showLabel onClick={share} />
</Toolbar>`;

const LabelsAndSlots: React.FC = () => {
    const [lastAction, setLastAction] = useState('None yet');
    const [notifications, setNotifications] = useState(3);

    return (
        <>
            <ComponentDemo
                title="Start and end slots, labels and badges"
                description="Pin a title to the start and a primary action to the end. Show labels beside or below icons, add a badge for counts and muted text for status."
            >
                <div style={stackStyle}>
                    <Toolbar
                        ariaLabel="Invoices"
                        start={<span style={titleStyle}>Invoices</span>}
                        end={
                            <ToolbarControl>
                                <Button label="New invoice" leftIcon={PlusIcon} size="sm" onClick={() => setLastAction('New invoice')} />
                            </ToolbarControl>
                        }
                    >
                        <ToolbarButton label="Back" icon={ChevronLeftIcon} onClick={() => setLastAction('Back')} />
                        <ToolbarSeparator />
                        <ToolbarButton label="Refresh" icon={RefreshIcon} onClick={() => setLastAction('Refresh')} />
                        <ToolbarButton
                            label="Notifications"
                            icon={AnnouncementIcon}
                            badge={notifications > 0 ? notifications : undefined}
                            onClick={() => {
                                setNotifications(0);
                                setLastAction('Notifications');
                            }}
                        />
                        <ToolbarText>Updated 2 min ago</ToolbarText>
                    </Toolbar>
                    <Toolbar ariaLabel="File" labelPlacement="bottom" appearance="filled">
                        <ToolbarGroup label="Transfer">
                            <ToolbarButton label="Import" icon={UploadIcon} showLabel onClick={() => setLastAction('Import')} />
                            <ToolbarButton label="Export" icon={DownloadIcon} showLabel onClick={() => setLastAction('Export')} />
                        </ToolbarGroup>
                        <ToolbarSeparator />
                        <ToolbarButton label="Print" icon={PrintIcon} showLabel onClick={() => setLastAction('Print')} />
                        <ToolbarButton label="Share" icon={ShareIcon} showLabel onClick={() => setLastAction('Share')} />
                    </Toolbar>
                    <div style={readoutStyle}>Last action: {lastAction}</div>
                </div>
            </ComponentDemo>
            <div className="mt-4">
                <CodeBlock code={code} language="tsx" />
            </div>
        </>
    );
};

export default LabelsAndSlots;
