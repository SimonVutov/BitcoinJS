const {
    SECP256K1,
    mod,
    modInverse,
    Point,
    generatePrivateKey,
    generatePublicKey,
    generateKeyPair,
    signMessage,
    verifySignature,
    serializePublicKey,
    createAddress,
    signTransaction,
    verifyTransactionSignature,
    createWallet
} = require('./04-signatures');

const { createTransaction, createInput, createOutput } = require('./03-transactions');
const { sha256 } = require('./01-hashing');

// Test helpers
function assert(condition, message) {
    if (!condition) throw new Error(message || 'Assertion failed');
}

console.log('🔐 Testing Elliptic Curve Cryptography from Scratch...\n');

// Exercise 4.1: Modular Arithmetic
console.log('Exercise 4.1: Modular Arithmetic');
try {
    assert(mod(5n, 3n) === 2n, 'Basic modulo');
    assert(mod(-5n, 3n) === 1n, 'Negative modulo');
    assert(mod(10n, 7n) === 3n, 'Another modulo');
    console.log('✅ 4.1.1: Modulo function');
    
    // Test modular inverse
    const a = 3n;
    const m = 11n;
    const inv = modInverse(a, m);
    assert((a * inv) % m === 1n, 'Modular inverse property');
    console.log('✅ 4.1.2: Modular inverse');
    
    // Test with secp256k1 prime
    const inv2 = modInverse(5n, SECP256K1.p);
    assert(mod(5n * inv2, SECP256K1.p) === 1n, 'Inverse with large prime');
    console.log('✅ 4.1.3: Modular inverse with secp256k1 prime');
} catch (error) {
    console.log('❌ 4.1:', error.message);
}

// Exercise 4.2-4.3: Point Addition
console.log('\nExercise 4.2-4.3: Elliptic Curve Point Operations');
try {
    // Point at infinity
    const O = new Point(null, null);
    assert(O.x === null, 'Infinity point has null x');
    console.log('✅ 4.2.1: Point at infinity');
    
    // Generator point
    const G = new Point(SECP256K1.Gx, SECP256K1.Gy);
    assert(G.x === SECP256K1.Gx, 'Generator point x coordinate');
    console.log('✅ 4.2.2: Create generator point');
    
    // Adding infinity
    const P = new Point(SECP256K1.Gx, SECP256K1.Gy);
    const P_plus_O = P.add(O);
    assert(P_plus_O.equals(P), 'P + O = P');
    console.log('✅ 4.3.1: Point + Infinity = Point');
    
    // Point doubling
    const twoG = G.add(G);
    assert(twoG.x !== null, '2G should be a valid point');
    console.log('✅ 4.3.2: Point doubling (G + G)');
    
    // Point addition
    const threeG = twoG.add(G);
    assert(threeG.x !== null, '3G should be a valid point');
    console.log('✅ 4.3.3: Point addition (2G + G)');
    
    // Verify point is on curve: y² = x³ + 7 (mod p)
    const y2 = mod(twoG.y * twoG.y, SECP256K1.p);
    const x3 = mod(twoG.x * twoG.x * twoG.x + 7n, SECP256K1.p);
    assert(y2 === x3, '2G should be on curve');
    console.log('✅ 4.3.4: Point is on curve');
} catch (error) {
    console.log('❌ 4.2-4.3:', error.message);
}

// Exercise 4.4: Scalar Multiplication
console.log('\nExercise 4.4: Scalar Multiplication');
try {
    const G = new Point(SECP256K1.Gx, SECP256K1.Gy);
    
    // 1 * G = G
    const oneG = G.multiply(1n);
    assert(oneG.equals(G), '1 * G = G');
    console.log('✅ 4.4.1: Multiply by 1');
    
    // 2 * G = G + G
    const twoG_mult = G.multiply(2n);
    const twoG_add = G.add(G);
    assert(twoG_mult.equals(twoG_add), '2 * G = G + G');
    console.log('✅ 4.4.2: Multiply by 2');
    
    // 3 * G
    const threeG = G.multiply(3n);
    assert(threeG.x !== null, '3 * G should be valid');
    console.log('✅ 4.4.3: Multiply by 3');
    
    // Large scalar
    const largeK = 12345n;
    const result = G.multiply(largeK);
    assert(result.x !== null, 'Large scalar multiplication should work');
    console.log('✅ 4.4.4: Large scalar multiplication');
    
    // n * G = O (order of generator)
    // This would be very slow, so we'll skip it
    // const nG = G.multiply(SECP256K1.n);
    // assert(nG.x === null, 'n * G = infinity');
    
} catch (error) {
    console.log('❌ 4.4:', error.message);
}

