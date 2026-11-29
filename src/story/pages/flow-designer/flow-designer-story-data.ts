import { createElement } from 'react';
import {
    BranchIcon,
    ClockIcon,
    DatabaseIcon,
    EditIcon,
    FlagIcon,
    ListIcon,
    PlayIcon,
    QuestionCircle,
    SendIcon,
    StopIcon,
    UserGroupIcon,
    UserIcon,
    WebsiteIcon,
    CheckCircleIcon,
    FileTextIcon,
} from '../../../assets/icons';
import type { FlowNode, FlowNodeTypeDefinition, FlowPort, FlowValue } from '../../../components/flow-designer';

const icon = (component: typeof PlayIcon) => createElement(component, { 'aria-hidden': true });

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const text = (value: unknown): string => (typeof value === 'string' ? value : '');

const truncate = (value: string, length = 90): string => (value.length > length ? `${value.slice(0, length - 1)}…` : value);

export const workflowNodeTypes: FlowNodeTypeDefinition[] = [
    {
        type: 'trigger',
        label: 'Trigger',
        description: 'Starts the workflow when an event happens',
        category: 'Start',
        icon: icon(PlayIcon),
        color: '#16a34a',
        inputs: false,
        maxInstances: 1,
        minInstances: 1,
        deletable: false,
        duplicable: false,
        defaultData: { event: 'form-submitted' },
        fields: [
            {
                name: 'event',
                label: 'When',
                type: 'select',
                required: true,
                options: [
                    { label: 'A form is submitted', value: 'form-submitted' },
                    { label: 'A contact is created', value: 'contact-created' },
                    { label: 'A payment fails', value: 'payment-failed' },
                ],
            },
        ],
        summary: (node) =>
            ({ 'form-submitted': 'A form is submitted', 'contact-created': 'A contact is created', 'payment-failed': 'A payment fails' })[
                text(node.data?.event)
            ] ?? 'Choose an event',
    },
    {
        type: 'condition',
        label: 'Condition',
        description: 'Split the path with a yes or no check',
        category: 'Logic',
        icon: icon(BranchIcon),
        color: '#d97706',
        outputs: [
            { id: 'yes', label: 'Yes', color: '#16a34a' },
            { id: 'no', label: 'No', color: '#dc2626' },
        ],
        defaultData: { expression: '' },
        fields: [{ name: 'expression', label: 'Check', type: 'text', required: true, placeholder: 'plan is "Pro"' }],
        summary: (node) => text(node.data?.expression) || 'No check set yet',
    },
    {
        type: 'email',
        label: 'Send email',
        description: 'Email the contact',
        category: 'Actions',
        icon: icon(SendIcon),
        color: '#2563eb',
        keywords: ['mail', 'notify'],
        defaultData: { subject: '', body: '', cc: [] },
        fields: [
            { name: 'subject', label: 'Subject', type: 'text', required: true, maxLength: 120 },
            { name: 'body', label: 'Message', type: 'textarea', rows: 4 },
            {
                name: 'cc',
                label: 'Copy to',
                type: 'chips',
                placeholder: 'Type an address and press Enter',
                maxItems: 5,
                validate: (value) =>
                    Array.isArray(value) && value.some((entry) => typeof entry !== 'string' || !emailPattern.test(entry))
                        ? 'Every copy address must be a valid email'
                        : undefined,
            },
        ],
        summary: (node) => text(node.data?.subject) || 'No subject yet',
    },
    {
        type: 'update',
        label: 'Update record',
        description: 'Change a field on the contact',
        category: 'Actions',
        icon: icon(DatabaseIcon),
        color: '#7c3aed',
        defaultData: { field: '', value: '' },
        fields: [
            { name: 'field', label: 'Field', type: 'text', required: true },
            { name: 'value', label: 'New value', type: 'text' },
        ],
        summary: (node) => (text(node.data?.field) ? `Set ${text(node.data?.field)} to ${text(node.data?.value) || 'empty'}` : 'Choose a field'),
    },
    {
        type: 'delay',
        label: 'Wait',
        description: 'Pause before the next step',
        category: 'Logic',
        icon: icon(ClockIcon),
        color: '#0891b2',
        defaultData: { amount: 1, unit: 'days' },
        fields: [
            { name: 'amount', label: 'Wait for', type: 'number', min: 1, max: 365, required: true },
            {
                name: 'unit',
                label: 'Unit',
                type: 'select',
                options: [
                    { label: 'Minutes', value: 'minutes' },
                    { label: 'Hours', value: 'hours' },
                    { label: 'Days', value: 'days' },
                ],
            },
        ],
        summary: (node) => `Wait ${String(node.data?.amount ?? 1)} ${text(node.data?.unit) || 'days'}`,
    },
    {
        type: 'end',
        label: 'End',
        description: 'Finish the workflow',
        category: 'Start',
        icon: icon(FlagIcon),
        color: '#475569',
        outputs: [],
    },
];

