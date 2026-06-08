describe('User Management Tests', () => {
  const testChefEmail = 'testChef@example.com';
  const testUserEmail = 'testUser@example.com';

  before(() => {
    // Create the test user
    cy.request({
      method: 'POST',
      url: 'http://localhost:8000/api/create-test-user/',
      qs: {
        email: testUserEmail,
        first_name: 'Test',
        last_name: 'User',
        phone_number: '87654321',
        role: 'Technical Manager',
        password: 'Test@123',
        store_name: 'Test Store',
        location_name: 'Test Location'
      },
    }).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body).to.have.property('email', testUserEmail);
    });
  });

  beforeEach(() => {
    // Create or restore the session
    cy.session([testChefEmail], () => {
      cy.request({
        method: 'GET',
        url: 'http://localhost:8000/api/set-test-tokens/',
        qs: {
          email: testChefEmail,
          type: 'user',
        },
        withCredentials: true,
      }).then((response) => {
        expect(response.status).to.eq(200);
      });

      // Visit once to apply cookies to the frontend domain
      cy.visit('http://localhost:3000/manager/home');
    });

    // Visit again (Cypress will reuse cookies now)
    cy.visit('http://localhost:3000/manager/home');
    cy.contains('Users').click();
    cy.get('.main-content').within(() => {
      cy.contains("User Management").should('be.visible');
    });
  });

  it('should update the test user', () => {
    // Find the row by email
    cy.get('tbody tr').contains(testUserEmail).parent('tr').as('userRow');

    cy.get('@userRow').find('.edit-icon-UM').click();
    cy.get('.modal').should('exist').and('be.visible');

    cy.get('input[name="first_name"]').clear().type("updatedTest");
    cy.get('input[name="last_name"]').clear().type("updatedUser");
    cy.get('input[name="phone_number"]').clear().type("11223344");
    cy.get('select[name="role"]').select("Marketing Manager");

    cy.contains('button', 'Save').click();
    cy.contains('User Updated !').should('be.visible');

    cy.get('@userRow').contains("updatedTest").should('exist');
    cy.get('@userRow').contains("updatedUser").should('exist');
    cy.get('@userRow').contains("11223344").should('exist');
    cy.get('@userRow').contains("Marketing Manager").should('exist');
  });

  it('should delete the test user', () => {
    // Find the row by email
    cy.get('tbody tr').contains(testUserEmail).parent('tr').as('userRow');

    // Click delete button
    cy.get('@userRow').find('.delete-icon').click();
    cy.get('.modalC').should('exist').and('be.visible');

    // Confirm deletion if a modal appears
    cy.contains('button', 'Confirm').click();
    cy.contains('User Deleted !').should('be.visible');

  });


});
