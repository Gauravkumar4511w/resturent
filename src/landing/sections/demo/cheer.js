// A one-way signal from the demo form to the closing 3D accent: when a request
// is completed the bell rings and the coins hop. No three.js here.

export const cheer = { rev: 0 }

export function fireCheer() {
  cheer.rev += 1
}
