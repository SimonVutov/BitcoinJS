const {
    createOutput,
    createInput,
    createTransaction,
    calculateTransactionFee,
    isValidTransaction,
    createUTXOSet,
    buildTransaction
} = require('./03-transactions');

// Test helpers
function assert(condition, message) {
    if (!condition) throw new Error(message || 'Assertion failed');
}

function assertEqual(actual, expected, message = '') {
    if (actual !== expected) {
        throw new Error(`${message}\nExpected: ${expected}\nActual: ${actual}`);
    }
}

console.log('🧪 Testing Bitcoin Transactions & UTXO Model...\n');

// Exercise 3.1: Create Output
console.log('Exercise 3.1: Create Output');
try {
    const output = createOutput('alice', 10);
    assert(output.address === 'alice', 'Output should have address');
    assert(output.amount === 10, 'Output should have amount');
    console.log('✅ 3.1.1: Basic output creation');
    
    const output2 = createOutput('bob', 5.5);
    assert(output2.amount === 5.5, 'Output should handle decimals');
    console.log('✅ 3.1.2: Decimal amounts');
} catch (error) {
    console.log('❌ 3.1:', error.message);
}

// Exercise 3.2: Create Input
console.log('\nExercise 3.2: Create Input');
try {
    const input = createInput('tx123', 0, 10, 'alice');
    assert(input.txId === 'tx123', 'Input should reference transaction');
    assert(input.outputIndex === 0, 'Input should have output index');
    assert(input.amount === 10, 'Input should have amount');
    assert(input.address === 'alice', 'Input should have address');
    console.log('✅ 3.2.1: Basic input creation');
    
    const input2 = createInput('tx456', 2, 7.3, 'bob');
    assert(input2.outputIndex === 2, 'Input should handle any index');
    console.log('✅ 3.2.2: Multiple inputs from same transaction');
} catch (error) {
    console.log('❌ 3.2:', error.message);
}

// Exercise 3.3: Create Transaction
console.log('\nExercise 3.3: Create Transaction');
try {
    const inputs = [createInput('tx0', 0, 10, 'alice')];
    const outputs = [
        createOutput('bob', 6),
        createOutput('alice', 4) // Change back to Alice
    ];
    
    const tx = createTransaction(inputs, outputs);
    assert(tx.id, 'Transaction should have ID');
    assert(tx.inputs.length === 1, 'Transaction should have inputs');
    assert(tx.outputs.length === 2, 'Transaction should have outputs');
    assert(tx.timestamp, 'Transaction should have timestamp');
    console.log('✅ 3.3.1: Basic transaction creation');
    
    // Transaction ID should be deterministic
    const tx2 = createTransaction(inputs, outputs);
    assert(tx.id === tx2.id, 'Same inputs/outputs should give same ID');
    console.log('✅ 3.3.2: Deterministic transaction ID');
    
    // Different transactions should have different IDs
    const inputs2 = [createInput('tx1', 0, 5, 'bob')];
    const outputs2 = [createOutput('charlie', 5)];
    const tx3 = createTransaction(inputs2, outputs2);
    assert(tx.id !== tx3.id, 'Different transactions should have different IDs');
    console.log('✅ 3.3.3: Unique transaction IDs');
} catch (error) {
    console.log('❌ 3.3:', error.message);
}

// Exercise 3.4: Calculate Transaction Fee
console.log('\nExercise 3.4: Calculate Transaction Fee');
try {
    const inputs = [
        createInput('tx0', 0, 10, 'alice'),
        createInput('tx1', 0, 5, 'alice')
    ];
    const outputs = [
        createOutput('bob', 12),
        createOutput('alice', 2.9) // Change
    ];
    const tx = createTransaction(inputs, outputs);
    
    const fee = calculateTransactionFee(tx);
    assert(fee === 0.1, 'Fee should be 15 - 14.9 = 0.1');
    console.log('✅ 3.4.1: Calculate basic fee');
    
    const noFeeInputs = [createInput('tx0', 0, 10, 'alice')];
    const noFeeOutputs = [createOutput('bob', 10)];
    const noFeeTx = createTransaction(noFeeInputs, noFeeOutputs);
    const zeroFee = calculateTransactionFee(noFeeTx);
    assert(zeroFee === 0, 'Zero fee transaction should return 0');
    console.log('✅ 3.4.2: Zero fee transaction');
    
    const highFeeInputs = [createInput('tx0', 0, 10, 'alice')];
    const highFeeOutputs = [createOutput('bob', 5)];
    const highFeeTx = createTransaction(highFeeInputs, highFeeOutputs);
    const highFee = calculateTransactionFee(highFeeTx);
    assert(highFee === 5, 'High fee transaction');
    console.log('✅ 3.4.3: High fee transaction');
} catch (error) {
    console.log('❌ 3.4:', error.message);
}

