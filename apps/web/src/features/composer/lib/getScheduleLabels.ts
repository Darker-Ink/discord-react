/** When a message can be scheduled for, next to a time of one's own. */
export const getScheduleLabels = () => {
  const hour = new Date().getHours();
  const getDay = (start: number) => (hour < start ? 'Today' : 'Tomorrow');

  return [`${getDay(9)} at 9:00am`, `${getDay(13)} at 1:00pm`, 'Monday at 9:00am'];
};
