/**
 * Test File for Lesson 1: Hashing & Proof of Work
 * 
 * Run: node test-1-hashing.js
 */

const { sha256, mineBlock, adjustDifficulty, verifyProofOfWork } = require('./01-hashing');

// Simple test framework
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

console.log('\n=== Testing Hashing & Proof of Work ===\n');

// Test 1.1: SHA-256 Hashing
test('1.1: SHA-256 produces correct hash', () => {
    const hash = sha256('Hello World');
    assert(hash === 'a591a6d40bf420404a011733cfb7b190d62c65bf0bcda32b57b277d9ad9f146e', 
        'Hash should match expected value');
    assert(hash.length === 64, 'SHA-256 hash should be 64 hex characters');
});

test('1.1: SHA-256 is deterministic', () => {
    const hash1 = sha256('test');
    const hash2 = sha256('test');
    assert(hash1 === hash2, 'Same input should produce same hash');
});

test('1.1: SHA-256 changes with different input', () => {
    const hash1 = sha256('test');
    const hash2 = sha256('Test'); // Capital T
    assert(hash1 !== hash2, 'Different input should produce different hash');
});

// Test 1.2: Mining
test('1.2: mineBlock finds valid nonce (difficulty 3)', () => {
    console.log('  Mining with difficulty 3 (this takes a moment)...');
    const result = mineBlock('Hello Bitcoin', 3);
    assert(result.nonce !== undefined, 'Should return nonce');
    assert(result.hash !== undefined, 'Should return hash');
    assert(result.hash.startsWith('000'), 'Hash should start with 000');
    console.log(`  Found nonce ${result.nonce} after ${result.attempts} attempts`);
});

test('1.2: mineBlock finds valid nonce (difficulty 4)', () => {
    console.log('  Mining with difficulty 4 (this takes longer)...');
    const result = mineBlock('Bitcoin Block #1', 4);
    assert(result.hash.startsWith('0000'), 'Hash should start with 0000');
    console.log(`  Found nonce ${result.nonce} after ${result.attempts} attempts`);
});

// Test 1.3: Difficulty Adjustment
test('1.3: adjustDifficulty increases when blocks are fast', () => {
    const newDiff = adjustDifficulty(600, 300, 4); // Expected 600s, actual 300s (2x fast)
    assert(newDiff > 4, 'Difficulty should increase');
});

test('1.3: adjustDifficulty decreases when blocks are slow', () => {
    const newDiff = adjustDifficulty(600, 1200, 4); // Expected 600s, actual 1200s (2x slow)
    assert(newDiff < 4, 'Difficulty should decrease');
});

test('1.3: adjustDifficulty stays same when blocks on target', () => {
    const newDiff = adjustDifficulty(600, 600, 4); // Right on target
    assert(newDiff === 4, 'Difficulty should stay same');
});

// Test 1.4: Verification
test('1.4: verifyProofOfWork accepts valid proof', () => {
    const data = 'Test Block';
    const mined = mineBlock(data, 3);
    const valid = verifyProofOfWork(data, mined.nonce, mined.hash, 3);
    assert(valid === true, 'Should verify valid proof');
});

test('1.4: verifyProofOfWork rejects wrong nonce', () => {
    const data = 'Test Block';
    const mined = mineBlock(data, 3);
    const valid = verifyProofOfWork(data, mined.nonce + 1, mined.hash, 3);
    assert(valid === false, 'Should reject wrong nonce');
});

test('1.4: verifyProofOfWork rejects tampered data', () => {
    const data = 'Test Block';
    const mined = mineBlock(data, 3);
    const valid = verifyProofOfWork('Test Block!', mined.nonce, mined.hash, 3);
    assert(valid === false, 'Should reject tampered data');
});

console.log('\n=== All Tests Complete ===\n');

// Bonus: Show mining difficulty exponentially
console.log('Bonus: Mining difficulty growth:');
for (let diff = 1; diff <= 5; diff++) {
    const start = Date.now();
    const result = mineBlock('Difficulty Test', diff);
    const time = Date.now() - start;
    console.log(`  Difficulty ${diff}: ${result.attempts} attempts in ${time}ms`);
}
console.log('\nNotice how attempts grow exponentially! This is why Bitcoin mining uses specialized hardware.\n');

