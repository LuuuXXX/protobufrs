"use strict";

// Try to load native Rust implementation
let NativeReader;
let JSReader;
try {
    const native = require('../index.node');
    NativeReader = native.Reader;
} catch (e) {
    // Native module not available, will use JS fallback
    NativeReader = null;
}

// Load JavaScript fallback implementation
try {
    JSReader = require('../../src/reader.js');
} catch (e) {
    // Fallback not available
    JSReader = null;
}

function Reader(buffer) {
    if (NativeReader) {
        // Use Rust acceleration
        return new NativeReader(buffer);
    } else if (JSReader) {
        // Fallback to pure JS implementation
        return new JSReader(buffer);
    } else {
        // Last resort: minimal implementation
        this.buf = buffer;
        this.pos = 0;
        this.len = buffer.length;
    }
}

Reader.create = function(buffer) {
    if (NativeReader && NativeReader.create) {
        return NativeReader.create(buffer);
    } else if (JSReader && JSReader.create) {
        return JSReader.create(buffer);
    }
    return new Reader(buffer);
};

// Export flag for testing
Reader._useNative = !!NativeReader;

module.exports = Reader;
