import React, { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';

// A centred dialog that plays its exit animation before closing. children gets the dismiss function.
export function Modal({ label, onClose, className, children }) {
    const [closing, setClosing] = useState(false);
    const dismiss = useCallback(() => setClosing(true), []);

    useEffect(() => {
        if (!closing) return;
        const timer = setTimeout(onClose, 200);
        return () => clearTimeout(timer);
    }, [closing, onClose]);

    return createPortal(
        <div
            className={cn(
                'fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-6 modal-backdrop',
                closing && 'is-closing'
            )}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            onClick={dismiss}
        >
            <div
                className={cn('w-full max-w-sm modal-card rounded-[20px] p-6 bg-[#101514] border border-[#26312e] shadow-2xl', className)}
                onClick={(e) => e.stopPropagation()}
            >
                {children(dismiss)}
            </div>
        </div>,
        document.body
    );
}

export function CloseButton({ onClick }) {
    return (
        <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 shrink-0 text-muted-foreground -mt-1 -mr-2"
            aria-label="Close"
            onClick={onClick}
        >
            <X size={18} />
        </Button>
    );
}

const ConfirmDialog = ({
    isOpen: open,
    onClose,
    onConfirm,
    title = 'Are you sure?',
    description,
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    variant = 'default',
    children
}) => {
    if (!open) return null;
    const isDestructive = variant === 'danger';
    return (
        <Modal label={title} onClose={onClose}>
            {(dismiss) => (
                <>
                    <div className="flex items-start gap-4 mb-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${isDestructive ? 'bg-destructive/15' : 'bg-primary/15'}`}>
                            {isDestructive ? (
                                <AlertTriangle size={20} className="text-destructive" />
                            ) : (
                                <CheckCircle2 size={20} className="text-primary" />
                            )}
                        </div>
                        <div className="flex-1">
                            <h3 className="text-lg font-display mb-1">{title}</h3>
                            {description && (
                                <p className="text-sm text-muted-foreground">{description}</p>
                            )}
                        </div>
                        <CloseButton onClick={dismiss} />
                    </div>

                    {children && <div className="mb-6">{children}</div>}

                    <div className="flex gap-3">
                        <Button variant="outline" className="flex-1" onClick={dismiss}>
                            {cancelLabel}
                        </Button>
                        <Button
                            variant={isDestructive ? 'destructive' : 'default'}
                            className="flex-1"
                            onClick={onConfirm}
                        >
                            {confirmLabel}
                        </Button>
                    </div>
                </>
            )}
        </Modal>
    );
};

export default ConfirmDialog;