export const workflowValue: FlowValue = {
    nodes: [
        { id: 'w-trigger', type: 'trigger', label: 'Form submitted', position: { x: 300, y: 0 }, data: { event: 'form-submitted' } },
        { id: 'w-check', type: 'condition', label: 'Is it a Pro plan?', position: { x: 300, y: 170 }, data: { expression: 'plan is "Pro"' } },
        {
            id: 'w-welcome',
            type: 'email',
            label: 'Welcome to Pro',
            position: { x: 20, y: 360 },
            data: { subject: 'Your Pro workspace is ready', body: '' },
        },
        { id: 'w-wait', type: 'delay', label: 'Wait 2 days', position: { x: 580, y: 360 }, data: { amount: 2, unit: 'days' } },
        {
            id: 'w-nudge',
            type: 'email',
            label: 'Upgrade reminder',
            position: { x: 580, y: 530 },
            data: { subject: 'Get more out of your trial', body: '' },
        },
        { id: 'w-end', type: 'end', label: 'Done', position: { x: 300, y: 720 } },
    ],
    edges: [
        { id: 'w-e1', source: 'w-trigger', target: 'w-check' },
        { id: 'w-e2', source: 'w-check', sourcePort: 'yes', target: 'w-welcome' },
        { id: 'w-e3', source: 'w-check', sourcePort: 'no', target: 'w-wait' },
        { id: 'w-e4', source: 'w-wait', target: 'w-nudge' },
        { id: 'w-e5', source: 'w-welcome', target: 'w-end' },
        { id: 'w-e6', source: 'w-nudge', target: 'w-end' },
    ],
};

interface ChatOption {
    id: string;
    label: string;
}

const optionPorts = (node: FlowNode): FlowPort[] => {
    const options = Array.isArray(node.data?.options) ? (node.data?.options as ChatOption[]) : [];
    const ports: FlowPort[] = options.map((option, index) => ({ id: option.id, label: option.label || `Option ${index + 1}` }));
    ports.push({ id: 'fallback', label: 'Anything else', color: '#94a3b8' });
    return ports;
};

const variablePattern = /^[a-z][a-z0-9_]*$/i;

