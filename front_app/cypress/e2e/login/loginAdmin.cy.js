// front_app/cypress/e2e/login/loginAdmin.cy.js
describe('LoginAdmin E2E Tests', () => {

  const testEmail = 'testAdmin@example.com';
  const testPassword = 'Testadmin@123';
  const testCode = '123456';
  const newPassword = 'NewPassword123!';

  beforeEach(() => {
    // Visit login page before each test
    cy.visit('http://localhost:3000/login');
  });

  it('should toggle language', () => {
    cy.get('.lang-btn-auth').click();
    cy.get('.lang-text').should('exist');
  });

  it('should login successfully with correct credentials', () => {
    // Fill email & password
    cy.get('input[name="email"]').type(testEmail);
    cy.get('input[name="password"]').type(testPassword);

    // Click request code
    cy.contains('button', 'Send Code').click();

    // Fill verification code
    for (let i = 0; i < 6; i++) {
      cy.get(`#login-code-input-${i}`).type(testCode[i]);
    }

    // Click verify code
    cy.contains('button', 'Verify Code').click();

    // Assert URL includes admin/home
    cy.url().should('include', '/admin/home');
  });

  it('should handle forgot password flow', () => {
    // Click forgot password
    cy.contains('span', 'Forgot your password ?').click();

    // Step 1: send forgot code
    cy.get('input[name="forgotEmail"]').type(testEmail);
    cy.contains('button', 'Send Code').click();

    // Step 2: verify code
    for (let i = 0; i < 6; i++) {
      cy.get(`#forgot-code-input-${i}`).type(testCode[i]);
    }
    cy.contains('button', 'Verify Code').click();

    // Step 3: reset password
    cy.get('input[name="newPassword"]').type(newPassword);
    cy.get('input[name="confirmPassword"]').type(newPassword);
    cy.contains('button', 'Change Password').click();

    // Should return to login page
    cy.url().should('include', '/login');
  });

  it('should show error for invalid login', () => {
    cy.get('input[name="email"]').type('wrong@test.com');
    cy.get('input[name="password"]').type('WrongPassword!');
    cy.contains('button', 'Send Code').click();

    cy.get('.error-message').should('exist');
  });

  // 👇 Add this AFTER all your tests but still inside describe()
  after(() => {
    // Reset the password after all tests are done
    cy.request({
      method: 'GET',
      url: 'http://localhost:8000/api/reset-test-password/',
      qs: {
        email: testEmail,
        newPassword: testPassword,
      },
    });
  });
});
