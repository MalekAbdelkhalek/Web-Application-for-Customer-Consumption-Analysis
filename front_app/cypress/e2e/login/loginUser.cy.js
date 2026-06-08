describe('Invite Token Login Flow', () => {
  const testEmail = 'testChef@example.com';
  const testPassword = 'Testchef@123';

  it('should handle invite-token login successfully', () => {
    cy.request({
      method: 'GET',
      url: 'http://localhost:8000/api/get-test-invite-token/',
      qs: {
        email: testEmail,
        role: 'Store Manager',
        location_name: 'Tunis',
        store_name: 'Main Store',
        issuer_email: 'system@myapp.com',
      },
    }).then((response) => {
      expect(response.status).to.eq(200);
      const token = response.body.token;

      cy.visit(`http://localhost:3000/login/?token=${token}`);

      cy.get('input[name="email"]').should('have.value', testEmail);
      cy.get('input[name="password"]').type(testPassword);
      cy.contains('button', 'Send Code').click();

      for (let i = 0; i < 6; i++) {
        cy.get(`#login-code-input-${i}`).type('123456');
      }

      cy.contains('button', 'Verify Code').click();
      cy.url().should('include', '/manager/home');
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

      cy.visit(`http://localhost:3000/login/?token=${expiredToken}`);

      // Expect frontend to show the "expired" modal or message
      cy.contains("Invitation Expired").should('be.visible');
    });
  });
});