export const chatbotNodeTypes: FlowNodeTypeDefinition[] = [
    {
        type: 'start',
        label: 'Start',
        description: 'Where every conversation begins',
        category: 'Conversation',
        icon: icon(PlayIcon),
        color: '#16a34a',
        inputs: false,
        maxInstances: 1,
        minInstances: 1,
        deletable: false,
        duplicable: false,
        defaultLabel: 'Conversation starts',
    },
    {
        type: 'message',
        label: 'Send message',
        description: 'Reply with text',
        category: 'Conversation',
        icon: icon(SendIcon),
        color: '#2563eb',
        keywords: ['text', 'reply', 'say'],
        defaultData: { text: '' },
        fields: [{ name: 'text', label: 'Message', type: 'textarea', rows: 4, required: true, placeholder: 'Hi! How can we help today?' }],
        summary: (node) => truncate(text(node.data?.text)) || 'Write a message',
    },
    {
        type: 'question',
        label: 'Ask a question',
        description: 'Wait for the visitor to reply',
        category: 'Conversation',
        icon: icon(QuestionCircle),
        color: '#0891b2',
        keywords: ['input', 'collect', 'email', 'phone'],
        defaultData: { prompt: '', variable: '', format: 'text' },
        fields: [
            { name: 'prompt', label: 'Question', type: 'textarea', rows: 3, required: true },
            { name: 'variable', label: 'Save answer as', type: 'text', required: true, placeholder: 'email', helperText: 'Letters, numbers and underscores' },
            {
                name: 'format',
                label: 'Expected answer',
                type: 'select',
                options: [
                    { label: 'Any text', value: 'text' },
                    { label: 'Email address', value: 'email' },
                    { label: 'Phone number', value: 'phone' },
                    { label: 'Number', value: 'number' },
                ],
            },
            {
                name: 'retryMessage',
                label: 'Message when the answer is not valid',
                type: 'text',
                visible: (data) => data.format !== 'text',
            },
        ],
        summary: (node) => truncate(text(node.data?.prompt)) || 'Write a question',
        validate: (node) => {
            const variable = text(node.data?.variable);
            return variable && !variablePattern.test(variable) ? ['Save answer as can only use letters, numbers and underscores'] : [];
        },
    },
    {
        type: 'options',
        label: 'Show options',
        description: 'Quick replies, each with its own path',
        category: 'Conversation',
        icon: icon(ListIcon),
        color: '#7c3aed',
        keywords: ['buttons', 'menu', 'choices'],
        defaultData: () => ({
            prompt: '',
            options: [
                { id: `opt-${Math.random().toString(36).slice(2, 8)}`, label: 'Yes' },
                { id: `opt-${Math.random().toString(36).slice(2, 8)}`, label: 'No' },
            ],
        }),
        outputs: optionPorts,
        fields: [
            { name: 'prompt', label: 'Question', type: 'textarea', rows: 2, required: true },
            {
                name: 'options',
                label: 'Options',
                type: 'list',
                itemLabel: 'Option',
                addLabel: 'Add option',
                minItems: 1,
                maxItems: 6,
                itemFields: [{ name: 'label', label: 'Button text', type: 'text', required: true, maxLength: 20 }],
            },
        ],
        summary: (node) => truncate(text(node.data?.prompt)) || 'Write a question',
    },
    {
        type: 'condition',
        label: 'Check a value',
        description: 'Branch on something the visitor said',
        category: 'Logic',
        icon: icon(BranchIcon),
        color: '#d97706',
        outputs: [
            { id: 'true', label: 'Matches', color: '#16a34a' },
            { id: 'false', label: 'Does not match', color: '#dc2626' },
        ],
        defaultData: { variable: '', operator: 'equals', compareTo: '' },
        fields: [
            { name: 'variable', label: 'Value', type: 'text', required: true, placeholder: 'plan' },
            {
                name: 'operator',
                label: 'Rule',
                type: 'select',
                options: [
                    { label: 'Is', value: 'equals' },
                    { label: 'Contains', value: 'contains' },
                    { label: 'Is set', value: 'exists' },
                ],
            },
            { name: 'compareTo', label: 'Compare with', type: 'text', visible: (data) => data.operator !== 'exists' },
        ],
        summary: (node) => {
            const variable = text(node.data?.variable);
            if (!variable) return 'Choose a value to check';
            if (node.data?.operator === 'exists') return `${variable} is set`;
            return `${variable} ${node.data?.operator === 'contains' ? 'contains' : 'is'} “${text(node.data?.compareTo)}”`;
        },
    },
    {
        type: 'http',
        label: 'Call an API',
        description: 'Send a request and branch on the result',
        category: 'Logic',
        icon: icon(WebsiteIcon),
        color: '#0f766e',
        keywords: ['webhook', 'request', 'integration'],
        outputs: [
            { id: 'success', label: 'Success', color: '#16a34a' },
            { id: 'failure', label: 'Failed', color: '#dc2626' },
        ],
        defaultData: { method: 'GET', url: '', saveAs: '' },
        fields: [
            {
                name: 'method',
                label: 'Method',
                type: 'select',
                options: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].map((method) => ({ label: method, value: method })),
            },
            { name: 'url', label: 'URL', type: 'text', required: true, placeholder: 'https://api.example.com/orders' },
            { name: 'body', label: 'Body', type: 'textarea', rows: 4, visible: (data) => data.method !== 'GET' && data.method !== 'DELETE' },
            { name: 'saveAs', label: 'Save response as', type: 'text' },
        ],
        summary: (node) => (text(node.data?.url) ? `${text(node.data?.method) || 'GET'} ${truncate(text(node.data?.url), 60)}` : 'Add a URL'),
        validate: (node) => {
            const url = text(node.data?.url);
            return url && !/^https?:\/\//.test(url) ? ['URL must start with http:// or https://'] : [];
        },
    },
    {
        type: 'variable',
        label: 'Set a value',
        description: 'Remember something for later steps',
        category: 'Logic',
        icon: icon(EditIcon),
        color: '#9333ea',
        defaultData: { variable: '', value: '' },
        fields: [
            { name: 'variable', label: 'Name', type: 'text', required: true },
            { name: 'value', label: 'Value', type: 'text' },
        ],
        summary: (node) => (text(node.data?.variable) ? `${text(node.data?.variable)} = ${text(node.data?.value) || 'empty'}` : 'Name the value'),
    },
    {
        type: 'delay',
        label: 'Typing pause',
        description: 'Show the typing indicator for a moment',
        category: 'Logic',
        icon: icon(ClockIcon),
        color: '#0891b2',
        defaultData: { seconds: 2 },
        fields: [{ name: 'seconds', label: 'Seconds', type: 'number', min: 1, max: 30 }],
        summary: (node) => `Pause for ${String(node.data?.seconds ?? 2)} seconds`,
    },
    {
        type: 'handoff',
        label: 'Hand over to an agent',
        description: 'Move the chat to a live agent',
        category: 'Live chat',
        icon: icon(UserGroupIcon),
        color: '#db2777',
        keywords: ['human', 'support', 'live'],
        outputs: [
            { id: 'assigned', label: 'Agent joined', color: '#16a34a' },
            { id: 'unavailable', label: 'Nobody available', color: '#d97706' },
        ],
        defaultData: { team: 'support', waitMessage: 'Connecting you with our team…' },
        fields: [
            {
                name: 'team',
                label: 'Team',
                type: 'select',
                options: [
                    { label: 'Support', value: 'support' },
                    { label: 'Sales', value: 'sales' },
                    { label: 'Billing', value: 'billing' },
                ],
            },
            { name: 'waitMessage', label: 'Message while waiting', type: 'text' },
            { name: 'notify', label: 'Email the team when nobody is online', type: 'switch' },
        ],
        summary: (node) => `Route to ${text(node.data?.team) || 'support'}`,
    },
    {
        type: 'stop',
        label: 'End conversation',
        description: 'Close the chat',
        category: 'Conversation',
        icon: icon(StopIcon),
        color: '#475569',
        outputs: [],
        defaultData: { message: '' },
        fields: [{ name: 'message', label: 'Goodbye message', type: 'text' }],
        summary: (node) => text(node.data?.message) || 'Conversation ends',
    },
];

