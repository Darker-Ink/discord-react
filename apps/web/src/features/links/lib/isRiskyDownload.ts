/** Programs, scripts, archives and documents with macros. */
const RISKY_EXTENSIONS = new Set(
  `7z ade adp apk appimage application appx appxbundle arj asx bas bat cab cer chm cmd cnt cpl crt csh deb der diagcab dll
  dmg docm dotm ex ex_ exe flatpak flatpakref fxp gadget grp gz hlp hpj hta htc inf ins ipa iso isp its jar jnlp jse ksh lib
  lnk mad maf mag mam maq mar mas mat mau mav maw mcf mda mdb mde mdt mdw mdz msc msh msh1 msh1xml msh2 msh2xml mshxml msi
  msix msixbundle msp mst msu nsh ops osd pcd pif pkg pl plg potm ppam ppsm pptm prf prg printerexport ps1 ps1xml ps2 ps2xml
  psc1 psc2 psd1 psdm1 pst py pyc pyo pyw pyz pyzw rar reg rpm scf scr sct shb shs sldm snap sys theme tmp url vb vbe vbp vbs
  vhd vhdx vsmacros vsw vxd webpnp ws wsc wsf wsh xbap xlam xll xlsm xltm xnk z zip`.split(/\s+/),
);

/** These also show files without downloading them. */
const DOWNLOAD_PATHS: Record<string, RegExp> = {
  'github.com': /\/releases\S*\/download|archive\/refs\/|\/i\/raw\/i\/|\/user-attachments/,
  'bitbucket.org': /\/downloads\S*\//,
  'gitlab.com': /\/downloads\S*\//,
};

const decodePath = (path: string) => {
  try {
    return decodeURIComponent(path);
  } catch {
    return path;
  }
};

/** If the link downloads a file that can harm a computer. */
export const isRiskyDownload = (link: string) => {
  const { hostname, pathname } = new URL(link);
  const downloads = DOWNLOAD_PATHS[hostname];

  if (downloads && !downloads.test(pathname)) {
    return false;
  }

  // `%2F..` only goes up after decoding.
  const folders: string[] = [];

  for (const part of decodePath(pathname).split('/')) {
    if (part === '..') {
      folders.pop();
    } else if (part !== '' && part !== '.') {
      folders.push(part);
    }
  }

  const [, extension = ''] = folders.at(-1)?.match(/\.([^.]*)$/) ?? [];

  return RISKY_EXTENSIONS.has(extension.toLowerCase());
};
