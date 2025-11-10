/**
 * Lesson 1: Hashing & Proof of Work
 * 
 * Bitcoin uses SHA-256 hashing for:
 * 1. Creating unique block IDs
 * 2. Proof of work (mining)
 * 3. Transaction IDs
 * 
 * You'll implement the core mining algorithm here.
 */

const crypto = require('crypto');

/**
 * Exercise 1.1: Implement SHA-256 hashing
 * 
 * Create a function that takes any data and returns its SHA-256 hash.
 * 
 * Bitcoin hashes everything - blocks, transactions, addresses.
 * Hash properties:
 * - Same input = same output (deterministic)
 * - Any change = completely different output
 * - One-way (can't reverse)
 * - Fixed size output (256 bits = 64 hex chars)
 * 
 * @param {string} data - Data to hash
 * @returns {string} - Hex string of SHA-256 hash
 */
function sha256(data) {
    // TODO: Use crypto.createHash('sha256') to hash the data
    // Return the hash as a hexadecimal string
    return crypto.createHash('sha256').update(data).digest('hex');
}

/**
 * Exercise 1.2: Implement Proof of Work
 * 
 * Mining = finding a hash that meets difficulty requirements
 * 
 * In Bitcoin:
 * - Miners try different nonce values
 * - Hash block data + nonce
 * - Check if hash starts with enough zeros (difficulty)
 * - If not, try next nonce
 * - This is EXPENSIVE - requires tons of computation
 * 
 * Example:
 * Data: "Hello World"
 * Difficulty: 4 (need 4 leading zeros)
 * Try nonce 0: hash = "a591a6..." ❌ (no leading zeros)
 * Try nonce 1: hash = "f8a3d2..." ❌
 * ...
 * Try nonce 4250: hash = "0000b3..." ✓ (4 leading zeros!)
 * 
 * @param {string} data - Block data to mine
 * @param {number} difficulty - Number of leading zeros required
 * @returns {object} - { nonce, hash, attempts }
 */
function mineBlock(data, difficulty) {
    // TODO: Implement proof of work
    // 1. Start with nonce = 0
    // 2. Create target string (difficulty zeros: "0000" for difficulty 4)
    // 3. Loop:
    //    - Hash data + nonce
    //    - Check if hash starts with target zeros
    //    - If yes, return { nonce, hash, attempts }
    //    - If no, increment nonce and try again

    let nonce = 0;
    const target = '0'.repeat(difficulty);

    while (true) {
        const hash = sha256(data + nonce);
        const attempts = nonce + 1;
        if (hash.startsWith(target)) {
            return { nonce, hash, attempts };
        }
        nonce++;
    }
}

/**
 * Exercise 1.3: Calculate Mining Difficulty
 * 
 * Bitcoin adjusts difficulty every 2016 blocks to maintain
 * ~10 minute block times.
 * 
 * If blocks are mined too fast → increase difficulty
 * If blocks are mined too slow → decrease difficulty
 * 
 * @param {number} timeExpected - Expected time (seconds)
 * @param {number} timeActual - Actual time taken (seconds)
 * @param {number} currentDifficulty - Current difficulty
 * @returns {number} - New difficulty
 */
function adjustDifficulty(timeExpected, timeActual, currentDifficulty) {
    // TODO: Implement difficulty adjustment
    // If actual time < expected time → increase difficulty (harder)
    // If actual time > expected time → decrease difficulty (easier)
    // 
    // Simple rule:
    // - If blocks mined 2x too fast, increase difficulty by 1
    // - If blocks mined 2x too slow, decrease difficulty by 1
    // - Otherwise keep same
    if (timeActual <= timeExpected / 2) {
        return currentDifficulty + 1;
    } else if (timeActual >= timeExpected * 2) {
        return currentDifficulty - 1;
    } else {
        return currentDifficulty;
    }
}

/**
 * Exercise 1.4: Verify Proof of Work
 * 
 * Given a nonce and hash, verify it's valid for the difficulty.
 * This is FAST - just one hash operation.
 * 
 * Mining is hard (many attempts), verification is easy (one check).
 * This asymmetry is crucial to Bitcoin's security.
 * 
 * @param {string} data - Block data
 * @param {number} nonce - Nonce that was found
 * @param {string} hash - Hash that was found
 * @param {number} difficulty - Required difficulty
 * @returns {boolean} - true if valid
 */
function verifyProofOfWork(data, nonce, hash, difficulty) {
    // TODO: Verify proof of work
    // 1. Rehash data + nonce
    // 2. Check if result matches provided hash
    // 3. Check if hash starts with required zeros
    // Return true only if both checks pass

    rehashed = sha256(data + nonce);
    const target = '0'.repeat(difficulty);
    return rehashed === hash && hash.startsWith(target);
}

// Export for testing
module.exports = {
    sha256,
    mineBlock,
    adjustDifficulty,
    verifyProofOfWork
};

