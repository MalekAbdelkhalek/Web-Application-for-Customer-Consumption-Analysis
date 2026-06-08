describe('Store Management Tests', () => {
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
    cy.contains('Stores').click();
    cy.get('.main-content').within(() => {
      cy.contains("Add Store").should('be.visible');
    });
  });

  it('should add a store', () => {
    cy.contains('button', 'Add Store').click();
    cy.get('.modal').should('be.visible');
    cy.get('input[name="name"]').clear().type("Store 1");
    cy.get('input[name="location"]').clear().type("Lac 2");
    cy.get('input[name="head"]').clear().type("Test Head");
    cy.get('input[name="head_email"]').clear().type("testhead@example.com");
    cy.get('[data-testid="add-store-submit"]').click();
    cy.contains('Store added !').should('be.visible');
  });


  it('should have an error, the store already exists', () => {
    cy.contains('button', 'Add Store').click();
    cy.get('.modal').should('be.visible');
    cy.get('input[name="name"]').clear().type("Store 1");
    cy.get('input[name="location"]').clear().type("Lac 2");
    cy.get('input[name="head"]').clear().type("Test Head");
    cy.get('input[name="head_email"]').clear().type("testhead@example.com");
    cy.get('[data-testid="add-store-submit"]').click();
    cy.get('.error-message')
        .should('be.visible')
        .and('contain.text', "Store with these information already exists.");
  });

  it('should send invitation to the head', () => {
    cy.get('.store-grid .store-card').last().as('latestStore');
    cy.get('@latestStore').find('.invite').click();
    cy.get('.invite-modal').should('exist');
    cy.contains('button', 'Confirm').click();
    cy.contains('Invitation sent !').should('be.visible');
  });

  it('should update the store', () => {
  cy.get('.store-grid .store-card').last().as('latestStore');
  cy.get('@latestStore').find('.icon-group .icon').first().click();
  cy.get('.modal').should('exist').and('be.visible');
  cy.get('input[name="name"]').should('have.value', 'Store 1');
  cy.get('input[name="location"]').should('have.value', 'Lac 2');
  cy.get('input[name="head"]').should('have.value', 'Test Head');
  cy.get('input[name="head_email"]').should('have.value', 'testhead@example.com');

  cy.get('input[name="name"]').clear().type('Updated Store 1');
  cy.get('input[name="location"]').clear().type('New Location');
  cy.get('input[name="head"]').clear().type('Updated Head');
  cy.get('input[name="head_email"]').clear().type('updatedhead@example.com');

  cy.contains('button', 'Save').click(); // or 'Update' depending on your modal
  cy.contains('Store updated !').should('be.visible');
  cy.get('@latestStore').within(() => {
    cy.get('.store-name').should('contain.text', 'Updated Store 1');
    cy.get('.store-detail .value').eq(0).should('contain.text', 'New Location');
    cy.get('.store-detail .value').eq(1).should('contain.text', 'Updated Head');
    cy.get('.store-detail .value').eq(2).should('contain.text', 'updatedhead@example.com');
  });
});

it('should delete the latest store', () => {
  cy.get('.store-grid .store-card').last().as('latestStore');

  cy.get('@latestStore').find('.icon-group .icon').last().click();

  cy.get('.modalC').should('exist').and('be.visible');
  cy.contains('button', 'Confirm').click(); // adjust button text if needed
  cy.contains('Store deleted !').should('be.visible');
});



});
