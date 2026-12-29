// Horario semanal compartido por Markets y la lista de seguimiento.
const horarioNY = new Intl.DateTimeFormat('en-US', { timeZone:'America/New_York', weekday:'short', hour:'numeric', hourCycle:'h23' });
function horaNY(t) {
    const partes = Object.fromEntries(horarioNY.formatToParts(t).map(p => [p.type,p.value]));
    return {d:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(partes.weekday), h:Number(partes.hour)};
}
function forexAbierto(t) {
    const {d,h} = horaNY(t);
    return !(d === 6 || (d === 5 && h >= 17) || (d === 0 && h < 17));
}
