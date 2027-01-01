/** On Wayland, apps don't see other windows. The system asks the user each time an app looks for them. */
export const hasSystemPicker = () => {
  return process.platform === 'linux' && process.env.XDG_SESSION_TYPE === 'wayland';
};
