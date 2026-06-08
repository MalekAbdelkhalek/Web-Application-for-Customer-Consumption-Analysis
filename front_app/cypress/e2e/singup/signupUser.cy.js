// cypress/e2e/signupUser.cy.js

describe('Invite Token Signup Flow', () => {
  const testEmail = 'testChefSignup@example.com';
  const testRole = 'Store Manager';

  it('should auto-fill email and complete invite signup successfully', () => {
    // Step 1: Request a valid test token from the backend
    cy.request({
      method: 'GET',
      url: 'http://localhost:8000/api/get-test-invite-token/',
      qs: {
        email: testEmail,
        role: testRole,
        location_name: 'Test Location',
        store_name: 'Test Store',
        issuer_email: 'system@myapp.com',
      },
    }).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body).to.have.property('token');

      const token = response.body.token;

      // Step 2: Visit the frontend login route using that token
      cy.visit(`http://localhost:3000/signup/?token=${token}`);

      // Step 3: Enter email and password and complete login
      cy.get('input[name="email"]')
        .should('have.value', testEmail); // confirm it auto-filled
      cy.get('input[name="profession"]')
        .should('have.value', testRole); // confirm it auto-filled

      cy.get('input[name="first_name"]').type("Test");
      cy.get('input[name="last_name"]').type("Chef");
      cy.get('input[name="phone_number"]').type("99999999");

      cy.get('input[name="password"]').type("Testchef@1234");
      cy.get('input[name="confirmPassword"]').type("Testchef@1234");
      cy.contains('button', 'Send Verification Code').click();

      // Step 4: Enter the static test code (123456)
      for (let i = 0; i < 6; i++) {
        cy.get(`#signup-code-input-${i}`).type('123456');
      }

      // Step 5: Verify login success
      cy.contains('button', 'Verify & Create Account').click();
      cy.url().should('include', '/manager/home');
    });
  });
  after(() => {
    cy.request({
        method: "GET",
        url: "http://localhost:8000/api/delete-test-user/",
        qs: { email: testEmail },
    });
  });
  it('should show expired token modal for an expired invite token', () => {
    cy.request({
      method: 'GET',
      url: 'http://localhost:8000/api/get-expired-test-invite-token/',
      qs: {
        email: testEmail,
        role: 'Store Manager',
        location_name: 'Tunis',
        store_name: 'Main Store',
        issuer_email: 'system@myapp.com',
      },
    }).then((response) => {
      expect(response.status).to.eq(200);
      const expiredToken = response.body.token;

      cy.visit(`http://localhost:3000/signup/?token=${expiredToken}`);

      // Expect frontend to show the "expired" modal or message
      cy.contains("Invitation Expired").should('be.visible');
    });
  });
});
