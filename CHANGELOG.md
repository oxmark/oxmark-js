# Changelog

## [0.5.0](https://github.com/oxmark/oxmark-js/compare/v0.4.1...v0.5.0) (2027-01-02)


### Features

* **mermaid:** draw diagrams like Mermaid 13 ([#29](https://github.com/oxmark/oxmark-js/issues/29)) ([1a8b329](https://github.com/oxmark/oxmark-js/commit/1a8b329f3afa808eb9baa756bfc24a56f8eae124))

## [0.4.1](https://github.com/oxmark/oxmark-js/compare/v0.4.0...v0.4.1) (2026-12-27)


### Bug Fixes

* **deps:** require oxlight 0.3.4 ([#26](https://github.com/oxmark/oxmark-js/issues/26)) ([bcf8710](https://github.com/oxmark/oxmark-js/commit/bcf8710a58af6a6f76e77298b73addd6d1134c38))
* **deps:** require oxmaid 0.7.1 ([#25](https://github.com/oxmark/oxmark-js/issues/25)) ([52bca2c](https://github.com/oxmark/oxmark-js/commit/52bca2c8f93b5beaabeb510eda6576c61b05ebe8))
* **deps:** require oxmark 0.8.1 ([#28](https://github.com/oxmark/oxmark-js/issues/28)) ([95b2a20](https://github.com/oxmark/oxmark-js/commit/95b2a202b080a47e89ebf6a2dd42698f99611dcb))
* keep the WebAssembly module loading in bundled servers and fix the audit findings ([#23](https://github.com/oxmark/oxmark-js/issues/23)) ([f9cb114](https://github.com/oxmark/oxmark-js/commit/f9cb114144d1b9020064978e098126e39cb2c6e3))

## [0.4.0](https://github.com/oxmark/oxmark-js/compare/v0.3.0...v0.4.0) (2026-12-22)


### ⚠ BREAKING CHANGES

* require Node.js 22 or later ([#18](https://github.com/oxmark/oxmark-js/issues/18))

### Bug Fixes

* share the bundled highlighter in browsers and test the security options ([#17](https://github.com/oxmark/oxmark-js/issues/17)) ([cd0938f](https://github.com/oxmark/oxmark-js/commit/cd0938ff0df6006662f78f0912ae2f7ec977c21a))
* update to oxmark 0.8, oxlight 0.3.3 and oxmaid 0.7 ([#21](https://github.com/oxmark/oxmark-js/issues/21)) ([c3a5b83](https://github.com/oxmark/oxmark-js/commit/c3a5b83f1137e7b5b5418c56c0b922244d3f3bb1))


### Build

* require Node.js 22 or later ([#18](https://github.com/oxmark/oxmark-js/issues/18)) ([00cb426](https://github.com/oxmark/oxmark-js/commit/00cb426a2fc4c53f7392d25a7af9030e988fa518))

## [0.3.0](https://github.com/oxmark/oxmark-js/compare/v0.2.0...v0.3.0) (2026-12-14)


### Features

* update to oxmark 0.6 with oxmaid 0.6 ([#14](https://github.com/oxmark/oxmark-js/issues/14)) ([caf0d55](https://github.com/oxmark/oxmark-js/commit/caf0d5587b2d8a54d3068b695210ed234e3c99be))

## [0.2.0](https://github.com/oxmark/oxmark-js/compare/v0.1.0...v0.2.0) (2026-12-13)


### ⚠ BREAKING CHANGES

* building from source needs Rust 1.94.

### Features

* apply Shiki transformers to highlighted code blocks ([#13](https://github.com/oxmark/oxmark-js/issues/13)) ([56888f0](https://github.com/oxmark/oxmark-js/commit/56888f027bd82aa59360176cfb966a806bead0a5))
* highlight with oxlight 0.2 and drop the minimal libc ([#10](https://github.com/oxmark/oxmark-js/issues/10)) ([ef8b0dc](https://github.com/oxmark/oxmark-js/commit/ef8b0dce8c952849bfedc6eaff514c9927260b43))

## 0.1.0 (2026-12-11)


### Features

* publish the package as @oxmark/oxmark ([#7](https://github.com/oxmark/oxmark-js/issues/7)) ([be45121](https://github.com/oxmark/oxmark-js/commit/be45121706b52ba179f675c8246e631cdf54f204))
* render Comark Markdown in JavaScript and TypeScript through WebAssembly ([6e6da4f](https://github.com/oxmark/oxmark-js/commit/6e6da4f9ae93b03dff871c9c0363c25fa22c9d99))
