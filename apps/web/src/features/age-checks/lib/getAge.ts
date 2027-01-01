/** In whole years. `birthday` is like `2000-12-31`. */
export const getAge = (birthday: string) => {
  const [year, month, day] = birthday.split('-').map(Number) as [number, number, number];
  const now = new Date();
  const isBeforeBirthday = now.getMonth() + 1 < month || (now.getMonth() + 1 === month && now.getDate() < day);

  return now.getFullYear() - year - Number(isBeforeBirthday);
};
