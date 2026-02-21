import React from 'react';
import { cn } from '@/lib/utils';

export const Dialog = ({ open, onOpenChange, children }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => onOpenChange(false)}>
       <div onClick={(e) => e.stopPropagation()} className="relative w-full max-w-lg">
          {children}
       </div>
    </div>
  );
};

export const DialogContent = ({ children, className }) => {
  return (
    <div className={cn(
      "bg-white rounded-lg shadow-lg w-full p-6",
      className
    )}>
      {children}
    </div>
  );
};

export const DialogHeader = ({ children, className }) => {
  return (
    <div className={cn("flex flex-col space-y-1.5 text-center sm:text-left", className)}>
      {children}
    </div>
  );
};

export const DialogTitle = ({ children, className }) => {
  return (
    <h2 className={cn("text-lg font-semibold leading-none tracking-tight", className)}>
      {children}
    </h2>
  );
};
