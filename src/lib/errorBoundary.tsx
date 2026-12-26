import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught application error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#07111F] px-4 text-[#F1F5F9]">
          <div className="max-w-md w-full rounded-2xl border border-rose-400/30 bg-[#0D1B2E] p-6 text-center space-y-4">
            <AlertTriangle className="h-9 w-9 text-rose-300 mx-auto" />
            <h1 className="text-xl font-semibold text-white">Something went wrong</h1>
            <p className="text-xs text-slate-300 leading-relaxed break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#14B8A6] px-4 py-2 text-sm font-semibold text-[#07111F] hover:bg-[#2DD4BF] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              Reload TRAVELVERSE
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
