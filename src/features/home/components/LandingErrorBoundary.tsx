"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";
import { LandingErrorFallback } from "@/features/home/components/LandingFallback";

interface LandingErrorBoundaryProps {
  children: ReactNode;
}

interface LandingErrorBoundaryState {
  hasError: boolean;
}

export class LandingErrorBoundary extends Component<
  LandingErrorBoundaryProps,
  LandingErrorBoundaryState
> {
  state: LandingErrorBoundaryState = {
    hasError: false,
  };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Landing render failed", error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return <LandingErrorFallback onRetry={this.handleRetry} />;
    }

    return this.props.children;
  }
}
