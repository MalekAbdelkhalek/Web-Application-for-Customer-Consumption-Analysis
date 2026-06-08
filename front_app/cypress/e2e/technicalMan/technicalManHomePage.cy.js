describe('Technical Manager Home Page Navigation', () => {
  const testTechnicalManEmail = 'testTechnicalMan@example.com';
  const testPassword = 'Testtechnicalman@123';
  const newPassword = 'NewPassword123!';

  beforeEach(() => {

    // Create or restore the session
    cy.session([testTechnicalManEmail], () => {
      cy.request({
        method: 'GET',
        url: 'http://localhost:8000/api/set-test-tokens/',
        qs: {
          email: testTechnicalManEmail,
          type: 'user',
        },
        withCredentials: true,
      }).then((response) => {
        expect(response.status).to.eq(200);
      });

      // Visit once to apply cookies to the frontend domain
      cy.visit('http://localhost:3000/technicalManager/home');
    });

    // Visit again (Cypress will reuse cookies now)
    cy.visit('http://localhost:3000/technicalManager/home');
  });

  it('should render the profile tab by default', () => {
    cy.get('.main-content').within(() => {
      cy.get('.profile-card').should('exist');
    });
  });

  it('should switch to Cameras tab when clicked', () => {
    cy.contains('Cameras').click();
    cy.get('.main-content').then(($content) => {
    if ($content.text().includes('Camera Management')) {
        cy.contains('Camera Management').should('be.visible');
    } else {
        cy.contains('No Camera Found').should('be.visible');
    }
    });
  });

  it('should switch to Logs tab when clicked', () => {
    cy.contains('Logs').click();
    cy.get('.main-content').then(($content) => {
    if ($content.text().includes('Logs')) {
        cy.contains('Logs').should('be.visible');
    } else {
        cy.contains('No Logs Found').should('be.visible');
    }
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
        email: testTechnicalManEmail,
        newPassword: testPassword,
      },
    });
  });
});
