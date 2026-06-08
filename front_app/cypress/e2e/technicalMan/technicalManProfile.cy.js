describe('technical Manager Profile', () => {
  const testTechnicalManEmail = 'testTechnicalMan@example.com';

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
  it('should cancel the update', () => {
    cy.get('.edit-icon').click();
    cy.contains('button', 'Cancel').click();
    cy.get('input[name="first_name"]').should('be.disabled');
    cy.get('input[name="last_name"]').should('be.disabled');
    cy.get('input[name="phone_number"]').should('be.disabled');
  });
  it('should update user profile information', () => {
    cy.get('.edit-icon').click();
    cy.get('input[name="first_name"]').clear().type("UpdatedTest");
    cy.get('input[name="last_name"]').clear().type("UpdatedTechnicalMan");
    cy.get('input[name="phone_number"]').clear().type("87654321");
    cy.contains('button', 'Save').click();
    cy.contains('Profile Updated !').should('be.visible');
  });

  after(() => {
    cy.request({
        method: "GET",
        url: "http://localhost:8000/api/reset-profile/",
        qs: {
            email: testTechnicalManEmail,
            type: "user",
            first_name: "Test",
            last_name: "TechnicalMan",
            phone_number: "12345678"
        },
    });
  });

});
