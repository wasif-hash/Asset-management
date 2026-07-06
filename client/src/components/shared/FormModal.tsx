import type { ReactNode } from 'react';
import { Dialog } from '@/components/ui/dialog';

interface FormModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

export function FormModal({ open, onClose, title, children }: FormModalProps) {
  return (
    <Dialog open={open} onClose={onClose} title={title}>
      {children}
    </Dialog>
  );
}
