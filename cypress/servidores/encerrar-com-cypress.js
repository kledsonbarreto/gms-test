// Carregado dentro de cada servidor: quando o Cypress fecha, o canal é
// desconectado e o servidor encerra, sem deixar a porta presa.
process.on('disconnect', () => process.exit())
process.channel?.unref()
