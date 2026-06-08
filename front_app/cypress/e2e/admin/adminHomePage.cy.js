describe('Admin Home Page Navigation', () => {
  const testAdminEmail = 'testAdmin@example.com';
  const testPassword = 'Testadmin@123';
  const newPassword = 'NewPassword123!';

  beforeEach(() => {

    // Create or restore the session
    cy.session([testAdminEmail], () => {
      cy.request({
        method: 'GET',
        url: 'http://localhost:8000/api/set-test-tokens/',
        qs: {
          email: testAdminEmail,
          type: 'admin',
        },
        withCredentials: true,
      }).then((response) => {
        expect(response.status).to.eq(200);
      });

      // Visit once to apply cookies to the frontend domain
      cy.visit('http://localhost:3000/admin/home');
    });

    // Visit again (Cypress will reuse cookies now)
    cy.visit('http://localhost:3000/admin/home');
  });

  it('should render the profile tab by default', () => {
    cy.get('.main-content').within(() => {
      cy.get('.profile-card').should('exist');
    });
  });

  it('should switch to Stores tab when clicked', () => {
    cy.contains('Stores').click();
    cy.get('.main-content').within(() => {
      cy.contains("Add Store").should('be.visible');
    });
  });

  it('should switch to Users tab when clicked', () => {
    cy.contains('Users').click();
    cy.get('.main-content').within(() => {
      cy.contains("User Management").should('be.visible');
    });
  });

  it('should toggle language between EN → FR → AR', () => {
    cy.get('.language-toggle button').click();
    cy.get('.lang-text').should('contain', 'العربية');
    cy.get('.language-toggle button').click();
    cy.get('.lang-text').should('contain', 'English');
    cy.get('.language-toggle button').click();
    cy.get('.lang-text').should('contain', 'Français');
  });

  it('should open change password modal and change password', () => {
    cy.contains("Change password").click();
    cy.get('.password-modal').should('be.visible');
    cy.get('input[name="currentPassword"]').type(testPassword);
    cy.get('input[name="newPassword"]').type(newPassword);
    cy.get('input[name="confirmPassword"]').type(newPassword);
    cy.contains('button', 'Change Password').click();
    cy.get('.password-modal').should('not.exist');
    cy.contains('Password changed successfully').should('be.visible');
  });

  it('should have an error after entering wrong password', () => {
    cy.contains("Change password").click();
    cy.get('.password-modal').should('be.visible');
    cy.get('input[name="currentPassword"]').type("wrongPassword");
    cy.get('input[name="newPassword"]').type(newPassword);
    cy.get('input[name="confirmPassword"]').type(newPassword);
    cy.contains('button', 'Change Password').click();
    cy.get('.error-message')
        .should('be.visible')
        .and('contain.text', "Current password is incorrect.");
  });

  it('should have an error after entering unmatched passwords', () => {
    cy.contains("Change password").click();
    cy.get('.password-modal').should('be.visible');
    cy.get('input[name="currentPassword"]').type(testPassword);
    cy.get('input[name="newPassword"]').type("newPassword1");
    cy.get('input[name="confirmPassword"]').type("newPassword2");
    cy.contains('button', 'Change Password').click();
    cy.get('.error-message')
        .should('be.visible')
        .and('contain.text', "Passwords don't match.");
  });

  it('should have an error after entering unpowered password', () => {
    cy.contains("Change password").click();
    cy.get('.password-modal').should('be.visible');
    cy.get('input[name="currentPassword"]').type(testPassword);
    cy.get('input[name="newPassword"]').type("invalid");
    cy.get('input[name="confirmPassword"]').type("invalid");
    cy.contains('button', 'Change Password').click();
    cy.get('.error-message')
        .should('be.visible')
        .and('contain.text', "Password doesn't meet requirements.");
  });

  it('should open logout confirmation modal', () => {
    cy.contains("Sign out").click();
    cy.get('.modal-signout').should('be.visible');
    cy.contains('button', 'Cancel').click();
    cy.get('.modal-signout').should('not.exist');
    cy.contains("Sign out").click();
    cy.get('.modal-signout').should('be.visible');
    cy.contains('button', 'Yes, Sign out').click();
    cy.url().should('include', '/login');
    cy.getCookie('access_token').should('not.exist');
    cy.getCookie('refresh_token').should('not.exist');
  });

  // 👇 Add this AFTER all your tests but still inside describe()
  after(() => {
    // Reset the password after all tests are done
    cy.request({
      method: 'GET',
      url: 'http://localhost:8000/api/reset-test-password/',
      qs: {
        email: testAdminEmail,
        newPassword: testPassword,
      },
    });
  });
});
