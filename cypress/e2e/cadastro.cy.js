/// <reference types="cypress" />

describe('US-012-Funcionalidade: Cadastro de membros', () => {
  beforeEach(() => {
    // Simula a API externa de filmes (OMDb), para o teste não depender da chave dela
    cy.intercept('GET', 'https://www.omdbapi.com/*', (req) => {
      req.reply({ Response: 'True', Title: req.query.t, Poster: './img/logo.png' })
    }).as('omdb')
    cy.visit('/')
  });

  afterEach(() => {
        cy.screenshot()
    });

  it('Deve realizar o Cadastro de campos obrigatórios', () => {
    var email = `kledson${Date.now()}@gmail.com`
    cy.preecherCadastro('Kledson', 'Barreto', email, '1191112349876', '#@Teste10')
    cy.get('#signup-response').should('contain.text', 'Cadastro realizado com sucesso!')
  });

  it('Deve validar mensagem de erro com o campo nome inválido', () => {
    cy.preecherCadastro('Kledson20', 'Barreto', 'kledbar202@gmail.com', '1191112349876', '#@Teste10')
    cy.get('#signup-response').should('contain.text', 'Nome deve conter apenas caracteres alfabéticos')
  });
})
