/* Runs before first paint so the saved theme never flashes. */
{
const themes = ['navy', 'black', 'blue', 'red'];
let t; try { t = localStorage.getItem('theme'); } catch {}
document.documentElement.dataset.theme = themes.includes(t) ? t : 'navy';
}
