/**
 * Lesson 4: Elliptic Curve Cryptography & ECDSA from Scratch
 * 
 * We're implementing Bitcoin's cryptography from the ground up!
 * 
 * Bitcoin uses:
 * - Elliptic Curve: secp256k1
 * - Signature Algorithm: ECDSA (Elliptic Curve Digital Signature Algorithm)
 * 
 * You'll implement:
 * 1. Modular arithmetic
 * 2. Elliptic curve point operations
 * 3. Scalar multiplication
 * 4. Key generation
 * 5. ECDSA signing
 * 6. ECDSA verification
 * 
 * This is the REAL Bitcoin cryptography!
 */

const crypto = require('crypto');
const { sha256 } = require('./01-hashing');

/**
 * secp256k1 Curve Parameters
 * 
 * Elliptic curve equation: y² = x³ + 7 (mod p)
 * 
 * These are the exact parameters Bitcoin uses.
 */
const SECP256K1 = {
    // Prime field
    p: BigInt('0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEFFFFFC2F'),
    
    // Curve coefficients (y² = x³ + ax + b)
    a: BigInt(0),
    b: BigInt(7),
    
    // Generator point G (base point)
    Gx: BigInt('0x79BE667EF9DCBBAC55A06295CE870B07029BFCDB2DCE28D959F2815B16F81798'),
    Gy: BigInt('0x483ADA7726A3C4655DA4FBFC0E1108A8FD17B448A68554199C47D08FFB10D4B8'),
    
    // Order of G (number of points)
    n: BigInt('0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141')
};

/**
 * Exercise 4.1: Modular Arithmetic
 * 
 * All operations on secp256k1 are done modulo p (for coordinates) or n (for scalars).
 * 
 * JavaScript's % operator doesn't work correctly for negative numbers,
 * so we need a proper modulo function.
 */

function mod(a, m) {
    // TODO: Implement proper modulo
    // Handle negative numbers correctly
    // (a % m + m) % m works, but be careful with BigInt
    return ((a % m) + m) % m;
}

function modInverse(a, m) {
    // TODO: Implement modular inverse using Extended Euclidean Algorithm
    // Find x such that (a * x) % m === 1
    // 
    // Extended Euclidean Algorithm:
    // If gcd(a, m) = 1, then there exists x, y such that ax + my = 1
    // We want x (which is the inverse of a mod m)
    // 
    // Hint: Use iterative approach:
    // let [old_r, r] = [a, m];
    // let [old_s, s] = [1n, 0n];
    // 
    // while (r !== 0n) {
    //     let quotient = old_r / r;
    //     [old_r, r] = [r, old_r - quotient * r];
    //     [old_s, s] = [s, old_s - quotient * s];
    // }
    // 
    // return mod(old_s, m);
    let [old_r, r] = [a, m];
    let [old_s, s] = [1n, 0n];
    while (r !== 0n) {
        let quotient = old_r / r;
        [old_r, r] = [r, old_r - quotient * r];
        [old_s, s] = [s, old_s - quotient * s];
    }
    return mod(old_s, m);
}

/**
 * Exercise 4.2: Elliptic Curve Point
 * 
 * A point on the elliptic curve has (x, y) coordinates.
 * Special case: Point at infinity (identity element) represented as null.
 */
class Point {
    constructor(x, y) {
        // TODO: Store x and y as BigInt
        // null represents point at infinity
        this.x = x;
        this.y = y;
    }
    