// Exercise 4.5-4.6: Key Generation
console.log('\nExercise 4.5-4.6: Key Generation');
try {
    // Generate private key
    const privKey = generatePrivateKey();
    assert(privKey > 0n, 'Private key should be positive');
    assert(privKey < SECP256K1.n, 'Private key should be less than n');
    console.log('✅ 4.5.1: Generate private key');
    
    // Generate public key
    const pubKey = generatePublicKey(privKey);
    assert(pubKey.x !== null, 'Public key should be a valid point');
    
    // Verify public key is on curve
    const y2 = mod(pubKey.y * pubKey.y, SECP256K1.p);
    const x3 = mod(pubKey.x * pubKey.x * pubKey.x + 7n, SECP256K1.p);
    assert(y2 === x3, 'Public key should be on curve');
    console.log('✅ 4.6.1: Generate public key from private key');
    
    // Different private keys = different public keys
    const privKey2 = generatePrivateKey();
    const pubKey2 = generatePublicKey(privKey2);
    assert(!pubKey.equals(pubKey2), 'Different keys should produce different public keys');
    console.log('✅ 4.6.2: Unique public keys');
} catch (error) {
    console.log('❌ 4.5-4.6:', error.message);
}

// Exercise 4.7-4.8: ECDSA Signing and Verification
console.log('\nExercise 4.7-4.8: ECDSA Signing & Verification');
try {
    const privKey = generatePrivateKey();
    const pubKey = generatePublicKey(privKey);
    const message = 'Hello Bitcoin!';
    const messageHash = sha256(message);
    
    // Sign message
    const signature = signMessage(messageHash, privKey);
    assert(signature.r > 0n, 'Signature r should be positive');
    assert(signature.s > 0n, 'Signature s should be positive');
    assert(signature.r < SECP256K1.n, 'Signature r should be < n');
    assert(signature.s < SECP256K1.n, 'Signature s should be < n');
    console.log('✅ 4.7.1: Sign message');
    
    // Verify signature
    const valid = verifySignature(messageHash, signature, pubKey);
    assert(valid === true, 'Signature should be valid');
    console.log('✅ 4.8.1: Verify valid signature');
    
    // Wrong message
    const wrongHash = sha256('Wrong message');
    const invalidMessage = verifySignature(wrongHash, signature, pubKey);
    assert(invalidMessage === false, 'Should reject wrong message');
    console.log('✅ 4.8.2: Reject wrong message');
    
    // Wrong public key
    const wrongPrivKey = generatePrivateKey();
    const wrongPubKey = generatePublicKey(wrongPrivKey);
    const invalidKey = verifySignature(messageHash, signature, wrongPubKey);
    assert(invalidKey === false, 'Should reject wrong public key');
    console.log('✅ 4.8.3: Reject wrong public key');
    
    // Tampered signature
    const tamperedSig = { r: signature.r + 1n, s: signature.s };
    const invalidSig = verifySignature(messageHash, tamperedSig, pubKey);
    assert(invalidSig === false, 'Should reject tampered signature');
    console.log('✅ 4.8.4: Reject tampered signature');
} catch (error) {
    console.log('❌ 4.7-4.8:', error.message);
}

// Exercise 4.9: Key Pair Generation
console.log('\nExercise 4.9: Key Pair Generation');
try {
    const keyPair = generateKeyPair();
    assert(keyPair.privateKey > 0n, 'Should have private key');
    assert(keyPair.publicKey.x !== null, 'Should have public key');
    
    // Verify they match
    const derivedPubKey = generatePublicKey(keyPair.privateKey);
    assert(keyPair.publicKey.equals(derivedPubKey), 'Public key should match private key');
    console.log('✅ 4.9.1: Generate key pair');
} catch (error) {
    console.log('❌ 4.9:', error.message);
}

// Exercise 4.10: Public Key Serialization
console.log('\nExercise 4.10: Public Key Serialization');
try {
    const keyPair = generateKeyPair();
    
    // Compressed format
    const compressed = serializePublicKey(keyPair.publicKey, true);
    assert(typeof compressed === 'string', 'Should return string');
    assert(compressed.length === 66, 'Compressed should be 66 chars (33 bytes)');
    assert(compressed.startsWith('02') || compressed.startsWith('03'), 'Should start with 02 or 03');
    console.log('✅ 4.10.1: Compressed public key');
    
    // Uncompressed format
    const uncompressed = serializePublicKey(keyPair.publicKey, false);
    assert(uncompressed.length === 130, 'Uncompressed should be 130 chars (65 bytes)');
    assert(uncompressed.startsWith('04'), 'Should start with 04');
    console.log('✅ 4.10.2: Uncompressed public key');
} catch (error) {
    console.log('❌ 4.10:', error.message);
}

