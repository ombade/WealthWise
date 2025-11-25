import React from 'react';
import { classNames } from '../../utils/classNames.ts';

interface CardProps {
    children: React.ReactNode;
    className?: string;
    title?: string;
}

export const Card: React.FC<CardProps> = ({ children, className, title }) => {
    return (
        <div className={classNames('bg-white rounded-lg shadow-sm p-6', className)}>
            {title && (
                <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
            )}
            {children}
        </div>
    );
};
