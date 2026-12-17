// First names only: the story page is made to be shown on a screen. Titles are not a first name.
const TITLES = /^(md|mst|mohammad|muhammad|mohammed|dr|prof|mr|mrs|ms)\.?$/i

export const firstName = (name) => name.split(/\s+/).find((word) => word && !TITLES.test(word)) ?? name
