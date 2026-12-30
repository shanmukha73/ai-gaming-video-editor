// The looks of the page. The server puts the chosen one on <html data-style>, and the menu switches it at any time.
export const STYLES = { space: '3D, space', ember: '3D, ember', paper: 'Paper', terminal: 'Terminal' }
export const style = document.documentElement.dataset.style
export function menu(box) {
  const l = document.createElement('label'), s = document.createElement('select')
  l.className = 'style'; l.append('Style ', s)
  for (const [id, name] of Object.entries(STYLES)) s.add(new Option(name, id, false, id === style))
  s.onchange = () => { location.search = '?style=' + s.value }
  box.append(l)
}
// colours of the 3D room
export const ROOM = {
  space: { write: [0x1d8fa8, 0x2a4fd0], bg: 0x030708, sky: '.004,.010,.013', floor: 0x4f8f88, dust: 0x9fd8d0, arc: [0x9fdcd0, 0x5f9d95], sheet: ['24,46,50', '6,14,17', '20,40,42', '5,12,13'], foot: '#1b3236' },
  ember: { write: [0xd0622a, 0x8a2450], bg: 0x080403, sky: '.014,.007,.005', floor: 0xa87850, dust: 0xffd2a0, arc: [0xffd0a0, 0xb07a50], sheet: ['58,36,24', '20,11,8', '46,30,20', '14,8,6'], foot: '#3b2719' }
}[style]
