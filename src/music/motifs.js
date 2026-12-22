// The keyboard, the organist and the closing bars all use these same pitches.
export const pitches = [62,64,66,69,73];
export const phrases = [[1,3,4], [5,4,3,2], [4,5,4,3,1]];
export const hymn = phrases.map(row => row.map(key => pitches[key-1]));
export const marchBpm = 112;
