set -eu
cat compiler/clang.part-* > dist/vendor/assets/bin/clang.wasm.gz
sha256sum -c compiler/checksum
