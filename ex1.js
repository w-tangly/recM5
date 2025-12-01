/*
Erro (síncrono): interrompe imediatamente a call stack. Se não for capturado por "try... catch", leva a uma falha fatal
Rejeição (assíncrona): Sinaliza falha em 'promises'. Não interrompe o fluxo síncrono. Se não for tratada por .catch(), resulta e unhandledRejection (aviso ou fatal dependendo do ambiente)
Falha fatal (processo): Encerra o processo. Não é possível ser manipulada por "try... catch". É capturada apenas por hooks globais (uncaaughtException)
*/

function lancamentoSincrono() {
    try {
        throw new Error('ERRO SINCRONO: Falha!');
    } catch (e) {
        console.error('** Capturado: **');
        console.error(e.stack); // Mostra stack trace
        // Para não "engolir" mas registrar: log e não re-lançar ou re-lançar: throw e;
    }
}

function rejeicaoAssincrona() {
    // Registro global para rejeições não tratadas (evita "silent failure" global)
    process.on('unhandledRejection', (reason) => {
        console.error('** Rejeição Não Tratada: **');
        console.error(reason.stack); // Stack trace
        // process.exit(1); // Opcional: encerrar após o log
    });

    // Rejeição não tratada:
    new Promise((_, reject) => {
        setTimeout(() => reject(new Error('REJEIÇÃO ASSINCRONA')), 10);
    });

    // Se fosse tratada: .catch(e => console.error(e.stack));
}

function falhaTotal() {
    // Registro global para exceções síncronas não capturadas
    process.on('uncaughtException', (err) => {
        console.error('** Exceção Não Capturada (Fatal): **');
        console.error(err.stack); // Stack trace
        process.exit(1); // Encerramento forçado recomendado
    });

    // Força uma falha fatal (fora de try/catch)
    setTimeout(() => {
        throw new Error('FALHA FATAL: Não capturado.');
    }, 5);
}