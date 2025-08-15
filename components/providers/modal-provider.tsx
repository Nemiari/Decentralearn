"use client"
import { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import { Modal, ModalContextType } from '@/types/modal';

const ModalContext = createContext<ModalContextType | undefined>(undefined);

export function ModalProvider({ children }: { children: ReactNode }) {
  const [modals, setModals] = useState<Modal[]>([]);

  const openModal = useCallback((component: ReactNode, options?: { onClose?: () => void; closable?: boolean }) => {
    const id = Math.random().toString(36).substr(2, 9);
    const newModal: Modal = {
      id,
      component,
      onClose: options?.onClose,
      closable: options?.closable ?? true,
    };
    
    setModals(prev => [...prev, newModal]);
    return id;
  }, []);

  const closeModal = useCallback((id: string) => {
    setModals(prev => {
      const modalToClose = prev.find(modal => modal.id === id);
      if (modalToClose?.onClose) {
        modalToClose.onClose();
      }
      return prev.filter(modal => modal.id !== id);
    });
  }, []);

  const closeAllModals = useCallback(() => {
    setModals(prev => {
      // Call onClose for all modals that have it
      prev.forEach(modal => {
        if (modal.onClose) {
          modal.onClose();
        }
      });
      return [];
    });
  }, []);

  const getTopModal = useCallback(() => {
    return modals.length > 0 ? modals[modals.length - 1] : null;
  }, [modals]);

  const value: ModalContextType = {
    modals,
    openModal,
    closeModal,
    closeAllModals,
    getTopModal,
  };

  return (
    <ModalContext.Provider value={value}>
      {children}
    </ModalContext.Provider>
  );
}

export function useModal() {
  const context = useContext(ModalContext);
  if (context === undefined) {
    throw new Error('useModal must be used within a ModalProvider');
  }
  return context;
}
