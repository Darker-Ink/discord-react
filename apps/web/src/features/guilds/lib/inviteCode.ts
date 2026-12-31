const INVITE_LINK = /^(?:https?:\/\/)?(?:www\.)?(?:discord\.gg|discord(?:app)?\.com\/invite)\/([\w-]+)\/?(?:[?#].*)?$/i;
const CODE = /^[\w-]+$/;

/** The code in an invite link, or of an invite that's only a code. Null when it's neither. */
export const parseInviteCode = (text: string) => {
  const trimmed = text.trim();

  return CODE.test(trimmed) ? trimmed : (INVITE_LINK.exec(trimmed)?.[1] ?? null);
};