export const chatbotValue: FlowValue = {
    nodes: [
        { id: 'c-start', type: 'start', label: 'Conversation starts' },
        {
            id: 'c-hello',
            type: 'message',
            label: 'Greeting',
            data: { text: 'Hi there 👋 I can help you track an order or answer billing questions.' },
        },
        {
            id: 'c-menu',
            type: 'options',
            label: 'Main menu',
            data: {
                prompt: 'What would you like to do?',
                options: [
                    { id: 'opt-track', label: 'Track order' },
                    { id: 'opt-billing', label: 'Billing' },
                ],
            },
        },
        {
            id: 'c-order',
            type: 'question',
            label: 'Ask order number',
            data: { prompt: 'Please share your order number.', variable: 'order_id', format: 'number', retryMessage: 'Order numbers only contain digits.' },
        },
        { id: 'c-lookup', type: 'http', label: 'Look up order', data: { method: 'GET', url: 'https://api.example.com/orders/{{order_id}}', saveAs: 'order' } },
        { id: 'c-status', type: 'message', label: 'Share status', data: { text: 'Your order is {{order.status}} and should arrive {{order.eta}}.' } },
        { id: 'c-sorry', type: 'message', label: 'Order not found', data: { text: 'I could not find that order. Let me get someone to help.' } },
        { id: 'c-agent', type: 'handoff', label: 'Billing team', data: { team: 'billing', waitMessage: 'Connecting you with billing…' } },
        { id: 'c-bye', type: 'stop', label: 'Wrap up', data: { message: 'Thanks for chatting with us!' } },
    ],
    edges: [
        { id: 'c-e1', source: 'c-start', target: 'c-hello' },
        { id: 'c-e2', source: 'c-hello', target: 'c-menu' },
        { id: 'c-e3', source: 'c-menu', sourcePort: 'opt-track', target: 'c-order' },
        { id: 'c-e4', source: 'c-menu', sourcePort: 'opt-billing', target: 'c-agent' },
        { id: 'c-e5', source: 'c-order', target: 'c-lookup' },
        { id: 'c-e6', source: 'c-lookup', sourcePort: 'success', target: 'c-status' },
        { id: 'c-e7', source: 'c-lookup', sourcePort: 'failure', target: 'c-sorry' },
        { id: 'c-e8', source: 'c-status', target: 'c-bye' },
    ],
};

