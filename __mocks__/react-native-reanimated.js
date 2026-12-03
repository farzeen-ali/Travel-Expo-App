/* eslint-disable @typescript-eslint/no-require-imports */
const { View } = require('react-native');

const animationBuilder = new Proxy(
  {},
  {
    get: () => () => animationBuilder,
  },
);

module.exports = {
  __esModule: true,
  default: {
    View,
    createAnimatedComponent: (Component) => Component,
  },
  View,
  createAnimatedComponent: (Component) => Component,
  useSharedValue: (init) => {
    const store = { value: init };
    return {
      get value() {
        return store.value;
      },
      set value(next) {
        store.value = next;
      },
      set: (next) => {
        store.value = typeof next === 'function' ? next(store.value) : next;
      },
    };
  },
  useAnimatedStyle: (factory) => factory(),
  useReducedMotion: () => true,
  FadeInDown: animationBuilder,
  SlideInRight: animationBuilder,
  FadeInUp: animationBuilder,
  withRepeat: (value) => value,
  withTiming: (value) => value,
};