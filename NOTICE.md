# Notices

The `@oxmark/oxmark` package is licensed under the Apache License, Version 2.0 (see
`LICENSE`).

Its WebAssembly module is built from these Rust crates, all Apache-2.0:

- [oxmark](https://github.com/oxmark/oxmark), a port of Comark;
- [oxmaid](https://github.com/oxmark/oxmaid), a port of Mermaid;
- [oxlight](https://github.com/oxmark/oxlight), a port of Shiki. Its
  [NOTICE](https://github.com/oxmark/oxlight/blob/main/NOTICE) holds the
  licenses of the code it ports. It runs TextMate grammars on
  [ferroni](https://github.com/sebastian-software/ferroni), a Rust port of
  [Oniguruma](https://github.com/kkos/oniguruma), under the license below.

The GitHub light and dark themes embedded in the module are under the MIT
licenses listed in `assets/themes/LICENSES.md`.

`dist/grammars.bin` packs Shiki's grammars (`tm-grammars`); each keeps its
upstream license, listed in `dist/grammars.bin.NOTICE`.

## ferroni

```text
BSD 2-Clause License

Copyright (c) 2002-2021 K. Kosako <kkosako0@gmail.com> (Oniguruma C original)
Copyright (c) 2026 Sebastian Software GmbH (Rust port)

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions
are met:

1. Redistributions of source code must retain the above copyright
   notice, this list of conditions and the following disclaimer.

2. Redistributions in binary form must reproduce the above copyright
   notice, this list of conditions and the following disclaimer in the
   documentation and/or other materials provided with the distribution.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.

---

Portions of src/scanner.rs (Scanner API design and test cases) are derived
from vscode-oniguruma, used under the MIT License:

  MIT License

  Copyright (c) Microsoft Corporation.

  Permission is hereby granted, free of charge, to any person obtaining a
  copy of this software and associated documentation files (the "Software"),
  to deal in the Software without restriction, including without limitation
  the rights to use, copy, modify, merge, publish, distribute, sublicense,
  and/or sell copies of the Software, and to permit persons to whom the
  Software is furnished to do so, subject to the following conditions:

  The above copyright notice and this permission notice shall be included
  in all copies or substantial portions of the Software.

  THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS
  OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
  FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL
  THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
  LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
  FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER
  DEALINGS IN THE SOFTWARE.
```
