// full library entry point.

"use strict";

// 尝试加载 Rust 高性能实现
let rustAvailable = false;
let RustReader, RustWriter;

try {
    RustReader = require('../rust/src/bindings/reader. js');
    RustWriter = require('../rust/src/bindings/writer.js');
    rustAvailable = true;
    console.log('[Protobuf] Using Rust high-performance implementation');
} catch (err) {
    console.log('[Protobuf] Rust module not available, using JavaScript implementation');
}

// 导出标准模块
var protobuf = exports;

// ...  (保留原有的导出代码)
protobuf.Reader = require("./reader");
protobuf.Writer = require("./writer");
// ... 其他导出

// 如果 Rust 可用，覆盖 Reader 和 Writer
if (rustAvailable) {
    protobuf._originalReader = protobuf.Reader;
    protobuf._originalWriter = protobuf.Writer;

    protobuf.Reader = RustReader;
    protobuf.Writer = RustWriter;

    // 添加运行时切换函数
    protobuf.useRust = function() {
        if (rustAvailable) {
            protobuf.Reader = RustReader;
            protobuf. Writer = RustWriter;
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