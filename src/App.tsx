import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Shell } from './components/Shell';
import { ChemCanvas } from './scene/ChemCanvas';

class SceneErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; message: string }
> {
  state = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('CHEMVERSE 3D ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full flex items-center justify-center p-6 text-center bg-[#07090d]">
          <div className="max-w-md space-y-2 p-5 rounded border border-[#f43f5e]/40 bg-[#10151e]">
            <h2 className="font-display text-base font-semibold text-[#eef0f4]">3D Viewport Recovery</h2>
            <p className="text-xs text-[#a8b4c7]">{this.state.message || 'WebGL context encountered an error.'}</p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="px-3 py-1.5 rounded border border-[#38bdf8]/50 bg-[#38bdf8]/15 text-xs text-[#7dd3fc]"
            >
              Retry Renderer
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <Shell>
      <SceneErrorBoundary>
        <ChemCanvas />
      </SceneErrorBoundary>
    </Shell>
  );
}
