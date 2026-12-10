import { bundleReportDataElementId, type BundleReportData } from './report-types';

const escapeHtml = (value: string): string =>
    value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const escapeJson = (value: string): string =>
    value.replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

const escapeInlineScript = (value: string): string => value.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');

const escapeInlineStyle = (value: string): string => value.replace(/<\/(style)/gi, '<\\/$1');

export interface ReportAppAssets {
    script: string;
    style: string;
}

export const renderReportHtml = (data: BundleReportData, assets: ReportAppAssets): string => {
    const bodyClass = data.theme === 'dark' ? ' class="mode-dark"' : '';
    return [
        '<!DOCTYPE html>',
        `<html lang="${escapeHtml(data.locale)}">`,
        '<head>',
        '<meta charset="utf-8">',
        '<meta name="viewport" content="width=device-width, initial-scale=1">',
        '<meta name="color-scheme" content="light dark">',
        `<title>${escapeHtml(data.title)}</title>`,
        `<style>${escapeInlineStyle(assets.style)}</style>`,
        '</head>',
        `<body${bodyClass}>`,
        '<div id="root"></div>',
        `<script type="application/json" id="${bundleReportDataElementId}">${escapeJson(JSON.stringify(data))}</script>`,
        `<script>${escapeInlineScript(assets.script)}</script>`,
        '</body>',
        '</html>',
        '',
    ].join('\n');
};
