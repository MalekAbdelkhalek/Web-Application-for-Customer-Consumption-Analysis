import { render, screen } from '@testing-library/react';
import App from './App';

// Mock i18next (translation)
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key) => key, // just returns the key itself
    i18n: { language: 'en', changeLanguage: jest.fn() },
  }),
}));

test('renders login page title', () => {
  render(<App />);
  
  // Look for the login page title text (from your login form)
  const titleElement = screen.getByText(/loginPage.AdminLogin/i);
  expect(titleElement).toBeInTheDocument();
});
