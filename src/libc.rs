//! The allocator half of the minimal libc that Oniguruma links against on
//! wasm32-unknown-unknown: `malloc` and friends on top of Rust's allocator,
//! so that C and Rust share one heap. Each block starts with a header that
//! holds its size, which `free` and `realloc` need.

use std::alloc::{alloc, alloc_zeroed, dealloc, realloc as grow, Layout};
use std::ffi::c_void;
use std::ptr::null_mut;

/// The alignment `malloc` guarantees, and the size of the header.
const ALIGN: usize = 16;

fn layout(size: usize) -> Option<Layout> {
    Layout::from_size_align(size.checked_add(ALIGN)?, ALIGN).ok()
}

/// # Safety
/// `ptr` must come from this allocator.
unsafe fn header(ptr: *mut c_void) -> (*mut u8, Layout) {
    let base = ptr.cast::<u8>().sub(ALIGN);
    let size = base.cast::<usize>().read();
    (base, Layout::from_size_align_unchecked(size + ALIGN, ALIGN))
}

unsafe fn finish(base: *mut u8, size: usize) -> *mut c_void {
    if base.is_null() {
        return null_mut();
    }
    base.cast::<usize>().write(size);
    base.add(ALIGN).cast()
}

#[no_mangle]
pub unsafe extern "C" fn malloc(size: usize) -> *mut c_void {
    match layout(size) {
        Some(layout) => finish(alloc(layout), size),
        None => null_mut(),
    }
}

#[no_mangle]
pub unsafe extern "C" fn calloc(count: usize, size: usize) -> *mut c_void {
    match count.checked_mul(size).and_then(|n| Some((n, layout(n)?))) {
        Some((n, layout)) => finish(alloc_zeroed(layout), n),
        None => null_mut(),
    }
}

#[no_mangle]
pub unsafe extern "C" fn realloc(ptr: *mut c_void, size: usize) -> *mut c_void {
    if ptr.is_null() {
        return malloc(size);
    }
    if layout(size).is_none() {
        return null_mut();
    }
    let (base, old) = header(ptr);
    finish(grow(base, old, size + ALIGN), size)
}

#[no_mangle]
pub unsafe extern "C" fn free(ptr: *mut c_void) {
    if !ptr.is_null() {
        let (base, layout) = header(ptr);
        dealloc(base, layout);
    }
}

#[no_mangle]
pub extern "C" fn abort() -> ! {
    std::process::abort()
}
