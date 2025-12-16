"use strict";

// 导入原始 protobuf
import * as protobufBase from "./protobuf";

// Rust 模块引用
let rustAvailable = false;
let RustReader = null;
let RustWriter = null;

// 尝试同步加载 Rust 模块（只在构建时执行）
try {
    // 注意：这里需要在打包时处理
    // 如果 Rust 模块存在，会被打包工具内联
    const readerBinding = require('../rust/src/bindings/reader.js');
    const writerBinding = require('../rust/src/bindings/writer.js');

    RustReader = readerBinding.default || readerBinding;
    RustWriter = writerBinding.default || writerBinding;
    rustAvailable = true;
} catch (err) {
    // Rust 不可用，使用 JS 实现
    rustAvailable = false;
}

// 创建增强的 protobuf 对象
const protobuf = {
    ... protobufBase,

    _originalReader: protobufBase.Reader,
    _originalWriter: protobufBase.Writer,
    _rustAvailable: rustAvailable,

    useRust() {
        if (rustAvailable && RustReader && RustWriter) {
            this.Reader = RustReader;
            this.Writer = RustWriter;
            return true;
        }
        return false;
    },

    useJS() {
        this.Reader = this._originalReader;
        this.Writer = this._originalWriter;
    },

    isUsingRust() {
        return this.Reader === RustReader;
    },

    getImplementation() {
        return this.isUsingRust() ? 'rust' : 'javascript';
    }
};

// 自动启用 Rust（如果可用）
if (rustAvailable) {
    protobuf.useRust();
}

export default protobuf;

// 重新导出所有成员
export const {
    Reader,
    Writer,
    util,
    roots,
    Type,
    Field,
    Enum,
    Root,
    Service,
    Method,
    Message,
    Namespace,
    MapField,
    OneOf
} = protobuf;