    /**
     * Exercise 4.3: Point Addition
     * 
     * Adding two points on an elliptic curve.
     * 
     * Rules:
     * 1. P + O = P (O is point at infinity)
     * 2. P + (-P) = O
     * 3. If P ≠ Q: draw line through P and Q, find third intersection, reflect
     * 4. If P = Q: use tangent line (point doubling)
     * 
     * Formulas:
     * For P + Q where P ≠ Q:
     *   s = (y2 - y1) / (x2 - x1)  mod p
     *   x3 = s² - x1 - x2  mod p
     *   y3 = s(x1 - x3) - y1  mod p
     * 
     * For P + P (point doubling):
     *   s = (3x1² + a) / (2y1)  mod p
     *   x3 = s² - 2x1  mod p
     *   y3 = s(x1 - x3) - y1  mod p
     */
    add(other) {
        // TODO: Implement point addition
        // Handle all cases:
        // 1. If this is point at infinity, return other
        // 2. If other is point at infinity, return this
        // 3. If this.x === other.x and this.y === -other.y (mod p), return infinity
        // 4. If this.x === other.x and this.y === other.y, use doubling formula
        // 5. Otherwise, use addition formula
        //
        // Remember: Division in modular arithmetic = multiply by inverse
        // a / b (mod p) = a * modInverse(b, p) (mod p)

        if (this.x === null) return other;
        if (other.x === null) return this;
        // Check if points are inverses: P + (-P) = O
        if (this.x === other.x && mod(this.y + other.y, SECP256K1.p) === 0n) {
            return new Point(null, null);
        }
        if (this.x === other.x && this.y === other.y) {
            const numerator = mod(3n * this.x * this.x + SECP256K1.a, SECP256K1.p);
            const denominator = mod(2n * this.y, SECP256K1.p);
            const s = mod(numerator * modInverse(denominator, SECP256K1.p), SECP256K1.p);
            const x3 = mod(s * s - 2n * this.x, SECP256K1.p);
            const y3 = mod(s * (this.x - x3) - this.y, SECP256K1.p);
            return new Point(x3, y3);
        }
        const numerator = mod(other.y - this.y, SECP256K1.p);
        const denominator = mod(other.x - this.x, SECP256K1.p);
        const s = mod(numerator * modInverse(denominator, SECP256K1.p), SECP256K1.p);
        const x3 = mod(s * s - this.x - other.x, SECP256K1.p);
        const y3 = mod(s * (this.x - x3) - this.y, SECP256K1.p);
        return new Point(x3, y3);
    }
    
    /**
     * Exercise 4.4: Scalar Multiplication
     * 
     * Multiply a point by a scalar (integer).
     * This is the core operation in elliptic curve cryptography!
     * 
     * k * P = P + P + P + ... (k times)
     * 
     * Use "double and add" algorithm for efficiency:
     * - If bit is 0: double
     * - If bit is 1: double and add
     * 
     * Example: 13 * P where 13 = 1101 in binary
     * - Start with result = O (infinity)
     * - Bit 1: result = P
     * - Bit 1: result = 2*result + P = 3P
     * - Bit 0: result = 2*result = 6P
     * - Bit 1: result = 2*result + P = 13P
     */
    multiply(scalar) {
        // TODO: Implement scalar multiplication
        // Use double-and-add algorithm
        // 
        // Pseudocode:
        // result = point at infinity
        // addend = this
        // 
        // while (scalar > 0):
        //     if (scalar & 1):  // if bit is 1
        //         result = result.add(addend)
        //     addend = addend.add(addend)  // double
        //     scalar = scalar >> 1  // shift right
        // 
        // return result
        let result = new Point(null, null);
        let addend = this;
        while (scalar > 0n) {
            if (scalar & 1n) {
                result = result.add(addend);
            }
            addend = addend.add(addend);
            scalar = scalar >> 1n;
        }
        return result;
    }
    
    equals(other) {
        if (this.x === null && other.x === null) return true;
        if (this.x === null || other.x === null) return false;
        return this.x === other.x && this.y === other.y;
    }
}

/**
 * Exercise 4.5: Generate Private Key
 * 
 * A private key is just a random number between 1 and n-1.
 * Must be cryptographically secure random!
 */
