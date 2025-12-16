"use strict";

// 导入打包好的 protobuf（与原项目一致）
const protobuf = require("./dist/protobuf");

// 添加 Rust 高性能实现（你的新功能）
let rustAvailable = false;
let RustReader, RustWriter;

try {
    RustReader = require('./rust/src/bindings/reader. js');
    RustWriter = require('./rust/src/bindings/writer.js');
    rustAvailable = true;
    console.log('[Protobuf] Using Rust high-performance implementation');
} catch (err) {
    console.log('[Protobuf] Rust module not available, using JavaScript implementation');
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
            protobuf. Reader = RustReader;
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
}

module.exports = protobuf;