export const chatbotReplayPath = ['c-start', 'c-hello', 'c-menu', 'c-order', 'c-lookup', 'c-status', 'c-bye'];

export const approvalNodeTypes: FlowNodeTypeDefinition[] = [
    {
        type: 'request',
        label: 'Request submitted',
        description: 'Someone submits a request',
        category: 'Stages',
        icon: icon(FileTextIcon),
        color: '#2563eb',
        inputs: false,
        maxInstances: 1,
        minInstances: 1,
        deletable: false,
    },
    {
        type: 'review',
        label: 'Review',
        description: 'A person approves or rejects',
        category: 'Stages',
        icon: icon(UserIcon),
        color: '#d97706',
        outputs: [
            { id: 'approved', label: 'Approved', color: '#16a34a' },
            { id: 'rejected', label: 'Rejected', color: '#dc2626' },
        ],
        defaultData: { reviewer: 'manager', dueInDays: 2 },
        fields: [
            {
                name: 'reviewer',
                label: 'Reviewer',
                type: 'select',
                required: true,
                options: [
                    { label: 'Line manager', value: 'manager' },
                    { label: 'Finance', value: 'finance' },
                    { label: 'Legal', value: 'legal' },
                ],
            },
            { name: 'dueInDays', label: 'Due within (days)', type: 'number', min: 1, max: 30 },
        ],
        summary: (node) => `${({ manager: 'Line manager', finance: 'Finance', legal: 'Legal' } as Record<string, string>)[text(node.data?.reviewer)] ?? 'Reviewer'} · ${String(node.data?.dueInDays ?? 2)} days`,
    },
    {
        type: 'notify',
        label: 'Notify',
        description: 'Let people know what happened',
        category: 'Stages',
        icon: icon(SendIcon),
        color: '#0891b2',
        defaultData: { audience: 'requester' },
        fields: [
            {
                name: 'audience',
                label: 'Notify',
                type: 'select',
                options: [
                    { label: 'Requester', value: 'requester' },
                    { label: 'Team channel', value: 'channel' },
                ],
            },
        ],
        summary: (node) => (node.data?.audience === 'channel' ? 'Post in the team channel' : 'Email the requester'),
    },
    {
        type: 'complete',
        label: 'Complete',
        description: 'Close the request',
        category: 'Stages',
        icon: icon(CheckCircleIcon),
        color: '#16a34a',
        outputs: [],
    },
];

export const approvalValue: FlowValue = {
    nodes: [
        { id: 'a-request', type: 'request', label: 'Expense submitted' },
        { id: 'a-manager', type: 'review', label: 'Manager review', data: { reviewer: 'manager', dueInDays: 2 } },
        { id: 'a-finance', type: 'review', label: 'Finance review', data: { reviewer: 'finance', dueInDays: 3 } },
        { id: 'a-paid', type: 'notify', label: 'Tell requester', data: { audience: 'requester' } },
        { id: 'a-declined', type: 'notify', label: 'Explain rejection', data: { audience: 'requester' } },
        { id: 'a-done', type: 'complete', label: 'Closed' },
    ],
    edges: [
        { id: 'a-e1', source: 'a-request', target: 'a-manager' },
        { id: 'a-e2', source: 'a-manager', sourcePort: 'approved', target: 'a-finance' },
        { id: 'a-e3', source: 'a-manager', sourcePort: 'rejected', target: 'a-declined' },
        { id: 'a-e4', source: 'a-finance', sourcePort: 'approved', target: 'a-paid' },
        { id: 'a-e5', source: 'a-paid', target: 'a-done' },
    ],
};

