class TimeoutError extends Error {
    constructor(msg) {
        super(msg);
        this.name = 'TimeoutError';
    }
}

async function safeFetchJson(url, options = {}) {
    const { timeoutMs = 5000, maxRetries = 3, signal: externalSignal, ...fetchOpts } = options;
    let retries = 0, lastError = null;

    while (retries < maxRetries) {
        let ac = new AbortController();
        let tid;
        if (externalSignal) externalSignal.addEventListener('abort', () => ac.abort(), { once: true });
        
        try {
            tid = setTimeout(() => ac.abort(new TimeoutError(`Timeout after ${timeoutMs}ms.`)), timeoutMs);
            const response = await fetch(url, { ...fetchOpts, signal: ac.signal });

            if (!response.ok) {
                if (response.status >= 500) {
                    throw new Error(`Server Error: Status ${response.status}. Retrying...`);
                }
                throw new Error(`Client Error: Status ${response.status}`); // 4xx (sem retry)
            }

            const text = await response.text();
            try {
                return JSON.parse(text);
            } catch (e) {
                throw new SyntaxError(`Failed to parse JSON.`, { cause: e });
            }

        } catch (error) {
            clearTimeout(tid);

            if (error.name === 'AbortError' && ac.signal.reason instanceof TimeoutError) {
                throw ac.signal.reason; // Lança TimeoutError
            } else if (error.name === 'AbortError') {
                throw error; // Cancelamento externo
            } else if (error.message.includes('Server Error')) {
                lastError = error;
                retries++;
                const delay = 2 ** retries * 100;
                await new Promise(resolve => setTimeout(resolve, delay));
            } else {
                throw error; // Lança SyntaxError, 4xx, ou outro erro irrecuperável
            }
        } finally {
            clearTimeout(tid);
        }
    }
    throw lastError;
}