import React from 'react';
import { RefreshCw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#080810] px-6 text-white">
          <div className="aurora-hairline w-full max-w-md rounded-2xl bg-[#11111F] p-8 text-center">
            <p className="font-mono text-xs tracking-[0.16em] text-[#F02A9B] uppercase">
              Runtime Notice
            </p>
            <h1 className="mt-3 font-display text-2xl font-bold text-white">
              Something went wrong.
            </h1>
            <p className="mt-3 text-sm text-[#B8B8C8]">
              Reload the page to restore the experience.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#12DDF5] via-[#2878FF] to-[#762BEE] px-5 py-2.5 text-xs font-semibold tracking-[0.12em] text-white uppercase transition-opacity hover:opacity-90"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Reload</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
