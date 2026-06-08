"use client";
import React from "react";

interface Props {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("[ErrorBoundary]", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <div className="min-h-screen flex items-center justify-center bg-white px-4">
            <div className="text-center max-w-sm">
              <p className="text-4xl mb-4">⚠️</p>
              <h2 className="text-lg font-semibold text-gray-900 mb-2">
                Qualcosa è andato storto
              </h2>
              <p className="text-sm text-gray-500 mb-6">{this.state.message}</p>
              <button
                onClick={() => this.setState({ hasError: false, message: "" })}
                className="bg-[#4F7942] text-white px-5 py-2 rounded-xl text-sm font-medium hover:bg-[#3d5e33] transition-colors"
              >
                Riprova
              </button>
            </div>
          </div>
        )
      );
    }
    return this.props.children;
  }
}