function generatePrivateKey() {
    // TODO: Generate random private key
    // 1. Generate 32 random bytes
    // 2. Convert to BigInt
    // 3. Make sure it's in range [1, n-1]
    // 4. If not, try again
    // 
    // Use crypto.randomBytes(32)
    // Convert bytes to BigInt: BigInt('0x' + bytes.toString('hex'))
    let privateKey;
    do {
        const bytes = crypto.randomBytes(32);
        privateKey = BigInt('0x' + bytes.toString('hex'));
    } while (privateKey === 0n || privateKey >= SECP256K1.n);
    return privateKey;
}

/**
 * Exercise 4.6: Generate Public Key
 * 
 * Public key = privateKey * G
 * Where G is the generator point
 */
function generatePublicKey(privateKey) {
    // TODO: Generate public key from private key
    // 1. Create Point from G coordinates
    // 2. Multiply by private key
    // 3. Return the point
    const G = new Point(SECP256K1.Gx, SECP256K1.Gy);
    return G.multiply(privateKey);
}

/**
 * Exercise 4.7: ECDSA Signing
 * 
 * Sign a message hash with private key.
 * 
 * Algorithm:
 * 1. z = hash of message (as BigInt)
 * 2. Generate random k in [1, n-1]
 * 3. Calculate point R = k * G
 * 4. r = R.x mod n
 * 5. s = k⁻¹ * (z + r * privateKey) mod n
 * 6. Return (r, s)
 * 
 * If r = 0 or s = 0, try with different k.
 */
function signMessage(messageHash, privateKey) {
    // TODO: Implement ECDSA signing
    // 1. Convert messageHash to BigInt: z = BigInt('0x' + messageHash)
    // 2. Loop until we get valid signature:
    //    a. Generate random k
    //    b. Calculate R = k * G
    //    c. r = R.x mod n
    //    d. If r === 0, continue
    //    e. Calculate s = modInverse(k, n) * (z + r * privateKey) mod n
    //    f. If s === 0, continue
    //    g. Return { r, s }
    const z = BigInt('0x' + messageHash);
    const G = new Point(SECP256K1.Gx, SECP256K1.Gy);
    let r = 0n, s = 0n;
    while (r === 0n || s === 0n) {
        const k = generatePrivateKey();
        const R = G.multiply(k);
        r = mod(R.x, SECP256K1.n);
        if (r === 0n) continue;
        const kInv = modInverse(k, SECP256K1.n);
        s = mod(kInv * (z + r * privateKey), SECP256K1.n);
        if (s === 0n) continue;
        break;
    }
    return { r, s };
}

/**
 * Exercise 4.8: ECDSA Verification
 * 
 * Verify a signature using the public key.
 * 
 * Algorithm:
 * 1. Check r and s are in [1, n-1]
 * 2. z = hash of message
 * 3. w = s⁻¹ mod n
 * 4. u1 = z * w mod n
 * 5. u2 = r * w mod n
 * 6. Calculate point R = u1 * G + u2 * publicKey
 * 7. Verify R.x mod n === r
 */
function verifySignature(messageHash, signature, publicKey) {
    // TODO: Implement ECDSA verification
    // Follow the algorithm above
    // Return true if signature is valid, false otherwise
    const { r, s } = signature;
    if (r <= 0n || r >= SECP256K1.n) return false;
    if (s <= 0n || s >= SECP256K1.n) return false;
    const z = BigInt('0x' + messageHash);
    const w = modInverse(s, SECP256K1.n);
    const u1 = mod(z * w, SECP256K1.n);
    const u2 = mod(r * w, SECP256K1.n);
    const G = new Point(SECP256K1.Gx, SECP256K1.Gy);
    const R = G.multiply(u1).add(publicKey.multiply(u2));
    if (R.x === null) return false;
    return mod(R.x, SECP256K1.n) === r;
}

/**
 * Exercise 4.9: Key Pair Generation
 * 
 * Generate a complete key pair.
 */
