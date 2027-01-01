# @discord/dave

End-to-end encryption for calls. `src/wasm` has [libdave](https://github.com/discord/libdave), Discord's own library for it, built for the browser. You don't have to build it to work on the client.

The one that's here is from commit `b5463c4`, built with Emscripten 6.0.12. The licenses of everything in it are in `src/wasm/LICENSES.txt`.

To update it, run `make wasm` in the `cpp` folder of libdave, as its own workflow does, with two changes:

- Compile and link libdave and mlspp with `-fwasm-exceptions`. Without it, one broken message ends encryption until the page is reloaded.
- Link with `-sDYNAMIC_EXECUTION=0`, because the desktop app doesn't run code from strings.

Then copy `libdave.js`, `libdave.wasm` and `libdave.d.ts` from the build folder to `src/wasm`.
