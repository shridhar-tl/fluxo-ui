import React from 'react';

import { Table } from '../../../components';
import type { Column } from '../../../components';
import { CodeBlock } from '../../CodeBlock';
import { headingStyle, subtleStyle } from '../../demo-styles';
import type { FeatureItem } from '../../FeatureCard';
import { FeatureGrid } from '../../FeatureCard';
import PageLayout from '../../PageLayout';
import { PropsTable } from '../../PropsTable';
import type { SectionNavItem } from '../../SectionNav';
import { MOBILE_FEATURE_ICONS } from '../mobile-icons';
import _Toolbar_props_json from './../../../components/toolbar/Toolbar.props.json';
import Appearances from './Appearances';
import BasicUsage from './BasicUsage';
import CustomControls from './CustomControls';
import LabelsAndSlots from './LabelsAndSlots';
import Overflow from './Overflow';
import Vertical from './Vertical';

const { toolbarProps, toolbarItemProps, toolbarButtonProps, toolbarToggleGroupProps, toolbarMenuButtonProps, toolbarMenuEntryProps, toolbarPartsProps } =
    _Toolbar_props_json;

const sectionNavItems: SectionNavItem[] = [
    { id: 'basic-usage', title: 'Basic Usage', description: 'Compose with children' },
    { id: 'overflow', title: 'Items & Overflow', description: 'Items array and More menu' },
    { id: 'appearances', title: 'Appearances', description: 'Surfaces and sizes' },
    { id: 'slots', title: 'Slots & Labels', description: 'Start, end, labels, badges' },
    { id: 'custom-controls', title: 'Custom Controls', description: 'Inputs and dropdowns' },
    { id: 'vertical', title: 'Vertical', description: 'Side rail toolbar' },
    { id: 'keyboard', title: 'Keyboard', description: 'Keyboard support' },
    { id: 'import', title: 'Import', description: 'Import statement' },
    { id: 'props', title: 'Props', description: 'Component API reference' },
    { id: 'features', title: 'Features', description: 'Feature summary' },
];

const features: FeatureItem[] = [
    { title: 'Children or items', description: 'Compose the toolbar from parts, or describe it with an items array.', icon: MOBILE_FEATURE_ICONS.layers },
    { title: 'Overflow menu', description: 'Items that do not fit move into a More actions menu; toggles become checkable entries.', icon: MOBILE_FEATURE_ICONS.list },
    { title: 'Toggles and groups', description: 'Single or multiple selection toggle groups with aria-pressed state.', icon: MOBILE_FEATURE_ICONS.grid },
    { title: 'Menu buttons', description: 'Dropdown menus with icons, shortcuts, checkbox and radio entries and type-ahead.', icon: MOBILE_FEATURE_ICONS.bars },
    { title: 'Roving focus', description: 'One Tab stop for the whole toolbar; arrow keys, Home and End move between controls.', icon: MOBILE_FEATURE_ICONS.keyboard },
    { title: 'Screen reader support', description: 'toolbar role, labelled groups, separators, pressed states and named menus.', icon: MOBILE_FEATURE_ICONS.eye },
    { title: 'Five appearances', description: 'Outlined, filled, elevated, floating and plain in three sizes, horizontal or vertical.', icon: MOBILE_FEATURE_ICONS.palette },
    { title: 'Responsive', description: 'Wrap, scroll or collapse into a menu as the container narrows.', icon: MOBILE_FEATURE_ICONS.devices },
    { title: 'Touch friendly', description: 'Buttons grow to 44×44px on touch screens; motion respects prefers-reduced-motion.', icon: MOBILE_FEATURE_ICONS.swipe },
];

const keyboardColumns: Column[] = [
    { title: 'Keys', field: 'keys' },
    { title: 'Action', field: 'action' },
];

const keyboardRows = [
    { keys: 'Tab', action: 'Moves focus into the toolbar, onto the last focused control, and then out of it.' },
    { keys: 'Arrow Left / Arrow Right', action: 'Move between controls in a horizontal toolbar (reversed in right-to-left layouts).' },
    { keys: 'Arrow Up / Arrow Down', action: 'Move between controls in a vertical toolbar.' },
    { keys: 'Home / End', action: 'Move to the first or last control.' },
    { keys: 'Enter / Space', action: 'Press the focused button, toggle or menu button.' },
    { keys: 'Arrow Down on a menu button', action: 'Opens the menu on its first entry (Arrow Right in a vertical toolbar).' },
    { keys: 'Escape', action: 'Closes an open menu and returns focus to its button.' },
];

