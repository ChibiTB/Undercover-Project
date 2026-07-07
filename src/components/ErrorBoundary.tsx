import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

interface Props {
  children: React.ReactNode;
  title: string;
  body: string;
  buttonLabel: string;
  /** Resets app state (e.g. returns the game to the home screen). */
  onReset: () => void;
}

interface State {
  hasError: boolean;
}

/**
 * Last-resort crash barrier. Uses fixed styling (no hooks are allowed in
 * class components) so it renders even if the theme system itself failed.
 */
export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: unknown, info: unknown): void {
    console.error('ErrorBoundary caught:', error, info);
  }

  private handleReset = () => {
    this.props.onReset();
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.container}>
          <Text style={styles.icon}>😵</Text>
          <Text style={styles.title}>{this.props.title}</Text>
          <Text style={styles.body}>{this.props.body}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={this.handleReset}
            style={({ pressed }) => [styles.button, { opacity: pressed ? 0.75 : 1 }]}
          >
            <Text style={styles.buttonLabel}>{this.props.buttonLabel}</Text>
          </Pressable>
        </View>
      );
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 12,
  },
  icon: { fontSize: 52 },
  title: { color: '#F8FAFC', fontSize: 22, fontWeight: '800', textAlign: 'center' },
  body: { color: '#94A3B8', fontSize: 15, textAlign: 'center', lineHeight: 21 },
  button: {
    marginTop: 16,
    backgroundColor: '#3B82F6',
    borderRadius: 14,
    paddingHorizontal: 28,
    paddingVertical: 14,
  },
  buttonLabel: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});
