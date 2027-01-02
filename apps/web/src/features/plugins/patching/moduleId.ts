const START = 0xcbf29ce484222325n;
const STEP = 0x100000001b3n;

/** A short name for a path that's the same in every build (64-bit FNV-1a). */
export const getModuleId = (modulePath: string) => {
  let hash = START;

  for (let index = 0; index < modulePath.length; index += 1) {
    hash = BigInt.asUintN(64, (hash ^ BigInt(modulePath.charCodeAt(index))) * STEP);
  }

  return hash.toString(36).slice(-8);
};