function generateKeyPair() {
    // TODO: Generate key pair
    // 1. Generate private key
    // 2. Generate public key from private key
    // 3. Return both
    const privateKey = generatePrivateKey();
    const publicKey = generatePublicKey(privateKey);
    return { privateKey, publicKey };
}

/**
 * Exercise 4.10: Public Key Serialization
 * 
 * Bitcoin uses compressed public key format:
 * - Uncompressed: 0x04 + x (32 bytes) + y (32 bytes) = 65 bytes
 * - Compressed: 0x02/0x03 + x (32 bytes) = 33 bytes
 * 
 * We can recover y from x because y² = x³ + 7
 * We just need to know if y is even (0x02) or odd (0x03)
 */
function serializePublicKey(publicKey, compressed = true) {
    // TODO: Serialize public key
    // If compressed:
    //   prefix = (publicKey.y % 2n === 0n) ? '02' : '03'
    //   return prefix + publicKey.x.toString(16).padStart(64, '0')
    // Else:
    //   return '04' + x + y (both padded to 64 hex chars)
    const x = publicKey.x.toString(16).padStart(64, '0');
    if (compressed) {
        const prefix = (publicKey.y % 2n === 0n) ? '02' : '03';
        return prefix + x;
    } else {
        const y = publicKey.y.toString(16).padStart(64, '0');
        return '04' + x + y;
    }
}

/**
 * Exercise 4.11: Create Bitcoin Address
 * 
 * Bitcoin address (P2PKH - Pay to Public Key Hash):
 * 1. Serialize public key (compressed)
 * 2. SHA-256 hash
 * 3. RIPEMD-160 hash (we'll use SHA-256 again for simplicity)
 * 4. Add version byte (0x00 for mainnet)
 * 5. Take first 40 characters
 */
function createAddress(publicKey) {
    // TODO: Create address from public key
    // 1. Serialize public key (compressed)
    // 2. Hash with SHA-256
    // 3. Hash again with SHA-256
    // 4. Take first 40 characters
    const serialized = serializePublicKey(publicKey, true);
    return sha256(sha256(serialized)).substring(0, 40);
}

/**
 * Exercise 4.12: Sign Transaction
 * 
 * Sign a transaction object.
 */
function signTransaction(transaction, privateKey) {
    // TODO: Sign transaction
    // 1. Create message from transaction inputs and outputs
    // 2. Hash the message with SHA-256
    // 3. Sign the hash
    // 4. Add signature to transaction
    // 5. Return transaction
    const message = JSON.stringify({ inputs: transaction.inputs, outputs: transaction.outputs });
    const messageHash = sha256(message);
    const signature = signMessage(messageHash, privateKey);
    return { ...transaction, signature };
}

/**
 * Exercise 4.13: Verify Transaction Signature
 * 
 * Verify a signed transaction.
 */
function verifyTransactionSignature(transaction, publicKey) {
    // TODO: Verify transaction signature
    // 1. Recreate message
    // 2. Hash it
    // 3. Verify signature
    const message = JSON.stringify({ inputs: transaction.inputs, outputs: transaction.outputs });
    const messageHash = sha256(message);
    return verifySignature(messageHash, transaction.signature, publicKey);
}

/**
 * Exercise 4.14: Create Wallet
 * 
 * A wallet wraps key pair with helper functions.
 */
function createWallet() {
    // TODO: Create wallet
    const { privateKey, publicKey } = generateKeyPair();
    const address = createAddress(publicKey);
    
    const wallet = {
        privateKey,
        publicKey,
        address,
        
        sign: (messageHash) => {
            // TODO: Sign a message hash
            return signMessage(messageHash, wallet.privateKey);
        },
        
        verify: (messageHash, signature) => {
            // TODO: Verify a signature
            return verifySignature(messageHash, signature, wallet.publicKey);
        },
        
        signTransaction: (transaction) => {
            // TODO: Sign a transaction
            return signTransaction(transaction, wallet.privateKey);
        }
    };
    
    return wallet;
}

module.exports = {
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
};