const importCode = `import { Toolbar, ToolbarButton, ToolbarControl, ToolbarGroup, ToolbarMenuButton, ToolbarSeparator, ToolbarSpacer, ToolbarText, ToolbarToggleGroup } from 'fluxo-ui';
import type { ToolbarItem, ToolbarMenuEntry, ToolbarProps, ToolbarToggleOption } from 'fluxo-ui';`;

const subheadingClass = 'text-lg font-semibold mt-8 mb-3';

const ToolbarPage: React.FC = () => (
    <PageLayout sectionNavItems={sectionNavItems}>
        <div>
            <h1 className="text-2xl md:text-4xl font-bold mb-4" style={headingStyle}>
                Toolbar
            </h1>
            <p className="text-base md:text-xl" style={subtleStyle}>
                A row or column of related actions, toggles and menus for editors, tables and page headers, with keyboard navigation and an overflow menu for narrow screens.
            </p>
        </div>

        <section id="basic-usage" className="scroll-mt-8">
            <h2 className="text-2xl font-semibold mb-4" style={headingStyle}>
                Basic Usage
            </h2>
            <BasicUsage />
        </section>

        <section id="overflow" className="scroll-mt-8">
            <h2 className="text-2xl font-semibold mb-4" style={headingStyle}>
                Items & Overflow
            </h2>
            <Overflow />
        </section>

        <section id="appearances" className="scroll-mt-8">
            <h2 className="text-2xl font-semibold mb-4" style={headingStyle}>
                Appearances
            </h2>
            <Appearances />
        </section>

        <section id="slots" className="scroll-mt-8">
            <h2 className="text-2xl font-semibold mb-4" style={headingStyle}>
                Slots & Labels
            </h2>
            <LabelsAndSlots />
        </section>

        <section id="custom-controls" className="scroll-mt-8">
            <h2 className="text-2xl font-semibold mb-4" style={headingStyle}>
                Custom Controls
            </h2>
            <CustomControls />
        </section>

        <section id="vertical" className="scroll-mt-8">
            <h2 className="text-2xl font-semibold mb-4" style={headingStyle}>
                Vertical
            </h2>
            <Vertical />
        </section>

        <section id="keyboard" className="scroll-mt-8">
            <h2 className="text-2xl font-semibold mb-4" style={headingStyle}>
                Keyboard
            </h2>
            <Table columns={keyboardColumns} rows={keyboardRows} totalRows={keyboardRows.length} pagination={false} ariaLabel="Toolbar keyboard support" />
        </section>

        <section id="import" className="scroll-mt-8">
            <h2 className="text-2xl font-semibold mb-4" style={headingStyle}>
                Import
            </h2>
            <CodeBlock code={importCode} />
        </section>

        <section id="props" className="scroll-mt-8">
            <h2 className="text-2xl font-semibold mb-4" style={headingStyle}>
                Props
            </h2>
            <h3 className={subheadingClass} style={headingStyle}>
                Toolbar
            </h3>
            <PropsTable props={toolbarProps} />
            <h3 className={subheadingClass} style={headingStyle}>
                ToolbarItem
            </h3>
            <PropsTable props={toolbarItemProps} />
            <h3 className={subheadingClass} style={headingStyle}>
                ToolbarButton
            </h3>
            <PropsTable props={toolbarButtonProps} />
            <h3 className={subheadingClass} style={headingStyle}>
                ToolbarToggleGroup
            </h3>
            <PropsTable props={toolbarToggleGroupProps} />
            <h3 className={subheadingClass} style={headingStyle}>
                ToolbarMenuButton
            </h3>
            <PropsTable props={toolbarMenuButtonProps} />
            <h3 className={subheadingClass} style={headingStyle}>
                ToolbarMenuEntry
            </h3>
            <PropsTable props={toolbarMenuEntryProps} />
            <h3 className={subheadingClass} style={headingStyle}>
                Layout parts
            </h3>
            <PropsTable props={toolbarPartsProps} />
        </section>

        <section id="features" className="scroll-mt-8">
            <h2 className="text-2xl font-semibold mb-6" style={headingStyle}>
                Features
            </h2>
            <FeatureGrid features={features} />
        </section>
    </PageLayout>
);

export default ToolbarPage;