export const journeyValue: FlowValue = {
    nodes: [
        { id: 'j-trigger', type: 'trigger', label: 'Contact created', data: { event: 'contact-created' } },
        { id: 'j-welcome', type: 'email', label: 'Welcome email', data: { subject: 'Welcome aboard' } },
        { id: 'j-wait', type: 'delay', label: 'Wait 3 days', data: { amount: 3, unit: 'days' } },
        { id: 'j-check', type: 'condition', label: 'Opened the email?', data: { expression: 'welcome email opened' } },
        { id: 'j-tips', type: 'email', label: 'Getting started tips', data: { subject: 'Three things to try first' } },
        { id: 'j-tag', type: 'update', label: 'Mark as cold', data: { field: 'stage', value: 'cold' } },
    ],
    edges: [
        { id: 'j-e1', source: 'j-trigger', target: 'j-welcome' },
        { id: 'j-e2', source: 'j-welcome', target: 'j-wait' },
        { id: 'j-e3', source: 'j-wait', target: 'j-check' },
        { id: 'j-e4', source: 'j-check', sourcePort: 'yes', target: 'j-tips' },
        { id: 'j-e5', source: 'j-check', sourcePort: 'no', target: 'j-tag' },
    ],
};

export const edgeStyleValue: FlowValue = {
    nodes: [
        { id: 's-trigger', type: 'trigger', label: 'Payment failed', position: { x: 0, y: 120 }, data: { event: 'payment-failed' } },
        { id: 's-check', type: 'condition', label: 'Card expired?', position: { x: 330, y: 120 }, data: { expression: 'card is expired' } },
        { id: 's-update', type: 'email', label: 'Ask for a new card', position: { x: 660, y: 0 }, data: { subject: 'Update your card' } },
        { id: 's-retry', type: 'delay', label: 'Retry tomorrow', position: { x: 660, y: 260 }, data: { amount: 1, unit: 'days' } },
    ],
    edges: [
        { id: 's-e1', source: 's-trigger', target: 's-check', label: 'always' },
        { id: 's-e2', source: 's-check', sourcePort: 'yes', target: 's-update', animated: true },
        { id: 's-e3', source: 's-check', sourcePort: 'no', target: 's-retry', dashed: true, color: '#d97706' },
    ],
};

export const priorityColors: Record<string, string> = {
    low: '#64748b',
    normal: '#2563eb',
    high: '#dc2626',
};

export const ticketNodeTypes: FlowNodeTypeDefinition[] = [
    {
        type: 'intake',
        label: 'New ticket',
        description: 'A ticket arrives',
        category: 'Routing',
        icon: icon(FileTextIcon),
        color: '#2563eb',
        inputs: false,
        maxInstances: 1,
        minInstances: 1,
        deletable: false,
        className: 'story-flow-intake',
    },
    {
        type: 'queue',
        label: 'Queue',
        description: 'Assign to a team queue with an SLA',
        category: 'Routing',
        icon: icon(UserGroupIcon),
        color: '#7c3aed',
        defaultData: { team: 'Tier 1', sla: 4, priority: 'normal', load: 40 },
        fields: [
            { name: 'team', label: 'Team', type: 'text', required: true },
            { name: 'sla', label: 'First reply within (hours)', type: 'number', min: 1, max: 72 },
            {
                name: 'priority',
                label: 'Priority',
                type: 'select',
                options: [
                    { label: 'Low', value: 'low' },
                    { label: 'Normal', value: 'normal' },
                    { label: 'High', value: 'high' },
                ],
            },
            { name: 'load', label: 'Current load (%)', type: 'number', min: 0, max: 100 },
        ],
    },
    {
        type: 'resolve',
        label: 'Resolved',
        description: 'The ticket is closed',
        category: 'Routing',
        icon: icon(CheckCircleIcon),
        color: '#16a34a',
        outputs: [],
    },
];

export const ticketValue: FlowValue = {
    nodes: [
        { id: 't-intake', type: 'intake', label: 'Ticket received' },
        { id: 't-tier1', type: 'queue', label: 'Tier 1 support', data: { team: 'Tier 1', sla: 4, priority: 'normal', load: 62 } },
        { id: 't-tier2', type: 'queue', label: 'Escalations', data: { team: 'Tier 2', sla: 2, priority: 'high', load: 88 } },
        { id: 't-done', type: 'resolve', label: 'Resolved' },
    ],
    edges: [
        { id: 't-e1', source: 't-intake', target: 't-tier1' },
        { id: 't-e2', source: 't-tier1', target: 't-tier2' },
        { id: 't-e3', source: 't-tier2', target: 't-done' },
    ],
};
