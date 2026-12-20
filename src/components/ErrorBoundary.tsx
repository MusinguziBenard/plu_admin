// src/components/ErrorBoundary.tsx — a render crash shows a message instead of a blank white page
import { Component, type ReactNode } from 'react';

export default class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  componentDidCatch(error: Error) { console.error('Page crashed:', error); }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div style={{ padding: 32, textAlign: 'center' }}>
        <h3 style={{ color: '#a8071a' }}>This page hit an error</h3>
        <p style={{ color: '#666' }}>{this.state.error.message}</p>
        <button onClick={() => this.setState({ error: null })} style={{ padding: '8px 16px', cursor: 'pointer' }}>
          Try again
        </button>
      </div>
    );
  }
}
