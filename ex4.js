class CustomWrappedError extends Error {
    constructor(msg, opts) {
        super(msg, opts);
        this.name = 'CustomWrappedError';
        // opts.cause é automaticamente anexado
    }
}

function demo(type, fn) {
    try {
        fn();
    } catch (e) {
        const wrapped = new CustomWrappedError(`Falha por ${e.name}`, { cause: e });
        console.log(`\n--- ${type} ---`);
        // Explicação: erro causado por ${e.message}
        console.log(`[Cause] ${wrapped.cause.name}: ${wrapped.cause.message}`);
        console.log(`[Stack Original] ${wrapped.cause.stack.split('\n')[1]}`);
        console.log(`[Stack Envolvida] ${wrapped.stack.split('\n')[1]}`);
    }
}

// 1. ReferenceError
demo("ReferenceError", () => {
    // Acesso a variável não declarada
    undeclaredVar; 
}); 

// 2. TypeError
demo("TypeError", () => {
    // Acesso a propriedade de undefined
    (undefined).property; 
});

// 3. SyntaxError (eval-time)
demo("SyntaxError", () => {
    // Sintaxe inválida
    eval("foo = }"); 
});

// 4. RangeError
demo("RangeError", () => {
    // Array com comprimento inválido
    new Array(-1); 
});

// 5. AggregateError
demo("AggregateError", async () => {
    // Rejeição de Promise.any
    try {
        await Promise.any([Promise.reject(1), Promise.reject(2)]);
    } catch (e) {
        throw e;
    }
});