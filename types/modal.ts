import { ReactNode } from 'react';

export interface Modal {
  id: string;
  component: ReactNode;
  onClose?: () => void;
  closable?: boolean; // Whether the modal can be closed by clicking outside or pressing escape
}

export interface ModalContextType {
  modals: Modal[];
  openModal: (component: ReactNode, options?: Omit<Modal, 'id' | 'component'>) => string;
  closeModal: (id: string) => void;
  closeAllModals: () => void;
  getTopModal: () => Modal | null;
}
