const MockOpenAI = jest.fn().mockImplementation(() => ({
  responses: { parse: jest.fn() },
}));

module.exports = {
  __esModule: true,
  default: MockOpenAI,
};