// Exercise 3.5: Validate Transaction
console.log('\nExercise 3.5: Validate Transaction');
try {
    // Valid transaction
    const validInputs = [createInput('tx0', 0, 10, 'alice')];
    const validOutputs = [createOutput('bob', 9)];
    const validTx = createTransaction(validInputs, validOutputs);
    assert(isValidTransaction(validTx) === true, 'Valid transaction should pass');
    console.log('✅ 3.5.1: Valid transaction');
    
    // No inputs
    const noInputTx = createTransaction([], [createOutput('bob', 5)]);
    assert(isValidTransaction(noInputTx) === false, 'No inputs should fail');
    console.log('✅ 3.5.2: Reject no inputs');
    
    // No outputs
    const noOutputTx = createTransaction([createInput('tx0', 0, 10, 'alice')], []);
    assert(isValidTransaction(noOutputTx) === false, 'No outputs should fail');
    console.log('✅ 3.5.3: Reject no outputs');
    
    // Negative amount
    const negativeInputs = [createInput('tx0', 0, 10, 'alice')];
    const negativeOutputs = [createOutput('bob', -5)];
    const negativeTx = createTransaction(negativeInputs, negativeOutputs);
    assert(isValidTransaction(negativeTx) === false, 'Negative amount should fail');
    console.log('✅ 3.5.4: Reject negative amounts');
    
    // Output > Input (creating money)
    const inflationInputs = [createInput('tx0', 0, 10, 'alice')];
    const inflationOutputs = [createOutput('bob', 20)];
    const inflationTx = createTransaction(inflationInputs, inflationOutputs);
    assert(isValidTransaction(inflationTx) === false, 'Creating money should fail');
    console.log('✅ 3.5.5: Reject money creation');
    
    // Corrupted transaction ID
    const corruptedTx = createTransaction(validInputs, validOutputs);
    corruptedTx.id = 'fake-hash';
    assert(isValidTransaction(corruptedTx) === false, 'Corrupted ID should fail');
    console.log('✅ 3.5.6: Reject corrupted transaction ID');
} catch (error) {
    console.log('❌ 3.5:', error.message);
}

// Exercise 3.6: UTXO Set Management
console.log('\nExercise 3.6: UTXO Set Management');
try {
    const utxoSet = createUTXOSet();
    
    // Add UTXO
    const output1 = createOutput('alice', 10);
    utxoSet.addUTXO('tx0', 0, output1);
    assert(utxoSet.hasUTXO('tx0', 0) === true, 'Should have UTXO');
    console.log('✅ 3.6.1: Add UTXO');
    
    // Get UTXO
    const retrieved = utxoSet.getUTXO('tx0', 0);
    assert(retrieved.address === 'alice', 'Should retrieve UTXO');
    assert(retrieved.amount === 10, 'Should have correct amount');
    console.log('✅ 3.6.2: Get UTXO');
    
    // Remove UTXO
    utxoSet.removeUTXO('tx0', 0);
    assert(utxoSet.hasUTXO('tx0', 0) === false, 'UTXO should be removed');
    console.log('✅ 3.6.3: Remove UTXO');
    
    // Add multiple UTXOs for testing
    utxoSet.addUTXO('tx1', 0, createOutput('alice', 10));
    utxoSet.addUTXO('tx1', 1, createOutput('bob', 5));
    utxoSet.addUTXO('tx2', 0, createOutput('alice', 7));
    utxoSet.addUTXO('tx3', 0, createOutput('charlie', 3));
    
    // Get UTXOs for address
    const aliceUTXOs = utxoSet.getUTXOsForAddress('alice');
    assert(aliceUTXOs.length === 2, 'Alice should have 2 UTXOs');
    assert(aliceUTXOs[0].output.address === 'alice', 'UTXO should be for Alice');
    console.log('✅ 3.6.4: Get UTXOs for address');
    
    // Calculate balance
    const aliceBalance = utxoSet.getBalance('alice');
    assert(aliceBalance === 17, 'Alice balance should be 10 + 7 = 17');
    const bobBalance = utxoSet.getBalance('bob');
    assert(bobBalance === 5, 'Bob balance should be 5');
    console.log('✅ 3.6.5: Calculate balance');
    
    // Process transaction
    const inputs = [createInput('tx1', 0, 10, 'alice')];
    const outputs = [
        createOutput('bob', 6),
        createOutput('alice', 4)
    ];
    const tx = createTransaction(inputs, outputs);
    
    const success = utxoSet.processTransaction(tx);
    assert(success === true, 'Transaction should be processed');
    assert(utxoSet.hasUTXO('tx1', 0) === false, 'Input should be spent');
    assert(utxoSet.hasUTXO(tx.id, 0) === true, 'Output 0 should be added');
    assert(utxoSet.hasUTXO(tx.id, 1) === true, 'Output 1 should be added');
    console.log('✅ 3.6.6: Process transaction');
    
    // Try to spend non-existent UTXO
    const badInputs = [createInput('tx999', 0, 10, 'alice')];
    const badOutputs = [createOutput('bob', 10)];
    const badTx = createTransaction(badInputs, badOutputs);
    const badSuccess = utxoSet.processTransaction(badTx);
    assert(badSuccess === false, 'Should reject non-existent input');
    console.log('✅ 3.6.7: Reject double-spend');
} catch (error) {
    console.log('❌ 3.6:', error.message);
}

