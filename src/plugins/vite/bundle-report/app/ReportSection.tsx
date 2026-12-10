import React from 'react';

interface ReportSectionProps {
    title: string;
    description?: React.ReactNode;
    actions?: React.ReactNode;
    children: React.ReactNode;
}

export const ReportSection: React.FC<ReportSectionProps> = ({ title, description, actions, children }) => (
    <section className="eui-bundle-report-section">
        <div className="eui-bundle-report-section-header">
            <div>
                <h2 className="eui-bundle-report-section-title">{title}</h2>
                {description && <p className="eui-bundle-report-section-description">{description}</p>}
            </div>
            {actions && <div className="eui-bundle-report-section-actions">{actions}</div>}
        </div>
        <div className="eui-bundle-report-section-body">{children}</div>
    </section>
);
