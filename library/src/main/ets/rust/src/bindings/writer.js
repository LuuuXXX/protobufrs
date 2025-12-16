"use strict";

// Try to load native Rust implementation
let NativeWriter;
let JSWriter;
try {
    const native = require('../index.node');
    NativeWriter = native.Writer;
} catch (e) {
    // Native module not available, will use JS fallback
    NativeWriter = null;
}

// Load JavaScript fallback implementation
try {
    JSWriter = require('../../src/writer.js');
} catch (e) {
    // Fallback not available
    JSWriter = null;
}

function Writer() {
    if (NativeWriter) {
        // Use Rust acceleration
        return new NativeWriter();
    } else if (JSWriter) {
        // Fallback to pure JS implementation
        return new JSWriter();
    } else {
        // Last resort: minimal implementation
        this.len = 0;
        this.buf = [];
    }
}

Writer.create = function() {
    if (NativeWriter && NativeWriter.create) {
        return NativeWriter.create();
    } else if (JSWriter && JSWriter.create) {
        return JSWriter.create();
    }
    return new Writer();
};

// Copy static methods from JS implementation if available
// This ensures compatibility with protobuf.js API
if (JSWriter) {
    // List of known static methods that need to be available
    const staticMethods = ['alloc', '_configure'];
    
    staticMethods.forEach(function(methodName) {
        if (typeof JSWriter[methodName] === 'function') {
            Writer[methodName] = JSWriter[methodName];
        }
    });
    
    // Also copy any other enumerable static properties
    Object.keys(JSWriter).forEach(function(key) {
        if (key !== 'prototype' && key !== 'create' && Writer[key] === undefined) {
            Writer[key] = JSWriter[key];
        }
    });
}

// Export flag for testing
Writer._useNative = !!NativeWriter;

module.exports = Writer;
