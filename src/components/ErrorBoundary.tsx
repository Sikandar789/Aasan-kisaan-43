import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Aasan Kisaan error boundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#F7F8F2] text-[#202B23]">
          <div className="max-w-md w-full bg-white border border-[#DCE2D3] rounded-2xl p-6 space-y-3 text-center">
            <h1 className="text-xl font-bold text-[#176B3A]">Aasan Kisaan — آسان کسان</h1>
            <p className="text-sm text-[#526157]">
              Something went wrong while displaying this view. Please reload the app.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-[42px] px-5 py-2 rounded-xl bg-[#176B3A] text-white text-sm font-semibold"
            >
              Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
