import { logger } from '../../src/utils/logger';

describe('Logger', () => {
  beforeEach(() => {
    jest.spyOn(console, 'log').mockImplementation(() => {});
    jest.spyOn(console, 'error').mockImplementation(() => {});
    jest.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.clearAllMocks();
    delete process.env.NODE_ENV;
  });

  describe('info', () => {
    it('should log info message', () => {
      logger.info('Test info message');

      expect(console.log).toHaveBeenCalled();
    });

    it('should log info message with metadata', () => {
      logger.info('Test info message', { userId: 1, action: 'login' });

      expect(console.log).toHaveBeenCalled();
    });
  });

  describe('error', () => {
    it('should log error message', () => {
      logger.error('Test error message');

      expect(console.log).toHaveBeenCalled();
    });

    it('should log error message with metadata', () => {
      logger.error('Test error message', { userId: 1, error: 'Invalid credentials' });

      expect(console.log).toHaveBeenCalled();
    });
  });

  describe('warn', () => {
    it('should log warning message', () => {
      logger.warn('Test warning message');

      expect(console.log).toHaveBeenCalled();
    });

    it('should log warning message with metadata', () => {
      logger.warn('Test warning message', { userId: 1, reason: 'Unauthorized' });

      expect(console.log).toHaveBeenCalled();
    });
  });

  describe('debug', () => {
    it('should not log debug in production', () => {
      process.env.NODE_ENV = 'production';
      logger.debug('Test debug message');

      expect(console.log).not.toHaveBeenCalled();
    });

    it('should log debug in development', () => {
      process.env.NODE_ENV = 'development';
      logger.debug('Test debug message');

      expect(console.log).toHaveBeenCalled();
    });

    it('should log debug with metadata in development', () => {
      process.env.NODE_ENV = 'development';
      logger.debug('Test debug message', { userId: 1, details: 'extra info' });

      expect(console.log).toHaveBeenCalled();
    });
  });
});
