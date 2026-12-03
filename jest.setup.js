/* eslint-disable @typescript-eslint/no-require-imports */
require('react-native-gesture-handler/jestSetup');

global.IS_REACT_ACT_ENVIRONMENT = true;

jest.mock('@/components/pulse-block', () => require('./__mocks__/pulse-block'));

jest.mock('react-native-reanimated');
jest.mock('react-native-worklets');
jest.mock('expo-router');
jest.mock('expo-haptics');
jest.mock('expo-constants');
jest.mock('expo/fetch');
jest.mock('@ai-sdk/openai');
jest.mock('ai');
jest.mock('openai');
jest.mock('openai/helpers/zod', () => ({
  zodTextFormat: jest.fn(),
}));

const { cleanup } = require('@testing-library/react-native');

beforeEach(() => {
  process.env.EXPO_PUBLIC_API_BASE_URL = 'http://127.0.0.1:8081';
  global.requestAnimationFrame = (callback) => {
    callback(0);
    return 0;
  };
});

afterEach(async () => {
  await cleanup();
});