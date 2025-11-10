/**
 * Lesson 3: Transactions & UTXO Model
 * 
 * Bitcoin uses UTXO (Unspent Transaction Output) model, NOT accounts.
 * 
 * Key concepts:
 * - No "balances" - only unspent outputs you can spend
 * - Each transaction consumes inputs and creates outputs
 * - Inputs reference previous outputs
 * 
 * Example:
 * Alice has UTXO of 10 BTC
 * Alice wants to send Bob 6 BTC
 * Transaction:
 *   Input: 10 BTC (Alice's UTXO)
 *   Output 1: 6 BTC to Bob
 *   Output 2: 4 BTC back to Alice (change)
 */

const { sha256 } = require('./01-hashing');

/**
 * Exercise 3.1: Create a Transaction Output (UTXO)
 * 
 * An output specifies:
 * - amount: How much BTC
 * - address: Who can spend it (recipient)
 * 
 * In real Bitcoin, outputs also contain a scriptPubKey (locking script).
 * We'll simplify with just address and amount.
 * 
 * @param {string} address - Recipient address
 * @param {number} amount - Amount in BTC
 * @returns {object} - Transaction output
 */
function createOutput(address, amount) {
    // TODO: Return output object
    // { address, amount }
    return { address, amount };
}

/**
 * Exercise 3.2: Create a Transaction Input
 * 
 * An input references a previous output:
 * - txId: Which transaction created the output
 * - outputIndex: Which output in that transaction (0, 1, 2...)
 * - amount: How much (for validation)
 * - address: Who's spending it (for validation)
 * 
 * In real Bitcoin, inputs contain scriptSig (unlocking script).
 * We'll add signatures in Lesson 4.
 * 
 * @param {string} txId - Previous transaction ID
 * @param {number} outputIndex - Index of output in that transaction
 * @param {number} amount - Amount being spent
 * @param {string} address - Address spending this input
 * @returns {object} - Transaction input
 */
function createInput(txId, outputIndex, amount, address) {
    // TODO: Return input object
    // { txId, outputIndex, amount, address }
    return { txId, outputIndex, amount, address };
}

/**
 * Exercise 3.3: Create a Transaction
 * 
 * A transaction:
 * - Consumes inputs (previous UTXOs)
 * - Creates outputs (new UTXOs)
 * - Has a unique ID (hash of transaction data)
 * 
 * Rules:
 * - Sum of inputs >= Sum of outputs (can't create money!)
 * - Difference goes to miners as fee
 * 
 * @param {array} inputs - Array of inputs
 * @param {array} outputs - Array of outputs
 * @returns {object} - Complete transaction
 */
function createTransaction(inputs, outputs) {
    // TODO: Create transaction
    // 1. Calculate transaction ID (hash of inputs + outputs)
    // 2. Return { id, inputs, outputs, timestamp: Date.now() }
    // 
    // Hint: For ID, hash this: JSON.stringify({ inputs, outputs })
    const id = sha256(JSON.stringify({ inputs, outputs }));
    return { id, inputs, outputs, timestamp: Date.now() };
}

/**
 * Exercise 3.4: Calculate Transaction Fee
 * 
 * Fee = Total inputs - Total outputs
 * This goes to the miner who includes your transaction in a block.
 * 
 * Higher fees = faster inclusion in blocks
 * 
 * @param {object} transaction - Transaction to analyze
 * @returns {number} - Fee amount
 */
function calculateTransactionFee(transaction) {
    // TODO: Calculate fee
    // 1. Sum all input amounts
    // 2. Sum all output amounts
    // 3. Return difference
    const totalIn = transaction.inputs.reduce((sum, inp) => sum + inp.amount, 0);
    const totalOut = transaction.outputs.reduce((sum, out) => sum + out.amount, 0);
    const fee = totalIn - totalOut;
    // Round to 8 decimal places (Bitcoin precision)
    // etherium has 18 decimal places
    return Math.round(fee * 100000000) / 100000000;
}

/**
 * Exercise 3.5: Validate a Transaction
 * 
 * A valid transaction must:
 * 1. Have at least one input and one output
 * 2. All amounts must be positive
 * 3. Sum of outputs <= Sum of inputs (can't create money)
 * 4. Transaction ID must be correct
 * 
 * @param {object} transaction - Transaction to validate
 * @returns {boolean} - true if valid
 */
function isValidTransaction(transaction) {
    // TODO: Validate transaction
    // Check all 4 rules above

    if (transaction.inputs.length === 0) return false;
    if (transaction.outputs.length === 0) return false;
    
    // Check all amounts are positive
    if (transaction.inputs.some(inp => inp.amount <= 0)) return false;
    if (transaction.outputs.some(out => out.amount <= 0)) return false;
    
    // Check outputs don't exceed inputs
    if (transaction.inputs.reduce((sum, inp) => sum + inp.amount, 0) < transaction.outputs.reduce((sum, out) => sum + out.amount, 0)) return false;
    
    // Check transaction ID is correct
    if (transaction.id !== sha256(JSON.stringify({ inputs: transaction.inputs, outputs: transaction.outputs }))) return false;

    return true;
}

