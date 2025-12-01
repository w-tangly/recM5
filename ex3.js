class ErroDeValidacao extends Error {
    constructor(erros) {
        super(`Validation failed with ${erros.length} errors.`);
        this.name = "ErroDeValidacao";
        this.errors = erros; // Lista de erros detalhados
    }
}

function validarRecursivamente(carga, esquema, caminho = '', erros = []) {
    // 1. Campo Ausente/Obrigatório
    if (esquema.required && carga === undefined) {
        erros.push({ path: caminho, expected: esquema.type || 'object', received: 'absent', message: 'Field is required.' });
        return erros;
    }
    if (carga === undefined) return erros;

    // 2. Validação de Tipo (Apenas primitivos e array/object)
    const tipoCarga = Array.isArray(carga) ? 'array' : typeof carga;
    if (esquema.type && esquema.type !== tipoCarga) {
        erros.push({ path: caminho, expected: esquema.type, received: tipoCarga, message: `Tipo esperado '${esquema.type}', recebeu '${tipoCarga}'.` });
    }

    // 3. Validação de Range Numérico
    if (esquema.type === 'number') {
        if (esquema.min !== undefined && carga < esquema.min) 
            erros.push({ path: caminho, expected: `min ${esquema.min}`, received: carga, message: `Value is below min.` });
        if (esquema.max !== undefined && carga > esquema.max)
            erros.push({ path: caminho, expected: `max ${esquema.max}`, received: carga, message: `Value is above max.` });
    }

    // 4. Array (recursão)
    if (Array.isArray(carga) && esquema.items) {
        carga.forEach((item, i) => validarRecursivamente(item, esquema.items, `${caminho}[${i}]`, erros));
    }

    // 5. Objeto (recursão e propriedades extra)
    if (tipoCarga === 'object' && !Array.isArray(carga) && esquema.properties) {
        for (const chave in esquema.properties) {
            validarRecursivamente(carga[chave], esquema.properties[chave], `${caminho}${caminho ? '.' : ''}${chave}`, erros);
        }
        // Objeto extra inesperado
        if (esquema.noExtraProperties) {
             for (const chave in carga) {
                 if (!esquema.properties[chave]) {
                    erros.push({ path: `${caminho}${caminho ? '.' : ''}${chave}`, expected: 'not present', received: 'extra property', message: 'Unexpected extra property.' });
                 }
            }
        }
    }
    return erros;
}

function validarCarga(carga, esquema) {
    const erros = validarRecursivamente(carga, esquema);
    if (erros.length > 0) throw new ErroDeValidacao(erros);
    return true;
}

// esquema e casos de teste
const E = { // Esquema
    type: 'object', required: true, noExtraProperties: true, properties: {
        id: { type: 'number', required: true, min: 100 },
        address: { type: 'object', properties: { street: { type: 'string', required: true }, zip: { type: 'string', required: true }}},
        roles: { type: 'array', required: true, items: { type: 'string', required: true }},
        age: { type: 'number', min: 18, max: 99 }
    }
};

// 1. Campo ausente (id)
const CT1 = { roles: [] }; // path: 'id', received: 'absent'

// 2. Tipo errado em nível profundo (address.street)
const CT2 = { id: 101, address: { street: 1234, zip: "000" }, roles: [] }; // path: 'address.street', received: 'number'

// 3. Número fora do intervalo (age)
const CT3 = { id: 102, roles: [], age: 15 }; // path: 'age', message: 'Value is below min.'

// 4. Array com item inválido (roles com number)
const CT4 = { id: 103, roles: ["admin", 42] }; // path: 'roles[1]', received: 'number'

// 5. Objeto extra inesperado (extraField)
const CT5 = { id: 104, roles: [], extraField: "oops" }; // path: 'extraField', message: 'Unexpected extra property.'

// Exemplo de como T1 falha:
// try { validatePayload(T1, S) } catch (e) { console.log(e.errors[0].path); } // Saída: "id"