# FindDOMNode Compatibility Fix for React 19

This project includes a fix for the `findDOMNode` compatibility issue when using Semantic UI React with React 19.

## Problem

React 19 completely removed the deprecated `findDOMNode` function, but some libraries like Semantic UI React (via `@fluentui/react-component-ref`) still depend on it, causing import errors:

```
⚠ Attempted import error: 'findDOMNode' is not exported from 'react-dom'
```

## Solution

This fix includes:

1. **React-DOM Polyfill** (`./react-dom-polyfill.js`):
   - Provides a `findDOMNode` polyfill that works with React 19
   - Exports all react-dom functionality with the added polyfill

2. **Webpack Module Replacement** (`./RefFindNode-replacement.js`):
   - Completely replaces the problematic `@fluentui/react-component-ref/RefFindNode.js` module
   - Uses a self-contained findDOMNode implementation

3. **Next.js Configuration** (`@/next.config.mjs`):
   - Uses `webpack.NormalModuleReplacementPlugin` to replace the problematic module
   - Provides aliases for react-dom imports

4. **Automatic Patching** (`./fix-finddomnode.sh`):
   - Script that patches node_modules files after installation
   - Runs automatically via `postinstall` script

## Files Modified

- `./react-dom-polyfill.js` - React-DOM polyfill with findDOMNode
- `./RefFindNode-replacement.js` - Replacement module for @fluentui/react-component-ref
- `./fix-finddomnode.sh` - Automatic patching script
- `@/next.config.mjs` - Webpack configuration for module replacement
- `@/package.json` - Added postinstall script

## Usage

The fix is applied automatically when you run:

```bash
yarn install  # or npm install
yarn dev      # or npm run dev
```