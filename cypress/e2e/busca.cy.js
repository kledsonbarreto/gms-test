/// <reference types="cypress" />

// Catálogo usado pela API simulada
const catalogo = [
    { Title: 'The Matrix', Year: '1999', Poster: './img/logo.png' },
    { Title: 'Inception', Year: '2010', Poster: './img/logo.png' },
    { Title: 'Interstellar', Year: '2014', Poster: './img/logo.png' },
    { Title: 'Jurassic Park', Year: '1993', Poster: './img/logo.png' }
]

describe('US-001-Funcionalidade: Busca de filmes', () => {
    beforeEach(() => {
        // Simula a API externa de filmes (OMDb), para o teste não depender da chave dela
        cy.intercept('GET', 'https://www.omdbapi.com/*', (req) => {
            if (req.query.s) {
                req.alias = 'buscaFilme'
                const termo = String(req.query.s).toLowerCase()
                const encontrados = catalogo.filter((filme) => filme.Title.toLowerCase().includes(termo))
                req.reply(encontrados.length
                    ? { Response: 'True', Search: encontrados }
                    : { Response: 'False', Error: 'Movie not found!' })
            } else {
                req.reply({ Response: 'True', Title: req.query.t, Poster: './img/logo.png' })
            }
        })
        cy.visit('/')
    });

    afterEach(() => {
        cy.screenshot()
    });

    it('Deve buscar filme com sucesso', () => {
        cy.get('#search-input').type('Matrix')
        cy.get('#search-button').click()
        cy.wait('@buscaFilme').its('request.query.s').should('eq', 'Matrix')
        cy.get('#results-section').should('contain.text', 'The Matrixhkhkhkhkh')
    });

    it('Deve buscar filme com sucesso de uma lista', () => {
        cy.fixture('filmes.json').then((filmes) => {
            cy.get('#search-input').type(filmes[3].titulo)
            cy.get('#search-button').click()
            cy.get('#results-section').should('contain.text', filmes[3].titulo)
        })
    });

    it('Deve buscar filme com sucesso de lista interira', () => {
         cy.fixture('filmes.json').each((filmes) => {
            cy.get('#search-input').clear().type(filmes.titulo)
            cy.get('#search-button').click()
            cy.get('#results-section').should('contain.text', filmes.titulo)
        })
    });
});
