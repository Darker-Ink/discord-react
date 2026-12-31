// The field that QR codes calculate in: the numbers from 0 to 255, with this polynomial.
const FIELD_POLYNOMIAL = 0x11d;

const exponents = new Uint8Array(255);
const logarithms = new Uint8Array(256);

let power = 1;

for (let exponent = 0; exponent < 255; exponent += 1) {
  exponents[exponent] = power;
  logarithms[power] = exponent;
  power <<= 1;

  if (power > 255) {
    power ^= FIELD_POLYNOMIAL;
  }
}

const multiply = (a: number, b: number) => {
  return a === 0 || b === 0 ? 0 : exponents[(logarithms[a] + logarithms[b]) % 255];
};

/** Without the first factor, which is always 1. */
const createGenerator = (degree: number) => {
  let factors = [1];

  for (let index = 0; index < degree; index += 1) {
    const shifted = [...factors, 0];

    factors = shifted.map((factor, position) => {
      return position === 0 ? factor : factor ^ multiply(factors[position - 1], exponents[index]);
    });
  }

  return factors.slice(1);
};

/** The Reed-Solomon codewords that let a scanner repair the block. */
export const createErrorCorrection = (block: number[], count: number) => {
  const generator = createGenerator(count);

  return block.reduce<number[]>((remainder, codeword) => {
    const factor = codeword ^ remainder[0];

    return [...remainder.slice(1), 0].map((value, index) => value ^ multiply(generator[index], factor));
  }, Array<number>(count).fill(0));
};
