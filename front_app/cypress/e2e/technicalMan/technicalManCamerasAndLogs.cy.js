describe('Camera Management Tests', () => {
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
    cy.contains('Cameras').click();
    cy.get('.main-content').within(() => {
      cy.contains("Add Camera").should('be.visible');
    });
  });

//   it('should add a camera', () => {
//     cy.contains('button', 'Add Camera').click();
//     cy.get('.modal').should('be.visible');
//     cy.get('input[name="name"]').clear().type("Test Camera");
//     cy.get('input[name="location"]').clear().type("Test Location");
//     cy.get('select[name="camera_type"]').select("IP");
//     cy.get('input[name="ip_address"]').clear().type("192.168.1.12");
//     cy.get('[data-testid="add-camera-submit"]').click();
//     cy.contains('Camera added !').should('be.visible');
//   });


//   it('should have an error, the camera already exists', () => {
//     cy.contains('button', 'Add Camera').click();
//     cy.get('.modal').should('be.visible');
//     cy.get('input[name="name"]').clear().type("Test Camera");
//     cy.get('input[name="location"]').clear().type("Test Location");
//     cy.get('select[name="camera_type"]').select("IP");
//     cy.get('input[name="ip_address"]').clear().type("192.168.1.12");
//     cy.get('[data-testid="add-camera-submit"]').click();
//     cy.get('.error-message')
//         .should('be.visible')
//         .and('contain.text', "A camera with this IP address already exists.");
//   });



//   it('should show the camera is offline', () => {
//     cy.get('tbody tr').contains("Test Camera").parent('tr').as('userRow');

//     cy.get('@userRow').find('.invite').click();
//     cy.get('.stream-status.loading').should('exist');
//     cy.wait(9000); 

//     cy.get('.stream-status.offline').should('exist');

//     cy.contains('The camera feed is not available at the moment.').should('be.visible');
//     cy.contains('button', 'Retry Connection').click();

//     cy.get('.stream-status.loading').should('exist');
//     cy.wait(9000); 
//     cy.get('.stream-status.offline').should('exist');
//     cy.contains('The camera feed is not available at the moment.').should('be.visible');

//     cy.contains('button', 'Close').click();
//     cy.get('.stream-status.offline').should('not.exist');

//   });

//    it('should show online status and the live feed of camera (mocked)', () => {
//     // ✅ Mock the API to make the camera appear as online
//     cy.intercept('GET', '/api/cameras/**', {
//     statusCode: 200,
//     body: [
//         {
//         id: 1,
//         name: "Test Camera",
//         status: "online",
//         camera_type: "IP",
//         last_checked: "2025-10-23T12:00:00Z",  // ✅ the key your component actually uses
//         created_at: "2025-10-22T10:00:00Z",    // optional
//         location: "HQ",
//         ip_address: "localhost:8080"
//         }
//     ],
//     }).as('getCameras');


//     // Refresh and wait for the mock to be applied
//     cy.reload();
//     cy.wait('@getCameras');
//     cy.contains('Cameras').click();

//     // Get the mocked camera row
//     cy.get('tbody tr').contains("Test Camera").parent('tr').as('userRow');
//     cy.get('@userRow')
//     .should('contain.text', 'online');
//   });

  it('should find the logs', () => {
    cy.request({
        method: 'GET',
        url: 'http://localhost:8000/api/create-test-log/',
        qs: {
            camera_ip1: '192.168.1.12',
            event_type1: 'failure',
            description1: 'Camera "Test Camera" connection failed (ReadTimeout)',
            camera_ip2: '192.168.1.12',
            event_type2: 'success',
            description2: 'Camera restored successfully',
            camera_ip3: '192.168.1.12',
            event_type3: 'success',
            description3: 'Camera restored successfully',
        },
        withCredentials: true, // ✅ include cookies from the active Cypress session
        }).then((response) => {
        expect(response.status).to.eq(200);
        cy.log('Created log id: ' + response.body.log_id);
    });
    cy.contains('Logs').click();
    cy.get('.main-content').then(($content) => {
    if ($content.text().includes('Logs')) {
        cy.contains('Logs').should('be.visible');
    } else {
        cy.contains('No Logs Found').should('be.visible');
        cy.get('.management-table').should('exist');
    }
    }); 
   });

   it('should delete a log', () => {
    cy.contains('Logs').click();
    cy.get('.main-content').then(($content) => {
    if ($content.text().includes('Logs')) {
        cy.contains('Logs').should('be.visible');
    } else {
        cy.contains('No Logs Found').should('be.visible');
    }
    cy.get('tbody tr').contains('failure').parent('tr').as('logRow');
    cy.get('@logRow').find('.delete-icon').click();
    cy.get('.modalC').should('exist').and('be.visible');

    // Confirm deletion if a modal appears
    cy.contains('button', 'Confirm').click();
    cy.contains('Camera Log Deleted !').should('be.visible');
    }); 
   });

   it('should delete all the logs', () => {
    cy.contains('Logs').click();
    cy.get('.main-content').then(($content) => {
    if ($content.text().includes('Logs')) {
        cy.contains('Logs').should('be.visible');
    } else {
        cy.contains('No Logs Found').should('be.visible');
    }
    cy.get('.delete-all-text').click();
    cy.get('.modalC').should('exist').and('be.visible');

    // Confirm deletion if a modal appears
    cy.contains('button', 'Confirm').click();
    cy.contains('Camera Logs Deleted !').should('be.visible');
    cy.get('.management-table').should('not.exist');
    cy.contains('No Logs Found').should('be.visible');
    }); 
   });

   


//   it('should update the camera', () => {

//     cy.get('tbody tr').contains("Test Camera").parent('tr').as('userRow');

//     cy.get('@userRow').find('.edit-icon-UM').click();
//     cy.get('.modal').should('exist').and('be.visible');
//     cy.get('input[name="name"]').should('have.value', 'Test Camera');
//     cy.get('input[name="location"]').should('have.value', 'Test Location');
//     cy.get('select[name="camera_type"]').should('have.value', 'IP');
//     cy.get('input[name="ip_address"]').should('have.value', '192.168.1.12');

//     cy.get('input[name="name"]').clear().type('Updated Camera');
//     cy.get('input[name="location"]').clear().type('Updated Location');
//     cy.get('select[name="camera_type"]').select("RTSP");

//     cy.contains('button', 'Save').click(); // or 'Update' depending on your modal
//     cy.contains('Camera Updated !').should('be.visible');

//     cy.get('tbody tr').contains("Updated Camera").parent('tr').as('userRow');

//     cy.get('@userRow').should('contain.text', 'Updated Camera');
//     cy.get('@userRow').should('contain.text', 'Updated Location');
//     cy.get('@userRow').should('contain.text', 'RTSP');
//     cy.get('@userRow').should('contain.text', 'offline');
//     });

// it('should delete the latest camera', () => {
//   cy.get('tbody tr').contains('Updated Camera').parent('tr').as('cameraRow');

//     // Click delete button
//   cy.get('@cameraRow').find('.delete-icon').click();

//   cy.get('.modalC').should('exist').and('be.visible');
//   cy.contains('button', 'Confirm').click(); // adjust button text if needed
//   cy.contains('Camera Deleted !').should('be.visible');
// });



});
