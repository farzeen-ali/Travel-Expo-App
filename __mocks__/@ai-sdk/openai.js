module.exports = {
  createOpenAI: jest.fn(() => jest.fn(() => 'mock-language-model')),
};