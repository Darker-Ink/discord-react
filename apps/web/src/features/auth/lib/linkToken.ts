/** The token in the address of a page that's opened from an email. */
export const getLinkToken = () => {
  const { hash, search } = window.location;

  return new URLSearchParams(hash.slice(1)).get('token') ?? new URLSearchParams(search).get('token');
};
