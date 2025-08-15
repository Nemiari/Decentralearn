"use client"
import { useEffect } from 'react';
import { useModal } from '@/components/providers/modal-provider';

export function ModalManager() {
  const { modals, closeModal, getTopModal } = useModal();

  // Handle escape key to close top modal
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        const topModal = getTopModal();
        if (topModal && topModal.closable) {
          closeModal(topModal.id);
        }
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [closeModal, getTopModal]);

  if (modals.length === 0) {
    return null;
  }

  return (
    <div className="fixed pointer-events-none">
      {modals.map((modal, index) => {
        const zIndex = 1000 + index; // Each modal gets higher z-index
        const isTopModal = index === modals.length - 1;
        
        return (
          <div
            key={modal.id}
            className="modal-overlay backdrop-blur-sm pointer-events-none"
            style={{ zIndex }}
            onClick={(e) => {
              // Only close if clicking the overlay (not the modal content) and it's closable
              if (e.target === e.currentTarget && modal.closable && isTopModal) {
                closeModal(modal.id);
              }
            }}
          >
            <div 
              className="raised card modal-content"
              onClick={(e) => e.stopPropagation()} // Prevent closing when clicking modal content
            >
              {modal.component}
            </div>
          </div>
        );
      })}
    </div>
  );
}
