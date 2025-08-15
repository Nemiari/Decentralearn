"use client"
import { useModal } from '@/components/providers/data';
import { ReactNode } from 'react';

interface BaseModalProps {
	title?: string;
	subtitle?: string;
	actionButtons?: ReactNode[];
	modalId?: string; // Pass the modal ID so we can close the correct one
}

export default function BaseModal({ ...props }: BaseModalProps) {
	const { closeModal, getTopModal } = useModal();
	
	props.actionButtons = props.actionButtons || [
		(<button>Close</button>)
	];

	const handleClose = () => {
		// Close specific modal if ID provided, otherwise close top modal
		if (props.modalId) closeModal(props.modalId);
		else {
			const topModal = getTopModal();
			if (topModal) closeModal(topModal.id);
		}
	};

	return (
		<div className="pixel-card bg-white w-full max-w-lg border-4 border-black">
			<div className="flex justify-between items-center mb-4 gap-4">
				<div>
					<h2 className="pixel-text text-lg mb-0">{props.title}</h2>
					<h6 className='text-foreground-faded mt-0'>{props.subtitle}</h6>
				</div>
				<button onClick={handleClose} className="destructive" >
					<span className="pixel-text">✕</span>
				</button>
			</div>

			<div className="flex gap-3 justify-end">
				{props.actionButtons}
			</div>
		</div>
	);
}
