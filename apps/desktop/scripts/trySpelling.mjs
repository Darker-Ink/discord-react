import { setTimeout as wait } from 'node:timers/promises';

/** For the dictionary, which is downloaded first. */
const PATIENCE = 8000;

const ADD_FIELD = `
  window.field = document.createElement('textarea');
  window.field.style = 'position: fixed; inset: 0 auto auto 0; z-index: 9999; width: 300px; height: 60px';
  document.body.append(window.field);
  window.field.focus();
`;

const GET_MENU = `[...document.querySelectorAll('[role^="menuitem"]')].map((item) => item.textContent).join()`;

/** Right-clicks a wrong word and says what the menu has for it. */
export const trySpelling = async (send, evaluate) => {
  const mouse = { x: 15, y: 12, button: 'right', clickCount: 1 };

  await send('Emulation.setFocusEmulationEnabled', { enabled: true });
  await evaluate(ADD_FIELD);
  await wait(PATIENCE);

  // Words are only checked while the user types them, with keys that go down and up.
  for (const key of 'helllo wrold ') {
    const info = { key, windowsVirtualKeyCode: key.toUpperCase().charCodeAt(0) };

    await send('Input.dispatchKeyEvent', { type: 'keyDown', text: key, ...info });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', ...info });
  }

  await wait(2000);

  await send('Input.dispatchMouseEvent', { type: 'mousePressed', ...mouse });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...mouse });
  await wait(1000);
  console.log('spelling:', await evaluate('window.field.value'), await evaluate(GET_MENU));

  // The pictures are of the login screen.
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await evaluate('window.field.remove()');
};
