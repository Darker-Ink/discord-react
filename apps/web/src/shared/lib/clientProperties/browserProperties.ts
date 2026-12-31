interface Match {
  name: string;
  version: string;
}

// The order matters: Edge and Opera also have Chrome in their user agent, and Chrome has Safari.
const BROWSERS: [name: string, pattern: RegExp][] = [
  ['Edge', /Edg\/([\d.]+)/],
  ['Opera', /OPR\/([\d.]+)/],
  ['Firefox', /Firefox\/([\d.]+)/],
  ['Chrome', /Chrome\/([\d.]+)/],
  ['Safari', /Version\/([\d.]+).*Safari/],
];

const SYSTEMS: [name: string, pattern: RegExp][] = [
  ['Windows', /Windows NT ([\d.]+?)(?:\.0)?;/],
  ['Mac OS X', /Mac OS X ([\d._]+)/],
  ['Linux', /Linux()/],
];

const findMatch = (patterns: [string, RegExp][], userAgent: string): Match => {
  for (const [name, pattern] of patterns) {
    const match = pattern.exec(userAgent);

    if (match) {
      return { name, version: match[1].replaceAll('_', '.') };
    }
  }

  return { name: '', version: '' };
};

/** Discord reads these from the browser. They have to match the user agent the browser sends. */
export const getBrowserProperties = (userAgent: string) => {
  const browser = findMatch(BROWSERS, userAgent);
  const system = findMatch(SYSTEMS, userAgent);

  return {
    os: system.name,
    os_version: system.version,
    browser: browser.name,
    browser_version: browser.version,
    browser_user_agent: userAgent,
  };
};
