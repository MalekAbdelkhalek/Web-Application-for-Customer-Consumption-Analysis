describe("Admin Signup Flow", () => {
  it("should sign up as an admin successfully", () => {
    cy.visit("http://localhost:3000/signup");

    cy.get('input[name="email"]').type("testAdminSignup@example.com");
    cy.get('input[name="first_name"]').type("Test");
    cy.get('input[name="last_name"]').type("Admin");
    cy.get('input[name="phone_number"]').type("12345678");
    cy.get('input[name="profession"]').type("PDG Admin");
    cy.get('input[name="password"]').type("Testadmin@1234");
    cy.get('input[name="confirmPassword"]').type("Testadmin@1234");

    cy.get('label[for="photo"]').click();
    cy.get('input#photo').selectFile('cypress/fixtures/picture.png', { force: true });

    cy.contains('button', 'Send Verification Code').click();

    // Step 4: Enter the static test code (123456)
    for (let i = 0; i < 6; i++) {
      cy.get(`#signup-code-input-${i}`).type('123456');
    }

    cy.contains('button', 'Verify & Create Account').click();
    cy.url().should("include", "/admin/home");
  });

  after(() => {
    cy.request({
        method: "GET",
        url: "http://localhost:8000/api/delete-test-user/",
        qs: { email: "testAdminSignup@example.com" },
    });
  });
});
