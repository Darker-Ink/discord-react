import { Component, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;

  /** Shown instead when something in it breaks. */
  fallback: ReactNode;
}

/** Keeps a mistake in one part from taking the whole app with it. Only classes can do this in React. */
export class ErrorBoundary extends Component<ErrorBoundaryProps, { hasFailed: boolean }> {
  static getDerivedStateFromError() {
    return { hasFailed: true };
  }

  override state = { hasFailed: false };

  override render() {
    return this.state.hasFailed ? this.props.fallback : this.props.children;
  }
}
