 
// utils/formatTime.js
export function formatTime(date) {
try {
return new Date(date).toLocaleTimeString();
} catch {
return '';
}
}
