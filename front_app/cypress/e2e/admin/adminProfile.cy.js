describe('Admin Profile', () => {
  const testAdminEmail = 'testAdmin@example.com';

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
  it('should cancel the update', () => {
    cy.get('.edit-icon').click();
    cy.contains('button', 'Cancel').click();
    cy.get('input[name="first_name"]').should('be.disabled');
    cy.get('input[name="last_name"]').should('be.disabled');
    cy.get('input[name="phone_number"]').should('be.disabled');
  });
  it('should update admin profile information', () => {
    cy.get('.edit-icon').click();
    cy.get('input[name="first_name"]').clear().type("UpdatedTest");
    cy.get('input[name="last_name"]').clear().type("UpdatedAdmin");
    cy.get('input[name="phone_number"]').clear().type("87654321");
    cy.contains('button', 'Save').click();
    cy.contains('Profile Updated !').should('be.visible');
  });

  after(() => {
    cy.request({
        method: "GET",
        url: "http://localhost:8000/api/reset-profile/",
        qs: {
            email: testAdminEmail,
            type: "admin",
            first_name: "Test",
            last_name: "Admin",
            phone_number: "12345678"
        },
    });
  });

});
