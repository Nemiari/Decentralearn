interface ConditionalProps {
	if?: boolean | (() => boolean);
	children: React.ReactNode;
}

/** Renders children if the condition is true */
export default function Conditional({ if: condition, children }: ConditionalProps) {
  return (typeof condition === "function" ? condition() : condition) ? children : null;
}
