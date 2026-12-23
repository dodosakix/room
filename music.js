// What is in the drawer, and what the radio picks up. No music is stored here: tapes and discs play the official half-minute previews from Apple Music, the radio plays the stations' own live streams.
export const ALBUMS = [   // what is written on the cases, the colour of the tape inside, and the album's number at Apple
  { t: 'Happier Than Ever', a: 'Billie Eilish', c: '#5d4630', id: 1564530526 }, { t: 'Submarine', a: 'The Marías', c: '#16278f', id: 1733730985 }, { t: 'Dudu', a: 'Tarkan', c: '#2b2e31', id: 696698907, at: 'TR' }, { t: 'Ölürüm Sana', a: 'Tarkan', c: '#8b9092', id: 499332675 }, { t: 'I Barely Know Her', a: 'sombr', c: '#c4202b', id: 1832087626 },
  { t: 'The Tradition of Christmas', a: '1991', c: '#e4dccb', id: 299571200, not: 'This tape never made it online. These are Harry Belafonte’s Christmas songs, he is on it too.' },
  { t: 'Man’s Best Friend', a: 'Sabrina Carpenter', c: '#93c6de', id: 1836002188 }, { t: 'III', a: 'Kenan Doğulu', c: '#6f6b62', id: 1594019195 }, { t: 'Greatest Hits', a: 'Queen', c: '#202126', id: 6781080300 }, { t: 'Songs About Jane', a: 'Maroon 5', c: '#e0a08c', id: 1440851650 }, { t: 'Aacayipsin', a: 'Tarkan', c: '#9fdcd8', id: 499331950 }, { t: 'MTV Unplugged in New York', a: 'Nirvana', c: '#e6d7a4', id: 1440892370 }];
export const apple = a => `https://music.apple.com/${(a.at || 'US').toLowerCase()}/album/${a.id}`, spotify = a => 'https://open.spotify.com/search/' + encodeURIComponent(a.t + ' ' + a.a) + '/albums';
const got = {};
export async function songs(i) {   // the names and previews of one album, in order
  const a = ALBUMS[i]; if (got[i]) return got[i]; const r = await fetch(`https://itunes.apple.com/lookup?entity=song&country=${a.at || 'US'}&id=${a.id}`), j = await r.json(); const l = j.results.filter(x => x.wrapperType === 'track' && x.previewUrl).sort((x, y) => (x.discNumber - y.discNumber) || (x.trackNumber - y.trackNumber)).map(x => ({ n: x.trackName, u: x.previewUrl })); if (l.length) got[i] = l; return l;
}
export const STATIONS = [
  { n: 'WMUA 91.1', w: 'Amherst. the one on campus', f: 91.1, u: ['https://usa5.fastcast4u.com/proxy/qernhlca?mp=/1'], id: '294988a5-30a1-4c30-a18d-dbf8ed5e78bd' },
  { n: 'Süper FM 90.8', w: 'Istanbul. Turkish pop, all day', f: 90.8, u: ['https://playerservices.streamtheworld.com/api/livestream-redirect/SUPER_FM_SC'], id: 'a413a04d-46b8-4a67-9690-a042fb95fb3d' },
  { n: 'Joy Türk Akustik', w: 'Istanbul. slow and quiet', f: 89.0, u: ['https://playerservices.streamtheworld.com/api/livestream-redirect/JOYTURK_AKUSTIK128AAC.aac'], id: '8dc05abc-5cfb-4fa5-8af5-81a1c95468db' },
  { n: 'Groove Salad', w: 'for three in the morning', f: 88.1, u: ['https://hls.somafm.com/hls/groovesalad/320k/program.m3u8', 'https://ice4.somafm.com/groovesalad-128-mp3'], id: '608bc971-3ec5-4c05-8143-de96c3bdb030' }];
export async function stationURL(id) { const r = await fetch('https://de1.api.radio-browser.info/json/stations/byuuid/' + id), j = await r.json(), u = j[0]?.url_resolved; return u?.startsWith('https') ? u : null; }   // if a station has moved, a public list of radios knows where
