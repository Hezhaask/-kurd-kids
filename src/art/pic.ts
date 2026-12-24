/** Every picture in ./img by file name without the ending. The build puts them all in the offline cache. */
const FILES = import.meta.glob<string>('./img/*.webp', { eager: true, query: '?url', import: 'default' })
export const pic = (name: string): string | undefined => FILES[`./img/${name}.webp`]
