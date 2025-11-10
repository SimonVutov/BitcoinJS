/**
 * Test File for Lesson 2: Blocks & Blockchain
 * 
 * Run: node test-2-blocks.js
 */

const {
    createBlock,
    calculateBlockHash,
    isValidBlock,
    isValidNewBlock,
    createGenesisBlock,
    createBlockchain
} = require('./02-blocks');

function test(name, fn) {
    try {
        fn();
        console.log(`✓ ${name}`);
    } catch (error) {
        console.log(`✗ ${name}`);
        console.log(`  Error: ${error.message}`);
    }
}

function assert(condition, message) {
    if (!condition) throw new Error(message || 'Assertion failed');
}

console.log('\n=== Testing Blocks & Blockchain ===\n');

// Test 2.1: Block Creation
test('2.1: createBlock creates valid block', () => {
    console.log('  Creating block (mining with difficulty 4)...');
    const block = createBlock(1, 'Block #1 data', '00000abc123', 4);
    assert(block.index === 1, 'Should have correct index');
    assert(block.data === 'Block #1 data', 'Should have correct data');
    assert(block.previousHash === '00000abc123', 'Should have correct previousHash');
    assert(block.hash, 'Should have hash');
    assert(block.nonce !== undefined, 'Should have nonce');
    assert(block.timestamp, 'Should have timestamp');
    console.log(`  Block mined with nonce ${block.nonce}`);
});

test('2.1: Block hash starts with required zeros', () => {
    const block = createBlock(1, 'Test', '0000', 3);
    assert(block.hash.startsWith('000'), 'Hash should start with 000');
});

// Test 2.2: Hash Calculation
test('2.2: calculateBlockHash produces correct hash', () => {
    const block = createBlock(1, 'Test data', '00000abc', 4);
    const recalculated = calculateBlockHash(block);
    assert(recalculated === block.hash, 'Recalculated hash should match');
});

test('2.2: Changing data changes hash', () => {
    const block = createBlock(1, 'Original', '0000', 4);
    const originalHash = block.hash;
    block.data = 'Modified';
    const newHash = calculateBlockHash(block);
    assert(originalHash !== newHash, 'Modified block should have different hash');
});

// Test 2.3: Block Validation
test('2.3: isValidBlock accepts valid block', () => {
    const block = createBlock(1, 'Valid block', '0000', 4);
    assert(isValidBlock(block, 4) === true, 'Should validate correct block');
});

test('2.3: isValidBlock rejects tampered block', () => {
    const block = createBlock(1, 'Original', '0000', 4);
    block.data = 'Tampered!'; // Change data without re-mining
    assert(isValidBlock(block, 4) === false, 'Should reject tampered block');
});

test('2.3: isValidBlock rejects block with future timestamp', () => {
    const block = createBlock(1, 'Test', '0000', 4);
    block.timestamp = Date.now() + 100000; // Future timestamp
    block.hash = calculateBlockHash(block); // Recalculate with new timestamp
    assert(isValidBlock(block, 4) === false, 'Should reject future timestamp');
});

// Test 2.4: Chain Validation
test('2.4: isValidNewBlock accepts properly linked blocks', () => {
    const block1 = createBlock(0, 'Block 0', '0', 4);
    const block2 = createBlock(1, 'Block 1', block1.hash, 4);
    assert(isValidNewBlock(block2, block1) === true, 'Should accept valid link');
});

test('2.4: isValidNewBlock rejects wrong previousHash', () => {
    const block1 = createBlock(0, 'Block 0', '0', 4);
    const block2 = createBlock(1, 'Block 1', 'wrong_hash', 4);
    assert(isValidNewBlock(block2, block1) === false, 'Should reject wrong previousHash');
});

test('2.4: isValidNewBlock rejects wrong index', () => {
    const block1 = createBlock(0, 'Block 0', '0', 4);
    const block2 = createBlock(5, 'Block 5', block1.hash, 4); // Skipped blocks
    assert(isValidNewBlock(block2, block1) === false, 'Should reject index skip');
});

// Test 2.5: Genesis Block
test('2.5: createGenesisBlock creates first block', () => {
    const genesis = createGenesisBlock(4);
    assert(genesis.index === 0, 'Genesis should have index 0');
    assert(genesis.previousHash === '0', 'Genesis should have no previous hash');
    assert(genesis.hash, 'Genesis should have hash');
    console.log(`  Genesis block data: "${genesis.data}"`);
});

// Test 2.6: Full Blockchain
test('2.6: createBlockchain creates chain with genesis', () => {
    const blockchain = createBlockchain(4);
    const chain = blockchain.getChain();
    assert(chain.length === 1, 'Should start with genesis block');
    assert(chain[0].index === 0, 'First block should be genesis');
});

test('2.6: addBlock adds valid block to chain', () => {
    console.log('  Building blockchain (mining 3 blocks)...');
    const blockchain = createBlockchain(4);
    blockchain.addBlock('Block #1');
    blockchain.addBlock('Block #2');
    blockchain.addBlock('Block #3');
    const chain = blockchain.getChain();
    assert(chain.length === 4, 'Should have 4 blocks (genesis + 3)');
    console.log(`  Chain has ${chain.length} blocks`);
});

test('2.6: Blockchain properly links blocks', () => {
    const blockchain = createBlockchain(4);
    blockchain.addBlock('First');
    blockchain.addBlock('Second');
    const chain = blockchain.getChain();
    assert(chain[1].previousHash === chain[0].hash, 'Block 1 should link to genesis');
    assert(chain[2].previousHash === chain[1].hash, 'Block 2 should link to block 1');
});

test('2.6: isValid accepts valid blockchain', () => {
    const blockchain = createBlockchain(4);
    blockchain.addBlock('Block 1');
    blockchain.addBlock('Block 2');
    assert(blockchain.isValid() === true, 'Valid blockchain should pass validation');
});

test('2.6: isValid detects tampered block', () => {
    const blockchain = createBlockchain(4);
    blockchain.addBlock('Original');
    const chain = blockchain.getChain();
    chain[1].data = 'Tampered!'; // Tamper with block data
    assert(blockchain.isValid() === false, 'Should detect tampering');
});

test('2.6: isValid detects broken chain link', () => {
    const blockchain = createBlockchain(4);
    blockchain.addBlock('Block 1');
    blockchain.addBlock('Block 2');
    const chain = blockchain.getChain();
    chain[1].previousHash = 'wrong_hash'; // Break the link
    assert(blockchain.isValid() === false, 'Should detect broken link');
});

console.log('\n=== All Tests Complete ===\n');

// Bonus: Show immutability
console.log('Bonus: Demonstrating blockchain immutability:');
const blockchain = createBlockchain(3); // Lower difficulty for speed
blockchain.addBlock('Transaction: Alice -> Bob 5 BTC');
blockchain.addBlock('Transaction: Bob -> Charlie 3 BTC');
blockchain.addBlock('Transaction: Charlie -> Alice 1 BTC');

console.log('\nOriginal blockchain:');
blockchain.getChain().forEach(block => {
    console.log(`  Block ${block.index}: ${block.data.substring(0, 30)}... (${block.hash.substring(0, 10)}...)`);
});

console.log('\nValid?', blockchain.isValid());

console.log('\nTampering with Block 1...');
blockchain.getChain()[1].data = 'Transaction: Alice -> Hacker 5 BTC';
console.log('Valid?', blockchain.isValid(), '← Tamper detected!');

console.log('\nThis is why blockchain is immutable - any change is immediately detected!\n');

