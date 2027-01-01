import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { writeAreaTypes } from './database.ts';
import { findAreas, GENERATED } from './paths.ts';

/** TypeScript restarts its work when a file changes, so the same content isn't written again. */
const writeIfChanged = (file: string, content: string) => {
  try {
    if (readFileSync(file, 'utf8') === content) {
      return;
    }
  } catch {
    // It's new.
  }

  writeFileSync(file, content);
};

/** Makes the types of `t`, with the English text and the values each message needs. */
export const writeTypes = () => {
  const areas = findAreas();
  const imports = areas.map((area, index) => `import area${index} from './${area}';`);
  const types = areas.map((_, index) => `typeof area${index}`);

  mkdirSync(GENERATED, { recursive: true });

  for (const area of areas) {
    const draft = path.join(GENERATED, `.${area}.d.ts`);

    writeAreaTypes(area, draft);
    writeIfChanged(path.join(GENERATED, `${area}.d.ts`), readFileSync(draft, 'utf8'));
    rmSync(draft);
  }

  writeIfChanged(
    path.join(GENERATED, 'index.d.ts'),
    `${imports.join('\n')}\n\nexport type Messages = ${types.join(' & ')};\n`,
  );
};
