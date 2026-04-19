import React from 'react';

interface AdminPageHeaderProps {
  title: string;
  description: string;
  actions?: React.ReactNode;
}

export const AdminPageHeader: React.FC<AdminPageHeaderProps> = ({ title, description, actions }) => (
  <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
    <div>
      <h1 className="text-3xl font-bold text-text-primary">{title}</h1>
      <p className="text-text-secondary mt-1">{description}</p>
    </div>
    {actions ? <div className="flex gap-3">{actions}</div> : null}
  </div>
);