/**
 * Exercise 3.6: UTXO Set Management
 * 
 * The UTXO set is a database of all unspent outputs.
 * When processing a transaction:
 * 1. Remove consumed inputs from UTXO set
 * 2. Add new outputs to UTXO set
 * 
 * This is how Bitcoin tracks who owns what!
 */
function createUTXOSet() {
    // UTXO set: Map of "txId:outputIndex" -> output
    const utxos = new Map();
    
    return {
        // Add output to UTXO set
        addUTXO: (txId, outputIndex, output) => {
            const key = `${txId}:${outputIndex}`;
            utxos.set(key, ouput);
        },  
        
        // Remove output from UTXO set (it's been spent)
        removeUTXO: (txId, outputIndex) => {
            const key = `${txId}:${outputIndex}`;
            utxos.delete(key);
        },
        
        // Get specific UTXO
        getUTXO: (txId, outputIndex) => {
            const key = `${txId}:${outputIndex}`;
            return utxos.get(key);
        },
        
        // Check if UTXO exists (unspent)
        hasUTXO: (txId, outputIndex) => {
            const key = `${txId}:${outputIndex}`;
            return utxos.has(key);
        },
        
        // Get all UTXOs for an address
        // TODO: Implement this
        getUTXOsForAddress: (address) => {
            // Return array of { txId, outputIndex, output } for this address
            const result = [];
            for (const [key, ouput] of utxos.entries()) {
                if (output.address === address) {
                    const [txId, outputIndex] = key.split(':');
                    result.push({ txId, outputIndex: parseInt(outputIndex), output });
                }
            }
            return result;
        },
        
        // Calculate total balance for address
        // TODO: Implement this
        getBalance: (address) => {
            // Sum all UTXO amounts for this address
            let balance = 0;
            for (const [key, output] of utxos.entries()) {
                if (output.address === address) {
                    balance += output.amount;
                }
            }
            return balance;
        },
        
        // Process a transaction (update UTXO set)
        // TODO: Implement this
        processTransaction: (transaction) => {
            // 1. Verify all inputs exist in UTXO set
            // 2. Remove consumed inputs
            // 3. Add new outputs
            // Return true if successful

            // Check all inputs exist
            for (const inp of transaction.inputs) {
                const key = `${inp.txId}:${inp.outputIndex}`;
                if (!utxos.has(key)) {
                    return false;
                }
            }

            // Remove consumed inputs
            for (const inp of transaction.inputs) {
                const key = `${inp.txId}:${inp.outputIndex}`;
                utxos.delete(key);
            }

            // Add new outputs
            for (let i = 0; i < transaction.outputs.length; i++) {
                const key = `${transaction.id}:${i}`;
                utxos.set(key, transaction.outputs[i]);
            }

            return true;
        }
    };
}

/**
 * Exercise 3.7: Build a Transaction (Helper)
 * 
 * User-friendly function to send BTC.
 * Automatically:
 * - Selects UTXOs to spend
 * - Creates change output if needed
 * - Calculates fee
 * 
 * @param {object} utxoSet - UTXO set
 * @param {string} fromAddress - Sender
 * @param {string} toAddress - Recipient
 * @param {number} amount - Amount to send
 * @param {number} feePerByte - Fee rate
 * @returns {object} - Built transaction
 */
function buildTransaction(utxoSet, fromAddress, toAddress, amount, feePerByte = 0.0001) {
    // TODO: Build transaction automatically
    // 1. Get all UTXOs for fromAddress
    // 2. Select enough UTXOs to cover amount + fee
    // 3. Create input for each selected UTXO
    // 4. Create output to recipient
    // 5. Create change output if necessary
    // 6. Return transaction

    const availableUTXOs = utxoSet.getUTXOsForAddress(fromAddress);

    availableUTXOs.sort((a, b) => a.output.amount - b.output.amount);

    const estimatedFee = 0.00001;

    const needed = amount + estimatedFee;

    const selectedUTXOs = [];
    let total = 0;

    for (const utxo of availableUTXOs) {
        selectedUTXOs.push(utxo);
        total += utxo.output.amount;
        if (total >= needed) {
            break;
        }
    }
    
    if (total < needed) {
        throw new Error('Insufficient funds');
    }
    
    const inputs = selectedUTXOs.map(utxo => createInput(utxo.txId, utxo.outputIndex, utxo.output.amount, fromAddress));
    const outputs = [createOutput(toAddress, amount)];
    const change = total - amount - estimatedFee;
    if (change > 0.00001) {
        outputs.push(createOutput(fromAddress, change));
    }

    return createTransaction(inputs, outputs);
}

module.exports = {
    createOutput,
    createInput,
    createTransaction,
    calculateTransactionFee,
    isValidTransaction,
    createUTXOSet,
    buildTransaction
};

