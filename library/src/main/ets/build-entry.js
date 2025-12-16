"use strict";

// 导入基础 protobuf
const protobuf = require("./dist/protobuf");

// 尝试加载 Rust 模块
let rustAvailable = false;
let RustReader, RustWriter;

try {
    RustReader = require('./rust/src/bindings/reader.js');
    RustWriter = require('./rust/src/bindings/writer.js');
    rustAvailable = true;
    console.log('[Protobuf Build] Rust bindings included');
} catch (err) {
    console.log('[Protobuf Build] Building without Rust acceleration');
}

// 如果 Rust 可用，覆盖 Reader 和 Writer
if (rustAvailable) {
    protobuf._originalReader = protobuf.Reader;
    protobuf._originalWriter = protobuf.Writer;

    protobuf.Reader = RustReader;
    protobuf.Writer = RustWriter;

    // 运行时切换函数
    protobuf.useRust = function() {
        if (rustAvailable) {
            protobuf.Reader = RustReader;
            protobuf.Writer = RustWriter;
            return true;
        }
        return false;
    };

    protobuf.useJS = function() {
        protobuf.Reader = protobuf._originalReader;
        protobuf.Writer = protobuf._originalWriter;
    };

    protobuf.isUsingRust = function() {
        return protobuf.Reader === RustReader;
    };

    protobuf.getImplementation = function() {
        return protobuf.isUsingRust() ? 'rust' : 'javascript';
    };
}

module.exports = protobuf;