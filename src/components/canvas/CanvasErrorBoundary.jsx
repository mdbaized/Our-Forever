import { Component } from 'react';

/**
 * Fallback boundary for devices or contexts where WebGL fails to initialize.
 */
export class CanvasErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    // Error is intentionally handled via the atmospheric fallback surface.
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="absolute inset-0 marble-backdrop"
          aria-hidden="true"
        />
      );
    }

    return this.props.children;
  }
}
