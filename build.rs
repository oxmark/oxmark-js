//! On wasm32, compiles the C half of the minimal libc that Oniguruma (in
//! oxlight) links against. See `libc/README.md`.

fn main() {
    println!("cargo:rerun-if-changed=libc");
    if std::env::var("CARGO_CFG_TARGET_ARCH").as_deref() != Ok("wasm32") {
        return;
    }
    cc::Build::new()
        .file("libc/libc.c")
        .include("libc/include")
        .flag("-ffreestanding")
        .compile("oxmark_js_libc");
}