// Exercise 4.11: Create Address
console.log('\nExercise 4.11: Create Bitcoin Address');
try {
    const keyPair = generateKeyPair();
    const address = createAddress(keyPair.publicKey);
    
    assert(typeof address === 'string', 'Address should be string');
    assert(address.length === 40, 'Address should be 40 characters');
    console.log('✅ 4.11.1: Create address');
    
    // Same public key = same address
    const address2 = createAddress(keyPair.publicKey);
    assert(address === address2, 'Same key should give same address');
    console.log('✅ 4.11.2: Deterministic address');
    
    // Different key = different address
    const keyPair2 = generateKeyPair();
    const address3 = createAddress(keyPair2.publicKey);
    assert(address !== address3, 'Different keys should give different addresses');
    console.log('✅ 4.11.3: Unique addresses');
} catch (error) {
    console.log('❌ 4.11:', error.message);
}

// Exercise 4.12-4.13: Transaction Signing
console.log('\nExercise 4.12-4.13: Transaction Signing & Verification');
try {
    const keyPair = generateKeyPair();
    const address = createAddress(keyPair.publicKey);
    
    const inputs = [createInput('tx0', 0, 10, address)];
    const outputs = [createOutput('bob', 9)];
    const transaction = createTransaction(inputs, outputs);
    
    // Sign transaction
    const signedTx = signTransaction(transaction, keyPair.privateKey);
    assert(signedTx.signature, 'Transaction should have signature');
    assert(signedTx.signature.r, 'Signature should have r');
    assert(signedTx.signature.s, 'Signature should have s');
    console.log('✅ 4.12.1: Sign transaction');
    
    // Verify transaction
    const valid = verifyTransactionSignature(signedTx, keyPair.publicKey);
    assert(valid === true, 'Transaction signature should be valid');
    console.log('✅ 4.13.1: Verify transaction signature');
    
    // Tampered transaction
    const tamperedTx = { ...signedTx };
    tamperedTx.outputs = [createOutput('attacker', 9)];
    const invalidTampered = verifyTransactionSignature(tamperedTx, keyPair.publicKey);
    assert(invalidTampered === false, 'Should reject tampered transaction');
    console.log('✅ 4.13.2: Reject tampered transaction');
} catch (error) {
    console.log('❌ 4.12-4.13:', error.message);
}

// Exercise 4.14: Create Wallet
console.log('\nExercise 4.14: Create Wallet');
try {
    const wallet = createWallet();
    
    assert(wallet.privateKey, 'Wallet should have private key');
    assert(wallet.publicKey, 'Wallet should have public key');
    assert(wallet.address, 'Wallet should have address');
    console.log('✅ 4.14.1: Wallet with keys and address');
    
    // Test sign function
    const messageHash = sha256('Test message');
    const signature = wallet.sign(messageHash);
    assert(signature.r && signature.s, 'Wallet should sign messages');
    console.log('✅ 4.14.2: Wallet can sign');
    
    // Test verify function
    const valid = wallet.verify(messageHash, signature);
    assert(valid === true, 'Wallet should verify its own signatures');
    console.log('✅ 4.14.3: Wallet can verify');
    
    // Test signTransaction function
    const inputs = [createInput('tx0', 0, 10, wallet.address)];
    const outputs = [createOutput('bob', 9)];
    const transaction = createTransaction(inputs, outputs);
    const signedTx = wallet.signTransaction(transaction);
    assert(signedTx.signature, 'Wallet should sign transactions');
    console.log('✅ 4.14.4: Wallet can sign transactions');
} catch (error) {
    console.log('❌ 4.14:', error.message);
}

console.log('\n✨ All cryptography tests complete!\n');
console.log('📚 Key takeaways:');
console.log('1. Elliptic curve math: point addition & scalar multiplication');
console.log('2. secp256k1: y² = x³ + 7 (mod p)');
console.log('3. Private key: random number, Public key: privateKey * G');
console.log('4. ECDSA: sign with private key, verify with public key');
console.log('5. Bitcoin addresses: hash of public key');
console.log('6. Modular arithmetic is essential for all operations\n');
console.log('🎉 You just implemented Bitcoin\'s cryptography from scratch!');
