import { execFileSync } from 'node:child_process';
import { setTimeout as wait } from 'node:timers/promises';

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
const LISTEN = `
  window.heard = [];
  window.desktop.shortcuts.onChange((id, isPressed) => window.heard.push(id + (isPressed ? ' down' : ' up')));
  window.desktop.shortcuts.set(
    ['v', 'mouse2', 'mouse4', 'mouse5'].map((key) => ({ id: key, keys: [key], accelerator: null, isAlways: true })),
  );
`;

/** Presses them like a user does, and says what the page heard. Only on Windows. */
export const pressKeys = async (evaluate) => {
  if (process.platform !== 'win32') {
    return;
  }

  await evaluate(LISTEN);
  execFileSync('powershell', ['-NoProfile', '-Command', WINDOWS_SCRIPT], { stdio: 'inherit' });
  await wait(1000);
  console.log('heard:', await evaluate('window.heard.join()'));
};
