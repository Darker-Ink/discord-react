export const setFlag = (flags: number, flag: number, isOn: boolean) => (isOn ? flags | flag : flags & ~flag);
