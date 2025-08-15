// Complete react-dom polyfill for React 19 compatibility
// This provides findDOMNode and other deprecated APIs that some libraries still rely on

// First, export everything from the real react-dom (except default)
export * from 'react-dom';

// Import the original ReactDOM
import ReactDOMOriginal from 'react-dom';

/**
 * findDOMNode polyfill for React 19
 * This function attempts to find the DOM node associated with a React component
 * Note: This is a best-effort polyfill and may not work in all cases
 */
export function findDOMNode(componentOrElement) {
  // If it's already a DOM node, return it
  if (componentOrElement && componentOrElement.nodeType) {
    return componentOrElement;
  }

  // If it's null or undefined, return null
  if (!componentOrElement) {
    return null;
  }

  // For modern React components with refs, try to access the DOM node
  if (componentOrElement._owner && componentOrElement._owner.stateNode) {
    return componentOrElement._owner.stateNode;
  }

  // Try accessing through React internals (this may not work in all versions)
  if (componentOrElement._reactInternalFiber) {
    return componentOrElement._reactInternalFiber.stateNode;
  }

  if (componentOrElement._reactInternalInstance) {
    return componentOrElement._reactInternalInstance._renderedComponent.getHostNode();
  }

  // Last resort: try to find any DOM element in the component's children
  if (componentOrElement.props && componentOrElement.props.children) {
    const children = componentOrElement.props.children;
    if (children && children.ref && children.ref.current) {
      return children.ref.current;
    }
  }

  // If all else fails, warn and return null
  console.warn(
    'findDOMNode is deprecated and has been removed in React 19. ' +
    'This polyfill provides limited compatibility but may not work correctly. ' +
    'Consider refactoring to use refs instead.'
  );
  
  return null;
}

// Create a new default export that includes our polyfilled findDOMNode
const ReactDOMWithPolyfill = {
  ...ReactDOMOriginal,
  findDOMNode
};

export default ReactDOMWithPolyfill;
