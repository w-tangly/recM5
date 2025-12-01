async function step1(data) {
    if (!data) throw new Error('Falha no Step 1.');
    return `ok:${data}`;
}
async function finalStep(data) {
    try {
        const res1 = await step1(data);
        return `FINAL:${res1}`;
    } catch (error) {
        // 🚨 SILENT FAILURE #1: Engolindo o erro (sem 'throw error')
        console.warn('Erro engolido:', error.message);
        return; // Retorna undefined, simulando sucesso
    }
}

// TESTE 1: Deve Lançar Erro, mas resolve para undefined
async function testSilentFailure() {
    const result = await finalStep(null); // Força a falha
    
    // O teste falha aqui: a operação deveria ter lançado uma exceção.
    if (result === undefined) { 
        console.error('❌ DETECTADO: A operação resolveu para undefined em caso de falha!');
        // Se fosse Jest, seria expect(finalStep(null)).rejects.toThrow()
    } else {
        console.log('✅ SUCESSO INESPERADO: Retornou valor válido:', result);
    }
}
testSilentFailure();

/*Código corrigido:
async function finalStep(data) {
    try {
        const res1 = await step1(data); // Assume step1 é o mesmo
        return `FINAL:${res1}`;
    } catch (error) {
        // ✅ CORREÇÃO: Propagando o erro
        console.warn('Erro capturado e relançado.');
        throw error; 
    }
}
// TESTE 2: Garante que a falha é lançada (passa no código corrigido)
async function testRobustFailure() {
    try {
        await finalStep(null);
        console.error('❌ FALHA: Não lançou exceção.');
    } catch (e) {
        if (e.message.includes('Step 1')) {
            console.log('✅ PASSOU: Exceção de falha lançada e propagada corretamente.');
        } else {
            console.error('❌ FALHA: Erro errado lançado.');
        }
    }
}
// testRobustFailure();
*/