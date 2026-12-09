const CHRISTMAS_START = 1;
const CHRISTMAS_END = 26;

/**
 * Christmas season runs from Dec 1st to Dec 26th.
 * Used only as the default theme; an explicit user choice always wins.
 */
export const isChristmasSeason = (date: Date = new Date()) => {
  const isDecember = date.getMonth() === 11;
  if (!isDecember) return false;

  const day = date.getDate();
  return day >= CHRISTMAS_START && day <= CHRISTMAS_END;
};
