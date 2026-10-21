import { Component, type ReactNode } from 'react';
import { View } from 'react-native';

import { FallbackNotice } from '@/components/fallback-notice';

type AppErrorBoundaryProps = {
  children: ReactNode;
};

type AppErrorBoundaryState = {
  error: Error | null;
};

export class AppErrorBoundary extends Component<AppErrorBoundaryProps, AppErrorBoundaryState> {
  state: AppErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): AppErrorBoundaryState {
    return { error };
  }

  private reset = () => {
    this.setState({ error: null });
  };

  render() {
    if (this.state.error) {
      return (
        <View className="flex-1 items-center justify-center bg-canvas px-6 dark:bg-canvas-dark">
          <FallbackNotice
            title="This screen hit a snag"
            message="Wayfare could not draw this view."
            detail={this.state.error.message.slice(0, 280)}
            onRetry={this.reset}
          />
        </View>
      );
    }

    return this.props.children;
  }
}
