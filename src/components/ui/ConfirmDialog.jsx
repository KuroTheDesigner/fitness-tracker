import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/utils';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';

const ConfirmDialogInner = ({
    onClose,
    onConfirm,
    title,
    description,
    confirmLabel,
    cancelLabel,
    variant,
    children
}) => {
    const [closing, setClosing] = useState(false);
    const timer = useRef(0);

    useEffect(() => () => clearTimeout(timer.current), []);

    const dismiss = useCallback(() => {
        if (closing) return;
        setClosing(true);
        timer.current = setTimeout(() => onClose(), 155);
    }, [closing, onClose]);

    const isDestructive = variant === 'danger';

    return (
        <div
            className={cn(
                'fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-6 modal-backdrop',
                closing && 'is-closing'
            )}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            onClick={dismiss}
        >
            <Card
                className="w-full max-w-sm modal-card p-6 bg-[#101514] border-[#26312e] shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-start gap-4 mb-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${isDestructive ? 'bg-destructive/15' : 'bg-primary/15'
                        }`}>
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
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground -mt-1"
                        aria-label="Close"
                        onClick={dismiss}
                    >
                        <X size={16} />
                    </Button>
                </div>

                {/* Custom Content */}
                {children && (
                    <div className="mb-6">
                        {children}
                    </div>
                )}

                {/* Actions */}
                <div className="flex gap-3">
                    <Button
                        variant="outline"
                        className="flex-1"
                        onClick={dismiss}
                    >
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
            </Card>
        </div>
    );
};

const ConfirmDialog = ({
    isOpen: open,
    title = 'Are you sure?',
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    variant = 'default',
    ...rest
}) => {
    if (!open) return null;
    return createPortal(
        <ConfirmDialogInner
            title={title}
            confirmLabel={confirmLabel}
            cancelLabel={cancelLabel}
            variant={variant}
            {...rest}
        />,
        document.body
    );
};

export default ConfirmDialog;
