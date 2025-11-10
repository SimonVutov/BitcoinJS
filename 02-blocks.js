/**
 * Lesson 2: Blocks & Blockchain
 * 
 * A blockchain is a linked list of blocks, where each block contains:
 * - Block header (metadata)
 * - Transactions (data)
 * - Link to previous block (hash)
 * 
 * This creates an immutable chain - changing any block breaks all subsequent blocks.
 */

const { sha256, mineBlock } = require('./01-hashing');

/**
 * Exercise 2.1: Create a Block
 * 
 * A Bitcoin block contains:
 * - index: Block number in chain
 * - timestamp: When block was created
 * - data: Transactions (simplified as string for now)
 * - previousHash: Hash of previous block (links blocks together)
 * - nonce: Proof of work nonce
 * - hash: This block's hash
 * 
 * The hash is calculated from all other fields.
 * Changing ANY field changes the hash!
 * 
 * @param {number} index - Block number
 * @param {string} data - Block data/transactions
 * @param {string} previousHash - Hash of previous block
 * @param {number} difficulty - Mining difficulty
 * @returns {object} - Complete block
 */
function createBlock(index, data, previousHash, difficulty = 4) {
    // TODO: Implement block creation
    // 1. Create timestamp (Date.now())
    // 2. Create block header string: index + timestamp + data + previousHash
    // 3. Mine the block (find valid nonce and hash)
    // 4. Return block object with all fields:
    //    { index, timestamp, data, previousHash, nonce, hash }

    const timestamp = Date.now();
    const blockHeader = `${index}${timestamp}${data}${previousHash}`;
    const { nonce, hash, attempts } = mineBlock(blockHeader, difficulty);
    return { index, timestamp, data, previousHash, nonce, hash };
}

/**
 * Exercise 2.2: Calculate Block Hash
 * 
 * Hash is calculated from block contents.
 * In Bitcoin, the block header contains:
 * - version, previousHash, merkleRoot, timestamp, difficulty, nonce
 * 
 * We'll simplify: hash(index + timestamp + data + previousHash + nonce)
 * 
 * @param {object} block - Block to hash
 * @returns {string} - Block hash
 */
function calculateBlockHash(block) {
    // TODO: Calculate hash from block contents
    // Concatenate: index + timestamp + data + previousHash + nonce
    // Then hash with SHA-256
    return sha256(`${block.index}${block.timestamp}${block.data}${block.previousHash}${block.nonce}`);
}

/**
 * Exercise 2.3: Validate a Single Block
 * 
 * A valid block must:
 * 1. Have correct hash for its contents
 * 2. Meet difficulty requirement (starts with N zeros)
 * 3. Have valid timestamp (not in future, not too old)
 * 
 * @param {object} block - Block to validate
 * @param {number} difficulty - Required difficulty
 * @returns {boolean} - true if valid
 */
function isValidBlock(block, difficulty) {
    // TODO: Validate block
    // 1. Recalculate hash and compare to block.hash
    // 2. Check hash starts with required zeros
    // 3. Check timestamp is reasonable (not in future)
    // Return true only if all checks pass
    return calculateBlockHash(block) === block.hash && block.hash.startsWith('0'.repeat(difficulty));
}

/**
 * Exercise 2.4: Validate Block Chain Link
 * 
 * Two consecutive blocks are valid if:
 * 1. New block's previousHash matches old block's hash
 * 2. New block's index is old block's index + 1
 * 3. New block's timestamp is after old block's timestamp
 * 
 * This linking is what makes blockchain immutable!
 * 
 * @param {object} newBlock - Newer block
 * @param {object} previousBlock - Previous block
 * @returns {boolean} - true if properly linked
 */
function isValidNewBlock(newBlock, previousBlock) {
    // TODO: Validate the link between blocks
    // Check:
    // 1. previousHash matches
    // 2. index increments by 1
    // 3. timestamp increases

    if (newBlock.previousHash !== previousBlock.hash) return false;
    if (newBlock.index !== previousBlock.index + 1) return false;
    if (newBlock.timestamp <= previousBlock.timestamp) return false;
    return true;
}

/**
 * Exercise 2.5: Create Genesis Block
 * 
 * The first block in a blockchain is special:
 * - Index: 0
 * - previousHash: "0" (no previous block)
 * - Data: Usually contains a message
 * 
 * Bitcoin's genesis block (Jan 3, 2009):
 * "The Times 03/Jan/2009 Chancellor on brink of second bailout for banks"
 * 
 * @param {number} difficulty - Mining difficulty
 * @returns {object} - Genesis block
 */
function createGenesisBlock(difficulty = 4) {
    // TODO: Create the first block
    // index = 0
    // previousHash = "0"
    // data = Your choice! Make it meaningful

    return createBlock(0, "The Times 03/Jan/2009 Chancellor on brink of second bailout for banks", "0", difficulty);
}

/**
 * Exercise 2.6: Build a Blockchain
 * 
 * A blockchain is an array of blocks where each block
 * links to the previous one.
 * 
 * @param {number} difficulty - Mining difficulty
 * @returns {object} - Blockchain with methods
 */
function createBlockchain(difficulty = 4) {
    const chain = [createGenesisBlock(difficulty)];
    
    return {
        // Get the blockchain
        getChain: () => chain,
        
        // Get latest block
        getLatestBlock: () => chain[chain.length - 1],
        
        // Add new block
        // TODO: Implement this
        addBlock: (data) => {
            // 1. Get latest block
            // 2. Create new block with index+1, data, and latest block's hash
            // 3. Validate it links properly
            // 4. Add to chain
            // 5. Return the new block
            
            const latestBlock = chain[chain.length - 1];
            const newBlock = createBlock(latestBlock.index + 1, data, latestBlock.hash);
            if (!isValidNewBlock(newBlock, latestBlock)) return false;
            chain.push(newBlock);
            return newBlock;
        },
        
        // Validate entire chain
        // TODO: Implement this
        isValid: () => {
            // 1. Check genesis block hasn't changed
            // 2. For each block (starting from index 1):
            //    - Validate the block itself
            //    - Validate it links to previous block
            // Return true only if all checks pass

            if (!isValidBlock(chain[0], difficulty)) return false;
            for (let i = 1; i < chain.length; i++) {
                if (!isValidBlock(chain[i], difficulty)) return false;
                if (!isValidNewBlock(chain[i], chain[i - 1])) return false;
            }
            return true;
        }
    };
}

module.exports = {
    createBlock,
    calculateBlockHash,
    isValidBlock,
    isValidNewBlock,
    createGenesisBlock,
    createBlockchain
};

