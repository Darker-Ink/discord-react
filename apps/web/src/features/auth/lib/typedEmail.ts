/** What the user typed before they went from the login to the registration, or back. */
export const getTypedEmail = () => {
  const { email } = (history.state ?? {}) as { email?: string };

  return email ?? '';
};
