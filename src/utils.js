export const generateCalendarDays = (currentDate) => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const days = [];

    // First day of the month (0 = Sunday, 1 = Monday, ...)
    const firstDayOfMonth = new Date(year, month, 1);
    const firstDayIndex = firstDayOfMonth.getDay();

    // Last day of previous month
    const prevLastDay = new Date(year, month, 0).getDate();

    // Add previous month's padding days
    for (let i = firstDayIndex; i > 0; i--) {
        days.push({
            day: prevLastDay - i + 1,
            type: 'prev',
            date: new Date(year, month - 1, prevLastDay - i + 1)
        });
    }

    // Current month days
    const lastDay = new Date(year, month + 1, 0).getDate();
    const today = new Date();

    for (let i = 1; i <= lastDay; i++) {
        const currentDayDate = new Date(year, month, i);
        days.push({
            day: i,
            type: 'current',
            isToday:
                i === today.getDate() &&
                month === today.getMonth() &&
                year === today.getFullYear(),
            date: currentDayDate
        });
    }

    // Next month padding to fill the grid (up to 42 cells usually to cover 6 rows, or just until end of week)
    // Let's fill until the end of the week logic first
    const lastDayOfMonth = new Date(year, month + 1, 0);
    const lastDayIndex = lastDayOfMonth.getDay();
    const nextDays = 7 - lastDayIndex - 1;

    for (let i = 1; i <= nextDays; i++) {
        days.push({
            day: i,
            type: 'next',
            date: new Date(year, month + 1, i)
        });
    }

    // Ensure we always have 6 rows layout (optional but looks better)
    const remainingCells = 42 - days.length;
    if (remainingCells > 0 && remainingCells < 7) {
        // Wait, if grid is flexible we don't need to force 6 rows, but consistent height is nice.
        // Current logic fills the last week. The minimal rows logic is fine.
    }

    return days;
};

export const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
];
