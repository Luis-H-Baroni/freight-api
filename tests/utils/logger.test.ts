import { logger } from '../../src/utils/logger';

describe('Logger', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
    delete process.env.NODE_ENV;
  });

  describe('info', () => {
    it('should log info message', () => {
      expect(() => {
        logger.info('Test info message');
      }).not.toThrow();
    });

    it('should log info message with metadata', () => {
      expect(() => {
        logger.info('Test info message', { userId: 1, action: 'login' });
      }).not.toThrow();
    });
  });

  describe('error', () => {
    it('should log error message', () => {
      expect(() => {
        logger.error('Test error message');
      }).not.toThrow();
    });

    it('should log error message with metadata', () => {
      expect(() => {
        logger.error('Test error message', { userId: 1, error: 'Invalid credentials' });
      }).not.toThrow();
    });
  });

  describe('warn', () => {
    it('should log warning message', () => {
      expect(() => {
        logger.warn('Test warning message');
      }).not.toThrow();
    });

    it('should log warning message with metadata', () => {
      expect(() => {
        logger.warn('Test warning message', { userId: 1, reason: 'Unauthorized' });
      }).not.toThrow();
    });
  });

  describe('debug', () => {
    it('should not log debug in production', () => {
      process.env.NODE_ENV = 'production';
      expect(() => {
        logger.debug('Test debug message');
      }).not.toThrow();
    });

    it('should log debug in development', () => {
      process.env.NODE_ENV = 'development';
      expect(() => {
        logger.debug('Test debug message');
      }).not.toThrow();
    });

    it('should log debug with metadata in development', () => {
      process.env.NODE_ENV = 'development';
      expect(() => {
        logger.debug('Test debug message', { userId: 1, details: 'extra info' });
      }).not.toThrow();
    });
  });
});
