import { execFileSync } from 'node:child_process';

/** V, the middle button and the two at the side of a mouse, each down and up. */
const WINDOWS_SCRIPT = `
  $type = '[DllImport("user32.dll")] public static extern void keybd_event(byte key, byte scan, uint flags, int extra);
    [DllImport("user32.dll")] public static extern void mouse_event(uint flags, int x, int y, int data, int extra);'
  $user = Add-Type -MemberDefinition $type -Name Input -Namespace Try -PassThru

  $user::keybd_event(0x56, 0x2F, 0, 0); Start-Sleep -Milliseconds 200
  $user::keybd_event(0x56, 0x2F, 2, 0); Start-Sleep -Milliseconds 200

  foreach ($button in @(@(0x20, 0x40, 0), @(0x80, 0x100, 1), @(0x80, 0x100, 2))) {
    $user::mouse_event($button[0], 0, 0, $button[2], 0); Start-Sleep -Milliseconds 200
    $user::mouse_event($button[1], 0, 0, $button[2], 0); Start-Sleep -Milliseconds 200
  }
`;

/** What the page needs to hear them. */
export const LISTEN = `
  window.heard = [];
  window.desktop.shortcuts.onChange((id, isPressed) => window.heard.push(id + (isPressed ? ' down' : ' up')));
  window.desktop.shortcuts.set(
    ['v', 'mouse2', 'mouse4', 'mouse5'].map((key) => ({ id: key, keys: [key], accelerator: null, isAlways: true })),
  );
`;

/** Presses them like a user does. Only on Windows. */
export const pressKeys = () => {
  if (process.platform === 'win32') {
    execFileSync('powershell', ['-NoProfile', '-Command', WINDOWS_SCRIPT], { stdio: 'inherit' });
  }
};
