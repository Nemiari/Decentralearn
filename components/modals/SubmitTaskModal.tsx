import { useState } from "react";
import { useTasks } from "../providers/data";

export default function SubmitTaskModal({ taskId }: { taskId: string }) {
	const [proof, setProof] = useState<string>("");
	const { submitTask } = useTasks();

	const handleSubmit = () => {
		// Here you would typically call a function to submit the proof
		console.log("Submitting proof:", proof);
		submitTask(taskId, proof);
		// Close the modal after submission (implementation depends on your modal system)
	};

	return (
		<div className="mt-4">
			<textarea className="w-full p-2 framed"
				placeholder="Describe your work or provide a link to your submission"
				onChange={(e) => setProof(e.target.value)}
				value={proof}
			/>
			<button onClick={handleSubmit} className="accent-positive mt-2">
				Submit Proof
			</button>
		</div>
	);
}