// Exercise 3.7: Build Transaction (Helper)
console.log('\nExercise 3.7: Build Transaction Helper');
try {
    const utxoSet = createUTXOSet();
    
    // Setup: Alice has 2 UTXOs
    utxoSet.addUTXO('tx1', 0, createOutput('alice', 10));
    utxoSet.addUTXO('tx2', 0, createOutput('alice', 5));
    
    // Alice sends 7 BTC to Bob
    const tx = buildTransaction(utxoSet, 'alice', 'bob', 7);
    
    assert(tx !== null, 'Should build transaction');
    assert(isValidTransaction(tx), 'Built transaction should be valid');
    
    // Check outputs
    const bobOutput = tx.outputs.find(o => o.address === 'bob');
    assert(bobOutput, 'Should have output to Bob');
    assert(bobOutput.amount === 7, 'Bob should receive 7 BTC');
    
    // Check change
    const changeOutput = tx.outputs.find(o => o.address === 'alice');
    assert(changeOutput, 'Should have change output to Alice');
    assert(changeOutput.amount > 0, 'Alice should get change');
    
    const fee = calculateTransactionFee(tx);
    assert(fee > 0, 'Should include fee');
    
    console.log('✅ 3.7.1: Build transaction with change');
    
    // Alice sends exact amount (no change needed)
    const utxoSet2 = createUTXOSet();
    utxoSet2.addUTXO('tx1', 0, createOutput('alice', 10));
    
    const exactTx = buildTransaction(utxoSet2, 'alice', 'bob', 9.9999);
    assert(exactTx !== null, 'Should build exact transaction');
    
    const bobOutput2 = exactTx.outputs.find(o => o.address === 'bob');
    assert(bobOutput2.amount === 9.9999, 'Bob should receive exact amount');
    
    console.log('✅ 3.7.2: Build transaction without change');
    
    // Insufficient funds
    const utxoSet3 = createUTXOSet();
    utxoSet3.addUTXO('tx1', 0, createOutput('alice', 5));
    
    try {
        buildTransaction(utxoSet3, 'alice', 'bob', 10);
        assert(false, 'Should throw on insufficient funds');
    } catch (e) {
        assert(e.message.includes('Insufficient'), 'Should throw insufficient funds error');
    }
    console.log('✅ 3.7.3: Reject insufficient funds');
} catch (error) {
    console.log('❌ 3.7:', error.message);
}

console.log('\n✨ All transaction tests complete!\n');
console.log('📚 Key takeaways:');
console.log('1. Bitcoin uses UTXOs, not account balances');
console.log('2. Each transaction consumes inputs and creates outputs');
console.log('3. Change goes back to you as a new UTXO');
console.log('4. Fees incentivize miners to include your transaction');
console.log('5. UTXO set tracks all unspent outputs (who owns what)');
console.log('6. Double-spending is prevented by marking UTXOs as spent\n');

