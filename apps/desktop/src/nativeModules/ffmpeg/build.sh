#!/bin/bash
# Makes the two libraries. Needs clang, lld and llvm. Takes a folder with Electron's Windows ffmpeg.dll, for its exports.
#
#   ./build.sh <folder>
set -euo pipefail

cd "$(dirname "$0")"

work=$(mktemp -d)
own='av_buffer_ref av_buffer_unref avcodec_find_decoder_by_name'
theirs=$(llvm-readobj --coff-exports "$1/ffmpeg.dll" | sed -n 's/^ *Name: \(av.*\)/\1/p' | sort)

{
  echo 'LIBRARY ffmpeg.dll'
  echo 'EXPORTS'
  for name in $own; do echo "  $name"; done
  for name in $theirs; do echo "  $name = electron_ffmpeg.$name"; done
} > ffmpeg.def

printf 'LIBRARY electron_ffmpeg.dll\nEXPORTS\n  av_malloc\n  av_free\n' > "$work/electron.def"

build() {
  local machine=$1 target=$2 folder=$3

  llvm-lib "/def:$work/electron.def" "/machine:$machine" "/out:$work/electron-$machine.lib" > /dev/null
  clang "--target=$target" -O2 -ffreestanding -fno-stack-protector -Wall -Werror -c ffmpeg.c -o "$work/$machine.obj"

  mkdir -p "$folder"
  lld-link /dll /noentry /nodefaultlib /Brepro "/machine:$machine" /def:ffmpeg.def "/out:$folder/ffmpeg.dll" \
    "/implib:$work/out-$machine.lib" "$work/$machine.obj" "$work/electron-$machine.lib"
}

build x64 x86_64-pc-windows-msvc win32-x64
build arm64 aarch64-pc-windows-msvc win32-arm64
rm -rf "$work"
